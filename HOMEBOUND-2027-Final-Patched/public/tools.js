import {REGIONS,CATEGORIES,EXPENSE_CATEGORIES} from './data.js';
import {makePersonal} from './personal.js';
import {makeV3,accountOptions,accountName,applyDeduction,storedDeduction} from './v3.js';
import {$,esc,uid,state,today,sorted,isDate,formatDate,formatTime,range,status,progress,empty,heading,sectionHead,gmap,external,field,renderField,icon,symbol,btn,ib,go,money,toLkr,aedEquivalent,budgetSummary,allowanceCard,listProgress,hasCoords,toast,updateFlight} from './ui.js';
import {sightQuery,placeQuery,routePoints,mountDailyMap} from './map.js';

export const MENU = [
 ['sights','compass','Sightseeing Bucket List','Optional places for the whole family'], ['routes','route','Daily Route Planner','Put your stops and breaks in order'],
 ['packing','bag','Packing Checklists','One list for each direction'], ['baby','baby','Baby Travel Checklist','Little essentials for the road'],
 ['docs','doc','Documents & VFS','Appointments and your own requirements'], ['flights','plane','Flight Information','Outbound and return flight details'],
 ['settings','edit','Trip Settings','Profile, appearance, budget and backup'], ['occasions','calendar','Events & Reminders','Family milestones, preparation lists and reminders'],
 ['shopping','bag','Shopping & Gifts','Purchases, packing and linked expenses'], ['fuel','route','Fuel Calculator','Estimate litres and travel costs'], ['vehicle','check','Vehicle Checklist','Get the car ready for the road'], ['travel','bag','Luggage Weight Calculator','Checked and cabin baggage for both flights'],
 ['stays','bed','Accommodation','Bookings, payments and check-in dates'], ['diary','star','Vacation Diary','Little Moments, Lifetime Memories'],
 ['photos','view','Photography Bucket List','Optional photo, video and reel ideas'], ['awards','trophy','Travel Achievements','Badges from your real progress'],
];
const currencies = ['LKR','AED'], priorities = ['Must Visit','Recommended','Optional'], sightStatuses = ['Wishlist','Scheduled','Visited','Skipped'];
const listNames = {outbound:'UAE to Sri Lanka',inbound:'Sri Lanka to UAE',baby:'Baby Travel Checklist'};
const categoryIcons = ['heritage','coast','nature','view','city'];
const needed = {required:true}, wide = {required:true,wide:true}, notes = field('notes','Notes','textarea');
const lat = field('lat','Latitude','number',{min:-90,max:90,step:0.000001});
const lng = field('lng','Longitude','number',{min:-180,max:180,step:0.000001});
const date = (key='date', label='Date', opts=needed) => field(key,label,'date',opts);
const sel = (name,label,options,opts=needed) => field(name,label,'select',{...opts,options});
const text = (name,label,opts) => field(name,label,'text',opts);
const put = (list,obj) => {const i = list.findIndex(x=>x.id===obj.id); if(i<0) list.push(obj); else list[i]=obj;};
const remove = (list,id) => {const i = list.findIndex(x=>x.id===id); if(i>=0) list.splice(i,1);};
const startDate = () => today() >= state.trip.start && today() <= state.trip.end ? today() : state.trip.start;
const validPair = v => ((v.lat === '') !== (v.lng === '')) ? 'Enter both latitude and longitude, or leave both blank.' : '';
const boundedAmount = {required:true,min:0.01,max:1000000000,step:0.01};
const renderDatalist = (id,values) => `<datalist id="${id}">${values.map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>`;
let region='all', query='', selectedDate='';
const routeDate=()=>selectedDate||startDate();
const blankRoute=()=>({start:'',end:'',stops:[]});
const dailyRoute=()=>state.routes[routeDate()]||blankRoute();
const dateForSight=s=>s.from||startDate();
const amountPair = lkr => `<strong>${money(lkr,'LKR')}</strong><br><small class="muted">${aedEquivalent(lkr,state.rate)}</small>`;
const amountPreview = values => {
 const preview = (amount,currency) => Number.isFinite(amount)&&amount>=0 ? amountPair(toLkr(amount,currency,state.rate)) : '<span class="muted">Enter an amount to see both currencies.</span>';
 return {
  extra:`<output class="small" data-amount-preview>${preview(values.amount,values.currency)}</output>`,
  onInput(form){
   const {amount,currency} = form.elements;
   $('[data-amount-preview]',form).innerHTML=preview(amount.valueAsNumber,currency.value);
  },
 };
};

