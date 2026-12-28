import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const disk = new Map();
globalThis.localStorage = {
  getItem: k => disk.get(k) ?? null,
  setItem: (k,v) => disk.set(k,v),
  removeItem: k => disk.delete(k)
};
let remote, offline, readsFail, writes;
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
          if (insert && remote) return {error:{code:'23505'}};
          if (!insert && filters.updated_at !== remote.updated_at) return {data:null};
          remote = structuredClone(row);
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
const {loadGame, createStorage, archivePending} = await import('../src/lib/game-storage.ts');
hooks.deregister();
const game = {stats:{coins:3500,goldBars:0,level:1,xp:0,energy:50,maxEnergy:50},
  quests:[], items:[], pot:{status:'empty'}, selectedHouseId:'nha-que', completedStages:[]};
beforeEach(()=>{
  disk.clear();
  offline=false;
  readsFail=false;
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
test('no write on cloud read, offline game is recoverable and scoped to its owner',async()=>{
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
  offline=false;
  assert.deepEqual((await loadGame('b')).saved,game);
  const retry=await loadGame('a');
  assert.deepEqual(retry.saved,next);
  const resumed=createStorage(retry,()=>{});
  resumed.save(retry.saved);
  await resumed.flush();
  assert.deepEqual(remote.game_data,next);
  assert.equal(disk.size,0);
});
test('concurrent remote change cannot be overwritten and can be archived',async()=>{
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  remote.updated_at='2026-12-29T00:00:00.000000Z';
  storage.save({...game,warmth:30});
  await storage.flush();
  assert.equal(storage.pending,true);
  assert.deepEqual(remote.game_data,game);
  await assert.rejects(loadGame('a'));
  assert.ok(archivePending('a'));
  assert.deepEqual((await loadGame('a')).saved,game);
  assert.equal(JSON.parse([...disk.values()][0]).game_data.warmth,30);
});

test('an acknowledged write with lost HTTP response is not replayed',async()=>{
  const loaded=await loadGame('a');
  const storage=createStorage(loaded,()=>{});
  storage.save(loaded.saved);
  offline=true;
  storage.save({...game,version:2,fireworkCount:1});
  await storage.flush();
  const entry=JSON.parse(disk.get('don-tet-pending-a'));
  remote={game_data:entry.game_data,updated_at:entry.updated_at.replace(/0{0,2}Z$/, '+00:00')};
  offline=false;
  const resumed=await loadGame('a');
  assert.equal(resumed.pending,null);
  assert.equal(resumed.saved.fireworkCount,1);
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
