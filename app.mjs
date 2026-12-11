import {shops,products,empty,clean,compare} from './planner.mjs';
const storeKey='cesta-demo-v1';
const el=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
let state=empty();
try{state=clean(JSON.parse(localStorage.getItem(storeKey)??'null'));}catch{}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state));}catch{}}
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,fn,{cls='',label='',pressed}={}){
 const b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);
 if(label)b.setAttribute('aria-label',label);
 if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
 return b;
}
function change(id,by){
 const next=Math.max(0,Math.min(99,(state.quantities[id]??0)+by));
 if(next===0)delete state.quantities[id];else state.quantities[id]=next;
 save();renderPlan();
}
function renderCatalog(focus){
 const box=el('catalog');box.replaceChildren();
 const term=el('filter').value.toLocaleLowerCase('es').trim();
 const picks=products.filter(p=>p.name.toLocaleLowerCase('es').includes(term)&&(!el('onlyFav').checked||state.favorites.includes(p.id)));
 if(!picks.length)box.append(node('p','No hay productos con ese filtro.','hint'));
 for(const p of picks){
  const item=node('article',null,'item'), row=node('div',null,'section-head'), desc=node('div');
  desc.append(node('h3',p.name),node('span',p.pack,'hint'));
  const actions=node('div',null,'controls'), pinned=state.favorites.includes(p.id);
  const favorite=btn('★',()=>{state.favorites=pinned?state.favorites.filter(x=>x!==p.id):[...state.favorites,p.id];save();renderCatalog(p.id);},{cls:'quiet fav',label:'Favorito: '+p.name,pressed:pinned});
  actions.append(favorite,btn('Añadir',()=>change(p.id,1),{label:'Añadir '+p.name}));
  row.append(desc,actions);
  const prices=node('ul',null,'prices');
  shops.forEach((s,i)=>prices.append(node('li',s+': '+(p.prices[i]===null?'no disponible':money(p.prices[i])))));
  item.append(row,prices);box.append(item);if(focus===p.id)favorite.focus();
 }
}
function result(title,amount,detail){
 const row=node('div',null,'result');row.append(node('strong',title),node('span',amount),node('p',detail));return row;
}
function renderPlan(){
 const b=el('basket'), totals=el('totals');b.replaceChildren();totals.replaceChildren();
 const count=Object.keys(state.quantities).length;el('clear').disabled=!count;
 el('jump').textContent='Ir a mi lista ('+Object.values(state.quantities).reduce((a,b)=>a+b,0)+')';
 const cost = Number(el('cost').value);
 el('cost-label').textContent=money(cost);
 el('cost').setAttribute('aria-valuetext',money(cost));
 if(!count){b.append(node('p','Añade un producto para empezar.','hint'));return;}
 for(const p of products.filter(p=>state.quantities[p.id])){
  const row=node('div',null,'cartline'), step=node('div',null,'controls');
  step.append(btn('−',()=>{change(p.id,-1);restore(p.id,'minus');},{label:'Quitar una unidad de '+p.name,cls:'quiet'}),node('span','× '+state.quantities[p.id]),btn('+',()=>{change(p.id,1);restore(p.id,'plus');},{label:'Añadir una unidad de '+p.name,cls:'quiet'}));
  step.children[0].dataset.control=p.id+'-minus';step.children[2].dataset.control=p.id+'-plus';
  row.append(node('strong',p.name),step);b.append(row);
 }
 const c=compare(state,cost);
 const plan=c.recommended;
 if(!plan) {
  totals.append(result('Cesta incompleta','Sin disponibilidad',c.unavailable.join(', ')));
 } else {
  const title=plan.stops===1?'Una sola parada':plan.stops+' paradas';
  const summary=result(title,money(plan.total),money(plan.subtotal)+' en productos + '+money(plan.travel)+' en desplazamientos');
  summary.classList.add('recommendation');
  for(const shop of shops){
   const lines=plan.items.filter(item=>item.shop===shop);
   if(!lines.length)continue;
   summary.append(node('h3',shop),node('p',lines.map(item=>item.qty+' × '+item.name).join(' · ')));
  }
  if(c.allInOne){
   const saving=c.allInOne.total-plan.total;
   summary.append(node('p',saving>0?'Ahorras '+money(saving)+' frente a comprar todo en '+c.allInOne.shop+'.':'Visitar más tiendas no reduce el coste total.','saving'));
  }else summary.append(node('p','Ninguna tienda tiene toda la lista.','saving'));
  totals.append(summary);
  if(c.allInOne)totals.append(result('Mejor en una sola tienda',money(c.allInOne.total),c.allInOne.shop));
  if(cost>0&&c.split.stops>1)totals.append(result('Mínimo sin desplazamientos',money(c.split.total),c.split.stops+' paradas'));
 }
 for(const r of c.rows)totals.append(result(r.shop,money(r.total),r.missing.length?'Subtotal. Sin existencias: '+r.missing.join(', '):'Cesta completa'));
}
function restore(id,which){(document.querySelector('[data-control="'+id+'-'+which+'"]')??el('filter')).focus();}
el('filter').addEventListener('input',()=>renderCatalog());
el('onlyFav').addEventListener('change',()=>renderCatalog());
el('sample').addEventListener('click',()=>{state.quantities={rice:1,milk:2,apple:1,tomato:1};save();renderPlan();});
el('clear').addEventListener('click',()=>{state.quantities={};save();renderPlan();el('filter').focus();});
el('cost').addEventListener('input',renderPlan);
renderCatalog();renderPlan();
