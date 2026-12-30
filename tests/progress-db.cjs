/* Run with npm run test:db.
   Use an isolated in-memory database. No project credentials required. */
const { PGlite } = require('@electric-sql/pglite');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const db = new PGlite();
async function run() {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, raw_user_meta_data jsonb, email text, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create schema realtime;
    create table realtime.test_broadcast(payload jsonb, event text, topic text, private boolean);
    create function realtime.send(payload jsonb, event text, topic text, private boolean) returns void
    language sql as $$ insert into realtime.test_broadcast values ($1, $2, $3, $4); $$;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated;
    grant insert on storage.objects to authenticated;
  `);
  for (const file of fs.readdirSync('supabase/migrations').sort()) {
    await db.exec(fs.readFileSync('supabase/migrations/' + file,'utf8'));
  }
  const id = '00000000-0000-0000-0000-000000000001';
  await db.query('insert into auth.users(id) values ($1)', [id]);
  await assert.rejects(db.query('select public.daily_fireworks()'), err => err.code === '42501');
  const authenticate = id => db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await authenticate(id);
  const quota = async (launchId = null) => {
    const { limit, remaining, accepted } = (await db.query('select public.daily_fireworks($1) as quota', [launchId])).rows[0].quota;
    return { limit, remaining, accepted };
  };
  const date = (await db.query("select (now() at time zone 'Asia/Ho_Chi_Minh')::date::text as day")).rows[0].day;
  let data = {
    version:2, stats:{level:1,xp:0,coins:3500,goldBars:0,energy:50,maxEnergy:50},
    items:[{id:'quat-1',imageUrl:'/images/items/quat.png',isReady:true},
      {id:'bo-ban-ghe-full',imageUrl:'/images/items/bo-ban-ghe.png',isReady:true}],
    quests:[], pot:{status:'empty',endsAt:null}, dailyMissions:{date,progress:{decorate:1},claimed:[]},
    attendance:{lastClaimDate:null,streak:0}, lixiClaimedDate:null, completedStages:[], exploredLocations:[],
    passportRewardClaimed:false, fireworkCount:3, friendClaims:[], bonusClaims:[]
  };
  await db.query('insert into public.game_saves(user_id,game_data) values ($1,$2)',[id,data]);
  assert.deepEqual(await quota(), {limit:20, remaining:20, accepted:false});
  const firstLaunch = randomUUID();
  assert.deepEqual(await quota(firstLaunch), {limit:20, remaining:19, accepted:true});
  assert.deepEqual(await quota(firstLaunch), {limit:20, remaining:19, accepted:true});
  for (let i = 0; i < 19; i++) assert.equal((await quota(randomUUID())).accepted, true);
  assert.deepEqual(await quota(randomUUID()), {limit:20, remaining:0, accepted:false});
  assert.equal((await db.query("select count(*)::int as count from realtime.test_broadcast where event='firework' and topic='giao-thua-online' and not private")).rows[0].count, 20);
  const update = async (change, reject=false) => {
    const next = structuredClone(data);
    change(next);
    const result = db.query("update public.game_saves set game_data=$1,updated_at=greatest(clock_timestamp(),updated_at+interval '1 microsecond') where user_id=$2",[next,id]);
    if (reject) await assert.rejects(result, err => err.code === 'P0001');
    else { await result; data = next; }
  };
  await update(n => { n.stats.coins += 99999; },true);
  await update(n => { n.stats.level++; },true);
  await update(n => { n.stats.energy=51; },true);
  for (const stage of ['ruoc-ong-cong','don-nha','goi-banh','mam-ngu-qua','chuc-tet','don-giao-thua']) {
    await update(n => { n.completedStages.push(stage); },true);
  }
  await update(n => { n.journey={cleaned:true}; n.completedStages.push('don-nha'); n.stats.coins+=180; n.stats.xp+=45; });
  await update(n => { n.completedStages=[]; },true);
  await update(n => { n.stats.coins+=180; },true);
  await update(n => { n.dailyMissions.claimed.push('decorate'); n.stats.coins+=300; n.stats.xp+=10; });
  await update(n => { n.dailyMissions.claimed=[]; },true);
  await update(n => { n.attendance={lastClaimDate:date,streak:1}; n.stats.coins+=200; });
  await update(n => { n.attendance.lastClaimDate=null; },true);
  await update(n => { n.lixiClaimedDate=date; n.stats.coins+=3500; n.stats.goldBars+=15; });
  await update(n => { n.stats.goldBars+=15; },true);
  await update(n => { n.friendClaims.push('Nhà Minh Anh'); n.stats.coins+=200; });
  await update(n => { n.bonusClaims.push('Sạp hoa Chợ Tết'); n.stats.coins+=30; });
  await update(n => { n.quests.push({id:'goi-banh',completed:true,progress:1}); n.stats.coins+=1500; n.stats.xp+=25; });
  await update(n => { n.items[1].isReady=false; n.items[1].readyAt=Date.now()+120000; n.stats.coins+=300; },true);
  await update(n => { n.items[1].isReady=false; });
  await update(n => { n.items[0].isReady=false; n.items[0].readyAt=Date.now()+120000; n.stats.coins+=300; });
  await update(n => { n.passportRewardClaimed=true; n.fireworkCount+=10; n.stats.coins+=500; },true);
  await update(n => { n.exploredLocations=['cho-noi','cung-dinh','lang-que','pho-co','cho-tet']; });
  assert.deepEqual(await quota(), {limit:50, remaining:30, accepted:false});
  for (let i = 0; i < 30; i++) assert.equal((await quota(randomUUID())).accepted, true);
  assert.deepEqual(await quota(randomUUID()), {limit:50, remaining:0, accepted:false});
  await update(n => { n.passportRewardClaimed=true; n.stats.coins+=500; });
  await db.query('update public.daily_firework_usage set usage_day = usage_day - 1 where user_id = $1', [id]);
  assert.deepEqual(await quota(), {limit:50, remaining:50, accepted:false});
  await db.exec('set role authenticated');
  assert.deepEqual(await quota(randomUUID()), {limit:50, remaining:49, accepted:true});
  await assert.rejects(db.query('select * from public.daily_firework_usage'), err => err.code === '42501');
  await db.exec('reset role');
  const anotherUser = '00000000-0000-0000-0000-000000000002';
  await db.query('insert into auth.users(id) values ($1)', [anotherUser]);
  await authenticate(anotherUser);
  assert.deepEqual(await quota(), {limit:20, remaining:20, accepted:false});
  await authenticate(id);
  await update(n => { n.pot={status:'cooking',endsAt:Date.now()+30000}; n.stats.energy-=10; });
  await update(n => { n.pot={status:'empty',endsAt:null}; n.stats.coins+=2000; n.stats.xp=20; n.stats.level++; },true);
  await update(n => {
    n.journey={...n.journey, carpReleased:3,countdownDone:true,wishSent:true};
    n.completedStages.push('ruoc-ong-cong','goi-banh','mam-ngu-qua','chuc-tet','don-giao-thua');
    n.stats.coins+=1170; n.stats.level+=4; n.stats.xp=5;
  });
  await update(n => { n.items[0].stored=true; });
  await update(n => { n.items[0].stored=false; });
  // Simulate an existing pre-migration v1 save with a finished batch.
  await db.exec('alter table public.game_saves disable trigger guard_game_progress');
  const legacy = structuredClone(data);
  legacy.pot.endsAt=Date.now()-5000;
  legacy.stats.xp=80;
  for (const key of ['version','completedStages','friendClaims','bonusClaims','exploredLocations','passportRewardClaimed','fireworkCount']) delete legacy[key];
  await db.query('update public.game_saves set game_data=$1 where user_id=$2',[legacy,id]);
  await db.exec('alter table public.game_saves enable trigger guard_game_progress');
  data={...legacy,version:2,completedStages:[],friendClaims:[],bonusClaims:[],exploredLocations:[],passportRewardClaimed:false,fireworkCount:3};
  await update(n => { n.pot={status:'empty',endsAt:null}; n.stats.coins+=2000; n.stats.xp=20; n.stats.level++; });
  await update(n => { n.stats.coins+=2000; n.stats.xp+=40; },true);
  const stale = await db.query("update public.game_saves set game_data='{}' where user_id=$1 and updated_at='2000-01-01'",[id]);
  assert.equal(stale.affectedRows,0);

  const admin = async (action, payload = {}) => (await db.query('select public.game_admin($1,$2) as result', [action, payload])).rows[0].result;
  const config = async () => (await db.query('select public.game_public_config() as config')).rows[0].config;
  const ping = async () => (await db.query('select public.game_session_ping() as allowed')).rows[0].allowed;
  await db.exec('set role anon');
  assert.equal((await config()).items.length, 6);
  await assert.rejects(admin('dashboard'), err => err.code === '42501');
  await db.exec('reset role');
  await db.exec('set role authenticated');
  await assert.rejects(admin('players'), err => err.code === '42501');
  await assert.rejects(admin('settings', { initialCoins: 9 }), err => err.code === '42501');
  await assert.rejects(db.query("insert into storage.objects values ('game-item-images', 'denied.webp')"), err => err.code === '42501');
  assert.equal(await ping(), true);
  await db.exec('reset role');
  await db.query('insert into game_admin_private.admins values ($1)', [anotherUser]);
  await authenticate(anotherUser);
  await db.exec('set role authenticated');
  const dashboard = await admin('dashboard');
  assert.equal(dashboard.accounts, 2);
  assert.equal(dashboard.online, 1);
  assert.equal(dashboard.withSave, 1);
  await db.query("insert into storage.objects values ('game-item-images', 'new-item.webp')");
  await assert.rejects(db.query('select * from game_admin_private.admins'), err => err.code === '42501');
  await admin('announcement', { announcement:'Chúc mừng năm mới!' });
  await admin('settings', { initialCoins:4800, cookSeconds:60, cookEnergy:20, fireworkLimit:25, fireworkFinishedLimit:70 });
  await admin('journey', { id:'don-nha', title:'Dọn sân đón Tết', description:'Quét sân đón năm mới.' });
  const item = { id:'lua-do', name:'Lụa đỏ', price:250, imageUrl:'/images/items/mai.png', enabled:true };
  await admin('item', item);
  const published = await config();
  assert.equal(published.announcement, 'Chúc mừng năm mới!');
  assert.equal(published.initialCoins, 4800);
  assert.equal(published.cookSeconds, 60);
  assert.equal(published.cookEnergy, 20);
  assert.equal(published.fireworkFinishedLimit, 70);
  assert.equal(published.journey['don-nha'].title, 'Dọn sân đón Tết');
  assert.ok(published.items.some(entry => entry.id === item.id));
  const bundle = { id:'bo-lua', name:'Bộ lụa', description:'Lụa và mai.', price:500, itemIds:[item.id,'mai-vang'], enabled:true };
  await admin('bundle', bundle);
  assert.ok((await config()).bundles.some(entry => entry.id === bundle.id));
  await assert.rejects(admin('bundle', { ...bundle, itemIds:['unknown-item', 'mai-vang'] }), err => err.code === '22023');
  await admin('item', { ...item, enabled:false });
  assert.ok(!(await config()).items.some(entry => entry.id === item.id));
  assert.ok(!(await config()).bundles.some(entry => entry.id === bundle.id));
  await assert.rejects(admin('item', { ...item, imageUrl:'https://external.invalid/item.png' }), err => err.code === '23514');
  await assert.rejects(admin('settings', { initialCoins:1, cookSeconds:10, cookEnergy:20, fireworkLimit:25, fireworkFinishedLimit:70 }), err => err.code === '23514');
  await admin('player', { id, name:'Người chơi thử', suspended:true, reason:'Kiểm tra tạm khóa' });
  await assert.rejects(admin('player', { id:anotherUser, name:'Quản trị thử', suspended:true }), err => err.code === '42501');
  assert.equal((await admin('players', { search:id }))[0].suspended, true);
  assert.equal((await admin('dashboard')).online, 0);
  await authenticate(id);
  assert.equal(await ping(), false);
  await assert.rejects(quota(randomUUID()), err => err.code === '42501');
  await db.exec('reset role');
  await assert.rejects(db.query('update public.game_saves set updated_at=clock_timestamp() where user_id=$1', [id]), err => err.code === '42501');
  await authenticate(anotherUser);
  await admin('player', { id, name:'Người chơi thử', suspended:false });
  await authenticate(id);
  assert.equal(await ping(), true);
  assert.deepEqual(await quota(), {limit:25, remaining:24, accepted:false});
  await authenticate(anotherUser);
  assert.deepEqual(await quota(), {limit:25, remaining:25, accepted:false});
  assert.ok((await admin('dashboard')).audit.length > 0);
  console.log('PASS migrations, rewards, rollback, stale write');
}
run().catch(e=>{console.error(e.message,e.where,e.detail);process.exitCode=1;}).finally(()=>db.close());
