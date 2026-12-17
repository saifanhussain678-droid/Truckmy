import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trucks, defaultTruckId} from '../trucks.js';
test('default is first truck at planned 180 km/h', () => {
  assert.equal(defaultTruckId, 1); assert.equal(trucks[0].id, 1); assert.equal(trucks[0].speed, 180); assert.equal(trucks[0].price, 0);
});
test('shop trucks have ascending prices and 20 km/h increments', () => {
  assert.equal(trucks.length, 10);
  assert.deepEqual(trucks.slice(1, 4).map(t => t.price), [2000,5000,7000]);
  for (let i=1; i<trucks.length; i++) {
    assert.equal(trucks[i].speed, trucks[i-1].speed + 20);
    assert.ok(trucks[i].price > trucks[i-1].price);
  }
});
test('published images exist, while unfinished truck is explicitly pending', () => {
  for (const t of trucks) if (t.image) assert.ok(existsSync(t.image), t.image);
  assert.equal(trucks.filter(t => t.image === null).length, 1);
  assert.equal(trucks[2].image, null);
  assert.ok(trucks[3].image && trucks[4].image);
});
