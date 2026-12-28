/* Run with npm run test:db.
   Use an isolated in-memory database. No project credentials required. */
const { PGlite } = require('@electric-sql/pglite');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const db = new PGlite();
async function run() {
  await db.exec("create schema auth; create table auth.users(id uuid primary key, raw_user_meta_data jsonb); create function auth.uid() returns uuid language sql as 'select null::uuid';");
  for (const file of fs.readdirSync('supabase/migrations').sort()) {
    await db.exec(fs.readFileSync('supabase/migrations/' + file,'utf8'));
  }
  const id = '00000000-0000-0000-0000-000000000001';
  await db.query('insert into auth.users(id) values ($1)', [id]);
  const date = (await db.query("select (now() at time zone 'Asia/Ho_Chi_Minh')::date::text as day")).rows[0].day;
  let data = {
    version:2, stats:{level:1,xp:0,coins:3500,goldBars:0,energy:50,maxEnergy:50},
    items:[{id:'quat-1',imageUrl:'/images/items/quat.png',isReady:true}],
    quests:[], pot:{status:'empty',endsAt:null}, dailyMissions:{date,progress:{decorate:1},claimed:[]},
    attendance:{lastClaimDate:null,streak:0}, lixiClaimedDate:null, completedStages:[], exploredLocations:[],
    passportRewardClaimed:false, fireworkCount:3, friendClaims:[], bonusClaims:[]
  };
  await db.query('insert into public.game_saves(user_id,game_data) values ($1,$2)',[id,data]);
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
  await update(n => { n.items[0].isReady=false; n.items[0].readyAt=Date.now()+120000; n.stats.coins+=300; });
  await update(n => { n.passportRewardClaimed=true; n.fireworkCount+=10; n.stats.coins+=500; },true);
  await update(n => { n.exploredLocations=['cho-noi','cung-dinh','lang-que','pho-co','cho-tet']; n.passportRewardClaimed=true; n.fireworkCount+=10; n.stats.coins+=500; });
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
  console.log('PASS migrations, rewards, rollback, stale write');
}
run().catch(e=>{console.error(e.message,e.where,e.detail);process.exitCode=1;}).finally(()=>db.close());
