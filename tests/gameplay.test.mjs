import test from 'node:test';
import assert from 'node:assert/strict';
import { isHarvestablePlant, potReady, stageRequirements, setStored } from '../src/lib/gameplay.ts';

test('timed pot and legacy saves use the same readiness boundary', () => {
  const pot = { status: 'cooking', endsAt: 30000 };
  assert.equal(potReady(pot,29999),false);
  assert.equal(potReady(pot,30000),true);
  assert.equal(potReady({status:'ready', endsAt:null},0),true);
  assert.equal(potReady({status:'cooking', endsAt:null},0),true);
  assert.equal(potReady({status:'empty', endsAt:null},0),false);
});

test('legacy furniture marked ready is not harvestable', () => {
  assert.equal(isHarvestablePlant({imageUrl:'/images/items/bo-ban-ghe.png', isReady:true}), false);
  assert.equal(isHarvestablePlant({imageUrl:'public/images/items/quat.png'}), true);
});

test('storage preserves identity, regrowth, last position and old save support', () => {
  const tree = {id:'quat-1',posX:22,posY:65,readyAt:12345};
  const stored = setStored([tree],tree.id,true,assert.fail);
  assert.equal(stored[0].stored,true);
  const placed = setStored(JSON.parse(JSON.stringify(stored)),tree.id,false,assert.fail);
  assert.deepEqual(placed,[{...tree,stored:false}]);
  const occupied = {...tree,id:'mai'};
  const restored = setStored([...stored,occupied],tree.id,false,visible => {
    assert.deepEqual(visible,[occupied]);
    return {posX:50,posY:55};
  });
  assert.deepEqual(restored[0],{...tree,stored:false,posX:50,posY:55});
  assert.equal(restored.length,2);
});

test('journey gates require the correct activity, wish and envelope', () => {
  const initial={carpReleased:2,countdownDone:false,wishSent:false};
  const locked=stageRequirements(initial,['lang-que'],false,true);
  for (const id of ['ruoc-ong-cong','goi-banh','mam-ngu-qua','chuc-tet','don-giao-thua']) assert.ok(locked[id]);
  const done={carpReleased:3,countdownDone:true,wishSent:true};
  assert.ok(stageRequirements(done,[],false,false)['chuc-tet']);
  assert.ok(Object.values(stageRequirements(done,['cho-noi'],true,true)).every(v=>v===''));
});
