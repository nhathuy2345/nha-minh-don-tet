import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const disk = new Map();
globalThis.localStorage = {
  getItem: k => disk.get(k) ?? null,
  setItem: (k,v) => disk.set(k,v),
  removeItem: k => disk.delete(k)
};
let remote, offline, readsFail, losesResponse, writeRejection, writes;
globalThis.mockClient = {
  from(table) {
    let row, insert;
    const filters = {};
    return {
      select(){ return this; },
      insert(data){ row=data; insert=true; return this; },
      update(data){ row=data; return this; },
      eq(k,v){ filters[k]=v; return this; },
      async maybeSingle() {
        if (readsFail) return {error:Error('read failed')};
        if (table==='profiles') return {data:{username:'A'}};
        if (row) {
          writes++;
          if (offline) return {error:Error('offline')};
          if (writeRejection) return {error:{code:writeRejection}};
          if (insert && remote) return {error:{code:'23505'}};
          if (!insert && filters.updated_at !== remote?.updated_at) return {data:null};
          remote = structuredClone(row);
          if (losesResponse) return {error:Error('response lost')};
        }
        return {data:structuredClone(remote)};
      }
    };
  }
};
const hooks = registerHooks({
  resolve(specifier,context,next) {
    if (specifier==='./supabase') return {shortCircuit:true,url:'data:text/javascript,export const supabase=globalThis.mockClient'};
    if (specifier==='./save-queue' || specifier==='./parse-save') return next(specifier+'.ts',context);
    return next(specifier, context);
  }
});
const {loadGame, createStorage} = await import('../src/lib/game-storage.ts');
hooks.deregister();
const game = {stats:{coins:3500,goldBars:0,level:1,xp:0,energy:50,maxEnergy:50},
  quests:[], items:[], pot:{status:'empty'}, selectedHouseId:'nha-que', completedStages:[]};
beforeEach(()=>{
  disk.clear();
  offline=false;
  readsFail=false;
  losesResponse=false;
  writeRejection=undefined;
  writes=0;
  remote={updated_at:'2026-12-28T00:00:00.000000Z',game_data:game};
});
test('read failure or malformed cloud save never imports the guest',async()=>{
  disk.set('don-tet-save-guest',JSON.stringify(game));
  readsFail=true;
  await assert.rejects(loadGame('a'));
  readsFail=false;
  remote.game_data={};
  await assert.rejects(loadGame('a'));
  assert.equal(writes,0);
  assert.equal(disk.size,1);
});
test('guest import is marked only after confirmation and does not leak into another account',async()=>{
  remote=null;
  disk.set('don-tet-save-guest',JSON.stringify(game));
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  assert.equal(disk.has('don-tet-guest-migrated-v1'),false);
  await storage.flush();
  assert.equal(disk.get('don-tet-guest-migrated-v1'),'a');
  remote=null;
  assert.equal((await loadGame('b')).saved,undefined);
});
test('loads the cloud copy and clears stale or malformed browser drafts for this account only', async () => {
  const sibling = 'don-tet-pending-b';
  disk.set(sibling, 'untouched');
  for (const raw of ['invalid JSON', JSON.stringify({base:remote.updated_at, game_data:{...game,warmth:40}})]) {
    disk.set('don-tet-pending-a', raw);
    const loaded = await loadGame('a');
    assert.deepEqual(loaded.saved, game);
    assert.equal(disk.has('don-tet-pending-a'), false);
  }
  assert.equal(disk.get(sibling), 'untouched');
  assert.equal(writes, 0);
});

test('a legacy first save initializes an empty account and is cleared only after confirmation', async () => {
  remote = null;
  const key = 'don-tet-pending-a';
  const saved = {...game, warmth: 40};
  disk.set(key, JSON.stringify({base:null, importing:true, game_data:saved}));
  const loaded = await loadGame('a');
  assert.deepEqual(loaded.saved, saved);
  assert.ok(disk.has(key));
  const storage = createStorage(loaded, () => {});
  storage.save(loaded.saved);
  await storage.flush();
  assert.deepEqual(remote.game_data, saved);
  assert.equal(disk.has(key), false);
  assert.equal(disk.get('don-tet-guest-migrated-v1'), 'a');
});

