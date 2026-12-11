// Fictitious prices in integer cents, per package. A null means unavailable.
export const shops = ['Tienda A', 'Tienda B', 'Tienda C'];
export const products = [
 {id:'rice',name:'Arroz',pack:'1 kg',prices:[165,179,161]},
 {id:'milk',name:'Leche',pack:'1 l',prices:[105,99,110]},
 {id:'apple',name:'Manzanas',pack:'1 kg',prices:[215,225,199]},
 {id:'lentils',name:'Lentejas',pack:'500 g',prices:[145,130,148]},
 {id:'bread',name:'Pan integral',pack:'400 g',prices:[119,135,125]},
 {id:'eggs',name:'Huevos',pack:'6 unidades',prices:[179,195,169]},
 {id:'soap',name:'Jabón de manos',pack:'500 ml',prices:[155,145,159]},
 {id:'tomato',name:'Tomate triturado',pack:'400 g',prices:[89,95,null]},
];
export const empty = () => ({quantities:{},favorites:[]});
export function clean(raw) {
 const out = empty();
 for(const p of products){
  const n = raw?.quantities?.[p.id];
  if(Number.isInteger(n) && n>0) out.quantities[p.id]=Math.min(n,99);
  if(Array.isArray(raw?.favorites) && raw.favorites.includes(p.id)) out.favorites.push(p.id);
 }
 return out;
}
// The demo has three stores. Evaluate each non-empty subset (7 options),
// then buy each item at the best price within that subset.
function route(selected, quantities, stores, extraStopCents) {
 const items = [];
 let subtotal = 0;
 for (const p of selected) {
  let best = null;
  for (const index of stores) {
   const price = p.prices[index];
   if (price != null && (!best || price < best.price)) best = {index, price};
  }
  if (!best) return null;
  const qty = quantities[p.id];
  subtotal += best.price * qty;
  items.push({shop: shops[best.index], name:p.name, qty});
 }
 const stops = new Set(items.map(item => item.shop)).size;
 const travel = (stops - 1) * extraStopCents;
 return {subtotal, travel, total: subtotal + travel, stops, items};
}

export function compare(raw, extraStopCents = 0) {
 if (!Number.isSafeInteger(extraStopCents) || extraStopCents < 0 || extraStopCents > 10000) {
  throw new RangeError('El coste por parada debe estar entre 0 y 10 000 céntimos.');
 }
 const {quantities} = clean(raw);
 const selected = products.filter(p => quantities[p.id]);
 if (!selected.length) return {rows:[], split:null, allInOne:null};
 const rows = shops.map((shop, i) => {
  const row = {shop, total:0, missing:[], items:[]};
  for (const p of selected) {
   if (p.prices[i] == null) row.missing.push(p.name);
   else {
    row.total += p.prices[i] * quantities[p.id];
    row.items.push(p.name);
   }
  }
  return row;
 });
 const allInOne = rows.filter(r => !r.missing.length).sort((a,b) => a.total - b.total)[0] ?? null;
 const unavailable = selected.filter(p => shops.every((_,i) => p.prices[i] == null)).map(p => p.name);
 if (unavailable.length) return {rows, allInOne, split:null, recommended:null, unavailable};

 const routes = [];
 for (let mask = 1; mask < 2 ** shops.length; mask++) {
  const subset = shops.map((_,i) => i).filter(i => mask & (1 << i));
  const candidate = route(selected, quantities, subset, extraStopCents);
  if (candidate) routes.push(candidate);
 }
 // If two routes cost the same, prefer fewer stops.
 const cheapest = routes.slice().sort((a,b) => a.subtotal - b.subtotal || a.stops - b.stops)[0];
 const recommended = routes.sort((a,b) => a.total - b.total || a.stops - b.stops)[0];
 const split = {total:cheapest.subtotal, items:cheapest.items, stops:cheapest.stops};
 return {rows, allInOne, split, recommended, unavailable};
}
