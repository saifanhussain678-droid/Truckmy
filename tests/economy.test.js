import test from 'node:test';
import assert from 'node:assert/strict';
import {purchasePlan,canSelect,PRICES} from '../functions/domain.js';
import {trucks} from '../trucks.js';
test('server prices agree with display and purchase deducts once',()=>{
  assert.deepEqual(trucks.map(t=>t.price),PRICES);
  const old={coins:5000,ownedTrucks:[1]};const next=purchasePlan(old,2);
  assert.deepEqual(next,{coins:3000,ownedTrucks:[1,2]});
  assert.equal(purchasePlan(next,2).error,'owned');assert.equal(old.coins,5000);
});
test('cannot purchase with insufficient or invalid coins; can only select owned',()=>{
  assert.equal(purchasePlan({coins:1999,ownedTrucks:[1]},2).error,'funds');
  assert.equal(purchasePlan({coins:-1,ownedTrucks:[1]},2).error,'funds');
  assert.equal(purchasePlan({coins:1e9,ownedTrucks:[1]},99).error,'invalid');
  assert.equal(canSelect({ownedTrucks:[1]},2),false);assert.equal(canSelect({ownedTrucks:[1,2]},2),true);
});
