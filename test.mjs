import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,clean,products} from './planner.mjs';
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
const sample = {quantities:{rice:1,milk:2,apple:1,tomato:1}};
test('a medium stop cost makes two stores cheaper than one or three', () => {
 const plan = compare(sample, 10).recommended;
 assert.deepEqual([plan.stops, plan.subtotal, plan.travel, plan.total], [2,653,10,663]);
 assert.equal(plan.items.find(item => item.name==='Tomate triturado').shop, 'Tienda B');
});
test('ties favor fewer stops and the first visit costs nothing', () => {
 for (const [cost, stops, total] of [[0,3,647],[6,2,659],[25,2,678],[26,1,679],[300,1,679]]) {
  const best = compare(sample, cost).recommended;
  assert.deepEqual([best.stops, best.total],[stops,total]);
 }
});
test('items unavailable everywhere never lead to a misleading complete price', () => {
 const original = products[0].prices;
 try {
  products[0].prices = [null,null,null];
  const result = compare(sample);
  assert.deepEqual(result.unavailable, ['Arroz']);
  assert.equal(result.split,null);
  assert.equal(result.recommended,null);
  assert.equal(result.allInOne,null);
  assert.ok(result.rows.every(row => row.missing.includes('Arroz')));
  products[0].prices = [null,null,200];
  const splitOnly = compare(sample, 80);
  assert.equal(splitOnly.allInOne, null);
  assert.equal(splitOnly.recommended.stops, 2);
 } finally {
  products[0].prices = original;
 }
});
test('costs must be valid integer cents', () => {
 for (const cost of [-1, 0.1, 10001, '3', Infinity, NaN]) assert.throws(()=>compare(sample,cost), RangeError);
});
test('all 255 nonempty baskets match exhaustive assignments', () => {
 for (let mask=1; mask<2**products.length; mask++) {
  const list=products.filter((_,i)=>mask & (1<<i));
  const quantities=Object.fromEntries(list.map(p=>[p.id,1]));
  for (const cost of [0, 7, 26, 150]) {
   let min=Infinity, stops=Infinity;
   function visit(index, used, sum) {
    if (index===list.length) {
     const total=sum + (used.size - 1)*cost;
     if (total<min || (total===min && used.size<stops)) { min=total; stops=used.size; }
     return;
    }
    list[index].prices.forEach((amount,store)=>{
     if (amount!==null) visit(index+1,new Set(used).add(store),sum+amount);
    });
   }
   visit(0,new Set(),0);
   const recommended=compare({quantities},cost).recommended;
   assert.deepEqual([recommended.total,recommended.stops],[min,stops]);
  }
 }
});