test('no write on cloud read and offline account changes can retry in the same session without local storage',async()=>{
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  await storage.flush();
  assert.equal(writes,0);
  offline=true;
  const next={...game,completedStages:['don-nha'],warmth:35,fireworkCount:2,journal:[],bonusClaims:['A']};
  storage.save(next);
  await storage.flush();
  assert.equal(storage.pending,true);
  assert.equal(disk.size,0);
  assert.deepEqual((await loadGame('a')).saved,game);
  offline=false;
  await storage.retry();
  assert.deepEqual(remote.game_data,next);
  assert.equal(storage.pending,false);
  assert.equal(disk.size,0);
});
test('concurrent remote change cannot be overwritten and reopening uses the account copy',async()=>{
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  remote.updated_at='2026-12-29T00:00:00.000000Z';
  storage.save({...game,warmth:30});
  await storage.flush();
  assert.equal(storage.requiresReload,true);
  await storage.retry();
  assert.equal(writes,1);
  assert.deepEqual(remote.game_data,game);
  assert.deepEqual((await loadGame('a')).saved,game);
  assert.equal(disk.size,0);
});

test('a rejected game state requires the account copy instead of retrying the same change', async () => {
  const messages = [];
  const loaded = await loadGame('a');
  const storage = createStorage(loaded, message => messages.push(message));
  storage.save(loaded.saved);
  writeRejection = 'P0001';
  storage.save({...game, stats: {...game.stats, coins: game.stats.coins + 300}});
  await storage.flush();
  assert.equal(storage.requiresReload, true);
  assert.match(messages.at(-1), /Máy chủ từ chối/);
  await storage.retry();
  assert.equal(writes, 1);
  assert.deepEqual((await loadGame('a')).saved, game);
});

test('an acknowledged write with lost HTTP response is not replayed',async()=>{
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  losesResponse=true;
  storage.save({...game,version:2,fireworkCount:1});
  await storage.flush();
  remote.updated_at = remote.updated_at.replace(/0{0,2}Z$/, '+00:00');
  losesResponse=false;
  await storage.retry();
  assert.equal(writes,1);
  assert.equal(storage.pending,false);
  assert.equal((await loadGame('a')).saved.fireworkCount,1);
  assert.equal(disk.size,0);
});
test('reject unsupported versions without overwriting local guest progress',async()=>{
  const raw=JSON.stringify({...game,version:3});
  disk.set('don-tet-save-guest',raw);
  await assert.rejects(loadGame(null));
  assert.equal(disk.get('don-tet-save-guest'),raw);
});

test('reject malformed nested game state without replacing the guest save', async () => {
  for (const fields of [
    {treeOrnaments: {mai: [null]}},
    {treeOrnaments: {dao: [{id:'1', posX:12, posY:55, label:'test', emoji:{}}]}},
    {pot:{status:'cooking', endsAt:'never'}},
    {quests:[{id:'goi-banh',progress:-1}]},
    {energyUpdatedAt:'yesterday'},
    {journey:{carpReleased:9,wishSent:false,countdownDone:false}},
    {journal:[{id:'bad',title:{}}]},
    {soundOn:'yes'},
    {stats:{...game.stats,energy:500}},
  ]) {
    const raw = JSON.stringify({...game,...fields});
    disk.set('don-tet-save-guest',raw);
    await assert.rejects(loadGame(null), /Bản lưu/);
    assert.equal(disk.get('don-tet-save-guest'),raw);
  }
});

test('stored decorations and pending plant timers survive a local round trip', async () => {
  const storage = createStorage(await loadGame(null), assert.fail);
  const next = {...game, version:2, tutorialDone:true, selectedHouseId:'nha-go',
    items:[{id:'mai',name:'Mai',imageUrl:'/images/items/mai.png',posX:20,posY:35,stored:true},
      {id:'quat',name:'Quất',imageUrl:'public/images/items/quat.png',posX:50,posY:40,isReady:false,readyAt:123456}],
    treeOrnaments:{mai:[{id:'1',label:'Lì xì',emoji:'🧧',posX:30,posY:40}]},
    journey:{carpReleased:2,wishSent:true,countdownDone:false}};
  storage.save(next);
  assert.deepEqual((await loadGame(null)).saved,next);
  assert.equal(writes,0);
});
