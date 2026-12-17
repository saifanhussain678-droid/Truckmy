import test from 'node:test';
import assert from 'node:assert/strict';
import {regions,validRoute} from '../routes.js';
test('covers all 28 states and 8 union territories', () => { assert.equal(regions.length, 36); assert.equal(new Set(regions).size, 36); });
test('route requires distinct known regions', () => { assert.equal(validRoute('Delhi','Punjab'), true); assert.equal(validRoute('Delhi','Delhi'), false); assert.equal(validRoute('Delhi','Mars'), false); });
