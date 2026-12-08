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
export function compare(raw) {
 const {quantities} = clean(raw);
 const selected = products.filter(p => quantities[p.id]);
 if(!selected.length) return {rows:[], split:null, allInOne:null};
 const rows = shops.map((shop,i)=>({shop,total:0,missing:[],items:[]}));
 let splitTotal=0;
 const splitItems=[];
 for(const p of selected){
  const qty=quantities[p.id];
  const best = p.prices.reduce((a,n,i)=>n===null?a:(a===null || n<a.price?{index:i,price:n}:a),null);
  for(const [i,row] of rows.entries()){
   if(p.prices[i]===null) row.missing.push(p.name);
   else { row.total+= p.prices[i]*qty; row.items.push(p.name); }
  }
  splitTotal += best.price*qty;
  splitItems.push({shop:shops[best.index],name:p.name,qty});
 }
 const allInOne = rows.filter(r=>!r.missing.length).sort((a,b)=>a.total-b.total)[0]??null;
 return {rows,allInOne,split:{total:splitTotal,items:splitItems,stops:new Set(splitItems.map(x=>x.shop)).size}};
}
