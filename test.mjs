import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,clean} from './planner.mjs';
test('no prices when basket is empty',()=>assert.deepEqual(compare(null),{rows:[],split:null,allInOne:null}));
test('split prices use quantities and cents',()=>{
 const plan=compare({quantities:{rice:1,milk:2,apple:1,tomato:1}});
 assert.equal(plan.allInOne.shop,'Tienda A'); assert.equal(plan.allInOne.total,679);
 assert.equal(plan.split.total,647); assert.equal(plan.split.stops,3);
 assert.deepEqual(plan.rows[2].missing,['Tomate triturado']);
});
test('unknown and invalid saved values discarded',()=>{
 assert.deepEqual(clean({quantities:{rice:1000,eggs:-1,unknown:8,milk:'2'}, favorites:['rice','bogus','rice']}),{quantities:{rice:99},favorites:['rice']});
});
