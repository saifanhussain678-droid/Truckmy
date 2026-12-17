import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../drive.js';
test('engine off cannot accelerate; engine and gas accelerate',()=>{
  const s={speed:0,offset:0,distance:0}, i={engine:false,gas:true,brake:false,reverse:false,steer:0};
  for(let n=0;n<60;n++) advance(s,i,.05); assert.equal(s.speed,0);
  i.engine=true;for(let n=0;n<60;n++) advance(s,i,.05);assert.ok(s.speed>0);assert.ok(s.distance>0);
});
test('brake slows and reverse speed is capped',()=>{
  const s={speed:30,offset:0,distance:0},i={engine:true,gas:true,brake:true,reverse:false,steer:0};
  advance(s,i,.05);assert.ok(s.speed<30);
  i.brake=false;i.reverse=true;for(let n=0;n<100;n++)advance(s,i,.05);assert.ok(s.speed<=18);
});