export function makeTools(ctx) {
 const {edit,changed,render,navigate}=ctx;
 const personal=makePersonal(ctx,checkList), v3=makeV3(ctx);
 function more() {
  return heading('Trip tools','Make it yours','The details that make a family trip feel easy.') +
   `<div class="menu-grid">${MENU.map(([key,glyph,title,copy])=>`<a href="#${key}" class="card menu-item">${symbol(glyph)}<span class="grow"><b>${title}</b><span class="muted small">${copy}</span></span>${icon('chevron')}</a>`).join('')}</div>`+
   `<section class="card pad stack map-stack"><h2>Take HOMEBOUND offline</h2><p>On iPhone: Safari → Share → Add to Home Screen. On Android: open your browser menu and choose Install app or Add to Home screen.</p><p class="muted small">Once the app has loaded online, your plans and saved routes work offline. Uncached map tiles and Google Maps need internet. Your data is stored in this browser on this device; it’s not synced or backed up to the cloud. Clearing browser data can remove it.</p></section>`;
 }
 function sightCards() {
  const search = query.trim().toLowerCase();
  const matches = state.sights.filter(s=>(region==='all'||s.region===Number(region)) && (!search || `${s.name} ${REGIONS[s.region][0]} ${CATEGORIES[s.category]}`.toLowerCase().includes(search)));
  return matches.length ? REGIONS.map((r,i)=>{
   const rows = matches.filter(s=>s.region===i); if(!rows.length) return '';
   return `<section class="bucket-region"><h2>${esc(r[0])} <span class="muted small">· ${rows.length}</span></h2><div class="bucket-grid">${rows.map(s=>`<article class="card pad bucket-card"><div class="row">${symbol(categoryIcons[s.category])}<div class="grow"><h3>${esc(s.name)}</h3><p class="muted small">${esc(CATEGORIES[s.category])} · ${esc(range(s.from,s.to))}</p></div>${ib('edit',`Edit ${s.name}`,`sight:${s.id}`)}</div><div class="row wrap">${status(s.status)}<span class="label-chip">${esc(s.priority)}</span></div>${s.notes?`<p class="notes">${esc(s.notes)}</p>`:''}${s.safety?`<p class="notice">${esc(s.safety)}</p>`:''}<div class="actions">${btn('Add to Daily Route',`schedule:${s.id}`,{glyph:'plus'})}${external(gmap(sightQuery(s)),'Directions')}</div></article>`).join('')}</div></section>`;
  }).join('') : empty('No attractions match your filters.');
 }
 function sights() {
  const viewed = listProgress(state.sights.map(s=>({done:s.status==='Visited'})));
  return heading('Explore Sri Lanka','Sightseeing Bucket List','All stops are optional. Add favorites to a daily route without changing the itinerary.',btn('Add attraction','sight:new',{glyph:'plus',cls:'btn primary'}))+
   `<div class="card pad progress-line"><p><strong>${viewed.done} of ${viewed.total} visited</strong><span>${viewed.percent}%</span></p>${progress(viewed.percent,'Sightseeing visited')}</div><div class="toolbar">${renderField(text('sight-search','Search attractions',{placeholder:'Search by name, region or category'}),query)}${renderField(sel('sight-region','Region',[['all','All regions'],...REGIONS.map((r,i)=>[i,r[0]])]),region)}</div><div id="sight-results">${sightCards()}</div>`;
 }
 function sightEdit(id) {
  const s = state.sights.find(x=>x.id===id), current = s || {region:0,category:0,from:state.trip.start,to:'',priority:'Optional',status:'Wishlist'};
  edit(s?'Edit attraction':'Add attraction',[
   text('name','Name',wide),sel('region','Region',REGIONS.map((r,i)=>[i,r[0]])),sel('category','Category',CATEGORIES.map((c,i)=>[i,c])),date('from','Suggested start'),date('to','Suggested end',{}),sel('priority','Priority',priorities),sel('status','Status',sightStatuses),lat,lng,text('safety','Family safety note',{wide:true,length:260}),notes,
  ],current,v=>{
   if(v.to && v.to<v.from) return 'The suggested end must be on or after the start.';
   if(validPair(v)) return validPair(v);
   put(state.sights,{id:s?.id||uid(),...v,region:Number(v.region),category:Number(v.category)});
  },s?()=>{
   for(const r of Object.values(state.routes)) for(const stop of r.stops) if(stop.sight===id){
    delete stop.sight;Object.assign(stop,{name:s.name,place:s.name,query:sightQuery(s),lat:s.lat,lng:s.lng});
   }
   remove(state.sights,id);
  }:null);
 }
 function appendSight(s,day=routeDate()) {
  const r=state.routes[day]||blankRoute();
  if(r.stops.some(x=>x.sight===s.id)) return false;
  r.stops.push({id:uid(),name:s.name,place:s.name,type:'Attraction',sight:s.id});
  state.routes[day]=r;
  if(s.status==='Wishlist') s.status='Scheduled';
  return true;
 }
 function schedule(id) {
  const s=state.sights.find(x=>x.id===id);if(!s) return;
  edit('Add to Daily Route',[date('date','Route date')],{date:dateForSight(s)},v=>{
   if(!appendSight(s,v.date)) return 'This attraction is already in that day’s route.';
   selectedDate=v.date;
  },null,{label:'Add stop',after:()=>navigate('routes')});
 }
 function routeEdit(){
  const day=routeDate(), existing=state.routes[day];
  edit(existing?'Edit daily route':'Set up daily route',[date(),text('start','Start',{list:'route-places'}),text('end','End',{list:'route-places'})],{date:day,...dailyRoute()},v=>{
   if(v.date!==day&&Object.hasOwn(state.routes,v.date)) return 'This date already has a route. Choose a different date.';
   state.routes[v.date]={start:v.start,end:v.end,stops:existing?.stops||[]};
   if(day!==v.date) delete state.routes[day];
   selectedDate=v.date;
  },existing?()=>{delete state.routes[day];}:null,{extra:renderDatalist('route-places',state.destinations.map(d=>d.name)),deleteMessage:'Delete this daily route and all of its stops? This cannot be undone.'});
 }
 function routes() {
  const r=dailyRoute(), points=routePoints(r), located=points.filter(hasCoords).length, day=routeDate();
  const driving = points.filter(p=>p.place);
  const legs = driving.slice(1).map((p,i)=>external(gmap(p.query||placeQuery(p.place),driving[i].query||placeQuery(driving[i].place)),`Leg ${i+1}`,'btn'));
  const full = r.start&&r.end&&driving.length>=2 ? external(gmap(placeQuery(r.end),placeQuery(r.start),driving.slice(1,-1).map(s=>s.query||placeQuery(s.place))),'Open in Google Maps','btn') : '';
  const related=sorted(state.itinerary.filter(a=>a.date===day&&a.status!=='Cancelled'));
  const relevant=state.sights.filter(s=>s.from<=day&&(s.to||s.from)>=day);
  return heading('Driving in Sri Lanka','Daily Route Planner','Order your stops and breaks. Changes are saved as you make them.',btn(state.routes[day]?'Edit route':'Set up route','daily-edit',{glyph:'edit',cls:'btn primary'}))+
   `<div class="route-grid"><div class="stack"><section class="card pad stack" aria-label="Route date and endpoints"><div class="row wrap">${renderField(date('route-date','Route date'),day)}${Object.keys(state.routes).length?renderField(sel('saved-route','Saved routes',[['','Choose a saved route'],...Object.keys(state.routes).sort().map(d=>[d,formatDate(d,{day:'numeric',month:'short',year:'numeric'})])],{}),state.routes[day]?day:''):''}</div><p><b>${esc(r.start||'Start not set')}</b> → <b>${esc(r.end||'End not set')}</b></p><p class="small muted">${related.length?`Itinerary: ${related.map(a=>esc(a.title)).join(' · ')}`:'No itinerary activity for this date.'}</p></section>
   <section class="card clipped"><div class="list-head"><div class="row"><h2 class="section-label">Ordered stops</h2>${btn('Add stop','stop:new',{glyph:'plus'})}</div><div class="actions">${btn('Meal break','break:Meal break')}${btn('Baby rest break','break:Baby rest break')}</div></div><div id="ordered-points">${points.length?`<ol class="simple-list">${points.map((p,i)=>{
    const stopIndex = r.stops.findIndex(s=>s.id===p.id);
    return `<li class="simple-row"><span class="number">${i+1}</span><span class="grow"><b>${esc(p.name)}</b><span class="muted small">${esc(p.type)}${p.place&&p.place!==p.name ? ` · ${esc(p.place)}` : ''}${!hasCoords(p)?' · Not on schematic':''}</span></span>${stopIndex>=0 ? `<div class="route-moves">${ib('up',`Move ${p.name} up`,`move:${p.id}:up`,stopIndex===0)}${ib('down',`Move ${p.name} down`,`move:${p.id}:down`,stopIndex===r.stops.length-1)}${ib('edit',`Edit ${p.name}`,`stop:${p.id}`)}</div>`:''}</li>`;
   }).join('')}</ol>`:empty('Set a start and end, then add attractions or breaks.')}</div></section>
   <section class="card pad stack"><h2 class="section-label">Sightseeing suggestions</h2>${relevant.length?`<div class="actions">${relevant.map(s=>btn(s.name,`route-sight:${s.id}`,{glyph:'plus',disabled:r.stops.some(x=>x.sight===s.id)})).join('')}</div>`:`<p class="muted">No suggested attractions for this date. ${go('sights','Browse the bucket list')}</p>`}</section></div>
   <div class="stack"><section class="card clipped" aria-label="Daily route schematic"><div id="daily-map" class="map route" aria-label="Numbered map of daily stops"></div><p class="map-card-foot" id="route-map-note">${located ? `${located} of ${points.length} points shown. ` : 'Stops appear when their locations have coordinates. '}Dashed lines connect planned stops, not actual roads.</p></section><section class="card pad"><h2 class="section-label">Driving directions</h2><p class="muted small">Google Maps needs internet and may limit the number of stops on mobile. Unlocated breaks stay on your list but are omitted from directions.</p><div id="drive-links"><div class="leg">${driving.length-2>9 ? '' : full}${legs.join('')}</div>${!legs.length?'<p class="muted small">Add two named locations to get directions.</p>':''}</div></section></div></div>`;
 }
 function stopEdit(id, kind) {
  const r=dailyRoute(), item=r.stops.find(x=>x.id===id), sight=item?.sight&&state.sights.find(s=>s.id===item.sight);
  const defaults=sight?{...item,name:sight.name,place:sight.name,lat:sight.lat,lng:sight.lng}:item||{name:kind||'',type:kind||'Custom stop',place:''};
  edit(item?'Edit stop':kind?`Add ${kind.toLowerCase()}`:'Add custom stop',[
   text('name','Stop name',wide),sel('type','Type',['Custom stop','Attraction','Meal break','Baby rest break']),text('place','Place for directions',{placeholder:'Optional for breaks'}),lat,lng,
  ],defaults,v=>{
   if(validPair(v)) return validPair(v);
   if(!v.place&&['Custom stop','Attraction'].includes(v.type)) v.place=v.name;
   const same=sight&&['name','place','type','lat','lng'].every(key=>String(defaults[key]??'')===v[key]);
   put(r.stops,{id:item?.id||uid(),...v,...(same?{sight:sight.id}:{})});
   state.routes[routeDate()]=r;
  },item?()=>remove(r.stops,item.id):null,sight?{extra:`<p class="muted small">This stop follows ${esc(sight.name)}. Changing any fields saves it as an independent route stop.</p>`}:{});
 }
 let converterValue='', converterFrom='LKR', scrollConverter=false;
 const convert=()=>converterValue!==''&&Number.isFinite(Number(converterValue))&&Number(converterValue)>=0?(converterFrom==='LKR'?Number(converterValue)/state.rate:Number(converterValue)*state.rate):null;
 const conversionText=()=>{const total=convert();return total===null?'Enter an amount':money(total,converterFrom==='LKR'?'AED':'LKR');};
 function converter(){
  const target=converterFrom==='LKR'?'AED':'LKR';
  return `<section class="card pad stack" id="converter"><div class="row wrap"><h2 class="section-label grow">Quick currency converter</h2>${btn('Edit manual rate','rate',{glyph:'edit'})}</div><div class="row wrap">${renderField(field('convert-amount',`Amount in ${converterFrom}`,'number',{id:'convert-amount',min:0,step:'any'}),converterValue)}${btn(`Swap to ${target} → ${converterFrom}`,'convert-swap')}</div><div class="actions" aria-label="Quick LKR amounts">${[1000,5000,10000,25000,50000,100000].map(n=>btn(`${n.toLocaleString('en-GB')} LKR`,`convert-quick:${n}`,{cls:'chip-btn'})).join('')}</div><div class="row wrap"><output for="convert-amount" class="big-amount grow" id="convert-result">${conversionText()}</output>${btn('Copy converted amount','convert-copy',{disabled:convert()===null})}</div><p class="muted small">Manual planning rate: 1 AED = ${state.rate} LKR. Not a live exchange rate.</p></section>`;
 }
 const focusConverter=()=>{const control=$('[name="convert-amount"]');control?.focus({preventScroll:true});$('#converter')?.scrollIntoView({block:'start'});};
 function budget() {
  const sums = budgetSummary(state);
  return heading('Travel spending','Budget','Track expenses in LKR with AED equivalents at your manual planning rate.',btn('Add expense','expense:new',{glyph:'plus',cls:'btn primary'}))+
   `<div class="budget-grid">${[['Vacation budget',sums.limit],['Total expenses',sums.spent],['Remaining budget',sums.left]].map(([title,amount],i)=>`<div class="card pad stack"><span class="muted">${title}</span>${!state.budget&&i!==1?'<strong class="big-amount">Not set</strong>':`<strong class="big-amount">${money(amount,'LKR')}</strong><small class="muted">${aedEquivalent(amount,state.rate)}</small>`}</div>`).join('')}</div><section class="card pad stack"><div class="row wrap"><strong class="grow">${state.budget ? `${sums.percent}% of budget used` : 'Set a budget to track usage'}</strong>${btn(state.budget?'Edit budget':'Set budget','budget',{glyph:'edit'})}${btn('Edit exchange rate','rate',{glyph:'edit'})}</div>${progress(sums.percent,'Budget usage')}<p class="muted small">Manual planning rate: 1 AED = ${esc(state.rate)} LKR. This is not a live market rate.</p></section>
   <div class="split budget-tools map-stack">${converter()}${allowanceCard(sums)}</div>
   ${v3.budgetSections()}
   <section class="card clipped map-stack"><div class="list-head"><h2 class="section-label">Expenses</h2></div>${state.expenses.length ? `<ul class="simple-list">${sorted(state.expenses).reverse().map(e=>`<li class="simple-row"><span class="grow"><b>${esc(e.description)}</b><span class="muted small">${esc(formatDate(e.date))} · ${esc(e.category)}${e.accountId&&accountName(e.accountId)?` · ${esc(accountName(e.accountId))}`:''}</span>${e.notes?`<p class="notes">${esc(e.notes)}</p>`:''}</span><span>${amountPair(toLkr(e.amount,e.currency,state.rate))}</span>${ib('edit',`Edit ${e.description}`,`expense:${e.id}`)}</li>`).join('')}</ul>`:empty('No expenses yet.')}</section>`;
 }
 function expense(id,shopping=null) {
  const e=state.expenses.find(x=>x.id===id);
  const values={...(e||{date:startDate(),currency:'LKR',category:'Other'}),...(shopping?{description:shopping.name,amount:shopping.actual,currency:shopping.currency}:{}),accountAmount:''};
  const account=e?.accountId&&state.accounts.find(a=>a.id===e.accountId);
  const previous=account&&storedDeduction(e,account)?`Recorded deduction: ${money(e.accountAmount,account.currency)}.`:'';
  const preview=amountPreview(values);
  edit(shopping?'Update linked shopping expense':e?'Edit expense':'Add expense',[text('description','Description',wide),field('amount','Amount','number',boundedAmount),sel('currency','Currency',currencies),date(),sel('category','Category',EXPENSE_CATEGORIES),sel('accountId','Payment account (optional)',accountOptions('Not linked to an account'),{}),field('accountAmount','Actual deduction in payment account currency (optional)','number',{min:.01,max:1e12,step:.01}),notes],values,v=>{
   const {accountAmount,...fields}=v;
   const next={...e,id:e?.id||uid(),...fields,amount:Number(v.amount)};
   if(!next.accountId) delete next.accountId;
   const a=state.accounts.find(a=>a.id===next.accountId);
   if(next.accountId&&!a) return 'Choose an existing payment account.';
   if(accountAmount!==''&&(!a||!Number.isFinite(Number(accountAmount))||Number(accountAmount)<=0)) return 'Enter a positive deduction and select its payment account.';
   const unchanged=e&&next.accountId===e.accountId&&next.currency===e.currency&&next.amount===e.amount;
   if(!unchanged||!a||!storedDeduction(e,a)||accountAmount!=='') applyDeduction(next,accountAmount);
   // Accommodation payments are recorded in the booking currency, so their paid amount stays fixed.
   const stay=next.stayId&&state.stays.find(s=>s.id===next.stayId);
   if(stay&&next.currency!==stay.currency) return `This payment is linked to a booking in ${stay.currency}. Keep that currency.`;
   put(state.expenses,next);
  },e?()=>remove(state.expenses,id):null,{...preview,extra:preview.extra+`<p class="muted small">${esc(previous)} Leave the deduction blank to keep an unchanged expense’s recorded deduction, or convert a new/changed expense at the current planning rate. Enter the actual amount deducted when known. ${shopping?'Saving updates the existing expense, not a new transaction.':''}</p>`});
 }
 function checkList(list,key,title,addLabel='Add item') {
  const prog = listProgress(list);
  return `<section class="card clipped"><div class="list-head"><div class="row"><h2>${esc(title)}</h2>${btn(addLabel,`item:${key}:new`,{glyph:'plus'})}</div><p class="muted small">${prog.done} of ${prog.total} checked · ${prog.percent}%</p>${progress(prog.percent,title)}</div>${list.length ? `<ul class="simple-list">${list.map(item=>`<li class="simple-row"><label class="check-label"><input type="checkbox" data-check="${esc(key)}:${esc(item.id)}"${item.done?' checked':''}><span>${esc(item.name)}</span></label>${ib('edit',`Edit ${item.name}`,`item:${key}:${item.id}`)}</li>`).join('')}</ul>`:empty('No items yet.')}</section>`;
 }
 function packing(isBaby = false) {
  return isBaby ? heading('Family travel','Baby Travel Checklist','Keep the essentials handy for short drives and long days.',btn('Reset for Next Trip','reset-baby'))+checkList(state.lists.baby,'baby','Baby essentials') : heading('Ready to go','Packing Checklists','Check each list independently as you get ready to travel.')+`<div class="split">${checkList(state.lists.outbound,'outbound',listNames.outbound)}${checkList(state.lists.inbound,'inbound',listNames.inbound)}</div>`;
 }
 const getList = key => key==='photos' ? state.photos : Object.hasOwn(state.lists,key) ? state.lists[key] : state.docs.find(d=>d.id===key)?.requirements;
 function itemEdit(key,id) {
  const list=getList(key); if(!list) return;
  const item=list.find(x=>x.id===id);
  edit(item?'Edit checklist item':'Add checklist item',[text('name','Item',wide)],item||{},v=>put(list,{id:item?.id||uid(),name:v.name,done:item?.done||false}),item?()=>remove(list,id):null);
 }
 function docs() {
  return heading('Official work','Documents & VFS','Add your own requirements and appointments. Don’t store document scans here.',btn('Add task','doc:new',{glyph:'plus',cls:'btn primary'}))+
   (state.docs.length?`<div class="stack">${sorted(state.docs).map(d=>`<article class="card pad stack"><div class="row"><div class="grow"><h3>${esc(d.title)}</h3><p class="muted small">${esc(formatDate(d.date,{weekday:'short',month:'short',day:'numeric'}))}${d.time?` · ${esc(formatTime(d.time))} Sri Lanka time`:''}${d.office?` · ${esc(d.office)}`:''}</p></div>${status(d.done?'Completed':'Planned')}${ib('edit',`Edit ${d.title}`,`doc:${d.id}`)}</div>${d.notes?`<p class="notes">${esc(d.notes)}</p>`:''}${checkList(d.requirements,d.id,'Requirements','Add requirement')}<div class="actions">${btn(d.done?'Mark planned':'Complete task',`doc-done:${d.id}`,{glyph:'check'})}</div></article>`).join('')}</div>`:empty('No documentation tasks yet.'));
 }
 function docEdit(id) {
  const d=state.docs.find(x=>x.id===id);
  edit(d?'Edit document task':'Add document task',[text('title','Task',wide),date(),field('time','Appointment time (Sri Lanka)','time'),text('office','Office or location',{wide:true}),sel('done','Status',[['no','Planned'],['yes','Completed']]),notes],{date:startDate(),...d,done:d?.done?'yes':'no'},v=>put(state.docs,{id:d?.id||uid(),...v,done:v.done==='yes',requirements:d?.requirements||[]}),d?()=>remove(state.docs,id):null);
 }
 function flights() {
  return heading('Across the Indian Ocean','Flight Information','Personal trip details only. These are not official boarding passes.')+`<div class="split">${state.flights.map((f,i)=>{
   const zone=i?'Sri Lanka time':'UAE time', arrivalZone=i?'UAE time':'Sri Lanka time';
   const details=[['Airline',f.airline],['Flight number',f.number],['Departure airport',f.from],['Arrival airport',f.to],['Booking reference',f.booking],['Seat',f.seat],['Baggage notes',f.baggage]];
   return `<article class="ticket card"><p class="eyebrow">${i?'Return':'Outbound'} flight</p><h2>${i?'Sri Lanka → UAE':'UAE → Sri Lanka'}</h2><p>${esc(formatDate(f.date,{day:'numeric',month:'long',year:'numeric'}))} · ${esc(formatTime(f.time))}${f.time?` ${zone}`:''}</p><p>${f.arrival ? `Expected arrival: ${esc(formatDate(f.arrival,{day:'numeric',month:'long',year:'numeric'}))}${f.arrivalTime?` · ${esc(formatTime(f.arrivalTime))} ${arrivalZone}`:''}`:'Arrival date to be confirmed'}</p><hr>${details.some(([,v])=>v)?`<dl>${details.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:'<p>Airline, airports and booking details haven’t been entered.</p>'}${f.notes?`<p class="notes">${esc(f.notes)}</p>`:''}<div>${btn(`Edit ${i?'return':'outbound'} flight`,`flight:${i}`,{glyph:'edit'})} ${go('travel','Manage luggage weights')}</div></article>`;
  }).join('')}</div>`;
 }
 function flightEdit(i) {
  const f=state.flights[i]; if(!f) return;
  edit(i?'Edit return flight':'Edit outbound flight',[
   date('date','Departure date'),field('time',`Departure time (${i?'Sri Lanka':'UAE'})`,'time'),date('arrival','Arrival date',{}),field('arrivalTime',`Arrival time (${i?'UAE':'Sri Lanka'})`,'time'),text('airline','Airline'),text('number','Flight number'),text('from','Departure airport'),text('to','Arrival airport'),text('booking','Booking reference'),text('seat','Seat number'),text('baggage','Baggage notes',{wide:true}),notes,
  ],f,v=>{if(v.arrival&&v.arrival<v.date) return 'Arrival date cannot be before departure date.'; if(v.arrivalTime&&!v.arrival) return 'Choose the arrival date when entering an arrival time.'; updateFlight(i,v);});
 }
 return {
  pages:{more,sights,routes,budget,packing:()=>packing(),baby:()=>packing(true),docs,flights,...personal.pages,...v3.pages,fuel:()=>personal.pages.fuel()+v3.odometer()},
  home:v3.home,
  mount(page){v3.mount();if(page==='routes') mountDailyMap($('#daily-map'),routePoints(dailyRoute()));if(page==='budget'&&scrollConverter){scrollConverter=false;requestAnimationFrame(focusConverter);}},
  onInput(el){
   if(v3.onInput(el)) return;
   if(el.name==='sight-search'){query=el.value;$('#sight-results').innerHTML=sightCards();}
   if(el.name==='convert-amount'){converterValue=el.value;$('#convert-result').textContent=conversionText();$('[data-action="convert-copy"]').disabled=convert()===null;}
  },
  onChange(el){
   if(v3.onChange(el)) return true;
   if(el.id==='backup-file'){void personal.importFile(el);return true;}
   if(el.name==='appearance'&&['light','dark','system'].includes(el.value)){state.theme=el.value;changed('Appearance saved',{keepFocus:true});return true;}
   if(el.dataset.shopping){const [key,id]=el.dataset.shopping.split(':');const item=state.shopping.find(x=>x.id===id);if(item&&['done','packed'].includes(key)){item[key]=el.checked;changed('',{keepFocus:true});}return true;}
   if(el.name==='sight-region'){region=el.value;$('#sight-results').innerHTML=sightCards();return true;}
   if(el.name==='route-date'||el.name==='saved-route'){if(isDate(el.value)){selectedDate=el.value;render({keepFocus:true});}return true;}
   if(el.dataset.check){const [key,id]=el.dataset.check.split(':'); const item=getList(key)?.find(x=>x.id===id); if(item){item.done=el.checked;changed('',{keepFocus:true});} return true;}
   return false;
  },
  onAction(action,id,detail){
   switch(action){
    case 'converter-open': scrollConverter=true;navigate('budget');break;
    case 'convert-quick':converterFrom='LKR';converterValue=id;render({keepFocus:true});break;
    case 'convert-swap': {
     const total=convert();converterFrom=converterFrom==='LKR'?'AED':'LKR';converterValue=total===null?'':String(Math.round(total*100)/100);render();$('[data-action="convert-swap"]')?.focus();break;
    }
    case 'convert-copy': {
     if(convert()===null) break;
     if(!navigator.clipboard) {toast('Clipboard unavailable. Select the result to copy it.');break;}
     void navigator.clipboard.writeText(conversionText()).then(()=>toast('Converted amount copied'),()=>toast('Clipboard unavailable. Select the result to copy it.'));break;
    }
    case 'reset-vehicle':if(confirm('Uncheck all vehicle items? Your custom items will remain.')){state.lists.vehicle.forEach(i=>i.done=false);changed('Vehicle checklist reset');}break;
    case 'sight': sightEdit(id); break;
    case 'schedule': schedule(id); break;
    case 'expense': expense(id); break;
    case 'shop-update-expense': {const item=state.shopping.find(i=>i.id===id),e=state.expenses.find(e=>e.shoppingId===id);if(item&&e&&item.actual>0) expense(e.id,item);break;}
    case 'budget': {
     const values = state.budget||{currency:'LKR'};
     edit('Vacation budget',[field('amount','Amount','number',boundedAmount),sel('currency','Currency',currencies)],values,v=>{state.budget={...v,amount:Number(v.amount)};},state.budget?()=>{state.budget=null;}:null,amountPreview(values)); break;
    }
    case 'rate': edit('Manual planning rate',[field('rate','LKR per 1 AED','number',{required:true,min:0.0001,max:100000,step:0.0001,wide:true})],{rate:state.rate},v=>{const next=Number(v.rate);if(next!==state.rate){const legacy=state.expenses.filter(e=>{const a=state.accounts.find(a=>a.id===e.accountId);return a&&!storedDeduction(e,a);});if(legacy.length)return 'Review old account deductions first: in Budget → Travel Wallet, edit them or choose Lock at current rate. This protects historical balances.';}state.rate=next;}); break;
    case 'item': itemEdit(id,detail); break;
    case 'reset-baby': if(confirm('Uncheck the baby checklist for the next trip? Your items will remain.')){state.lists.baby.forEach(i=>i.done=false);changed('Baby checklist reset');} break;
    case 'doc': docEdit(id); break;
    case 'doc-done': {const d=state.docs.find(x=>x.id===id);if(d){d.done=!d.done;changed('Document task updated');} break;}
    case 'flight': flightEdit(Number(id)); break;
    case 'stop': stopEdit(id); break;
    case 'break': stopEdit('new',id); break;
    case 'daily-edit':routeEdit();break;
    case 'route-sight':{const s=state.sights.find(x=>x.id===id);if(s&&appendSight(s)) changed('Stop saved',{keepFocus:true});break;}
    case 'move':{const stops=dailyRoute().stops,i=stops.findIndex(x=>x.id===id),j=i+(detail==='up'?-1:1);if(i>=0&&j>=0&&j<stops.length){[stops[i],stops[j]]=[stops[j],stops[i]];changed('Route order saved',{keepFocus:true});}break;}
    case 'reminder-done':{const item=state.reminders.find(x=>x.id===id);if(item){item.done=!item.done;changed('Reminder updated',{keepFocus:true});}break;}
    default:return v3.onAction(action,id,detail)||personal.onAction(action,id);
   }
   return true;
  },
 };
}
