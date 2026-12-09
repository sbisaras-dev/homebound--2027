import {TRIP, FUEL, BAG_TYPES, SHOP_CATEGORIES, REMINDER_CATEGORIES, REMINDER_PRIORITIES, EVENT_TYPES, DEFAULT_EVENTS, PHASES, ITINERARY, ATTRACTIONS, DESTINATIONS, ROUTES, LISTS, DOCS, FLIGHTS, ACCOUNT_KINDS, STAY_STATUSES, PHOTO_TYPES, SHORTCUTS, DEFAULT_PINS, PHOTOS} from './data.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const KEY = 'homebound.sl2027.lite.v1';
const paths = {
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15h2m4 0h2"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>', wallet:'<path d="M20 8V5H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7m18 6h-6v4h6m-4-2h.01"/>', more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', bag:'<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M8 11v6m8-6v6"/>',
 back:'<path d="m15 18-6-6 6-6"/>', arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', chevron:'<path d="m9 18 6-6-6-6"/>', plus:'<path d="M12 5v14M5 12h14"/>', edit:'<path d="M12 20h9m-4.5-16.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>', check:'<path d="m5 12 4 4L19 6"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4z"/>', route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>', baby:'<circle cx="12" cy="12" r="8"/><path d="M10 11h.01m4 0h.01m-5 3c2 2 4 2 6 0M12 4c0 2 1 3 3 3"/>', doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Zm0 0v6h6M8 13h8m-8 4h6"/>',
 heritage:'<path d="m3 8 9-5 9 5M4 9h16M6 10v8m6-8v8m6-8v8M3 21h18M4 18h16"/>', coast:'<path d="M3 9c3 0 3-3 6-3s3 3 6 3 3-3 6-3M3 15c3 0 3-3 6-3s3 3 6 3 3-3 6-3M3 21c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/>', nature:'<path d="M20 4C9 4 4 9 5 16c5 4 13 1 15-12ZM4 21 14 11"/>', view:'<path d="m3 18 6-10 4 6 3-4 5 8zM17 5h.01"/>', city:'<path d="M3 21h18M5 21V7h7v14m0-10h7v10M8 10h1m-1 4h1m6 0h1m-1 3h1"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.1 9.5l6.1-.9z"/>', phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', bed:'<path d="M3 18V6m0 8h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5M7 11h.01"/>', trophy:'<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3"/>',
 up:'<path d="M12 20V4m-6 6 6-6 6 6"/>', down:'<path d="M12 4v16m-6-6 6 6 6-6"/>', flag:'<path d="M5 21V4m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
};
export const icon = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.pin}</svg>`;
export const symbol = (name, gold = false) => `<span class="symbol${gold ? ' gold' : ''}">${icon(name)}</span>`;
export const target = text => `data-action="${esc(text)}"`;
export const btn = (text, action, {glyph, cls = 'btn', disabled = false} = {}) => `<button type="button" class="${cls}" ${target(action)}${disabled ? ' disabled' : ''}>${glyph ? icon(glyph) : ''}${esc(text)}</button>`;
export const ib = (name, label, action, disabled = false) => `<button type="button" class="icon-btn" title="${esc(label)}" aria-label="${esc(label)}" ${target(action)}${disabled ? ' disabled' : ''}>${icon(name)}</button>`;
export const go = (page,text, cls = 'text-btn', glyph = 'arrow') => `<a class="${cls}" href="#${esc(page)}">${esc(text)}${glyph ? icon(glyph) : ''}</a>`;
const localFormat = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'});
export function today(now = new Date()) {
  const parts = Object.fromEntries(localFormat.formatToParts(now).map(p=>[p.type,p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export const dateMs = iso => Date.parse(`${iso}T00:00:00Z`);
export const isDate = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && Number.isFinite(dateMs(iso)) && new Date(dateMs(iso)).toISOString().slice(0,10) === iso;
export const formatDate = (iso, options = {month:'short',day:'numeric'}) => isDate(iso) ? new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'}).format(dateMs(iso)) : 'To be confirmed';
export const clock = (now, timeZone) => new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
export const formatTime = time => time ? new Date(`2027-01-01T${time}:00Z`).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'}) : 'Time to be confirmed';
export const isTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export const daysBetween = (start,end) => Math.round((dateMs(end)-dateMs(start))/864e5);
export const tripLength = (trip=state.trip) => daysBetween(trip.start,trip.end)+1;
export const departureTarget = (s=state) => s.trip.countdownDate ? {date:s.trip.countdownDate,time:s.trip.countdownTime} : s.flights[0];
export const outboundTimestamp = flight => isDate(flight.date) && isTime(flight.time) ? Date.parse(`${flight.date}T${flight.time}:00+04:00`) : null;
export const returnTimestamp = flight => isDate(flight?.date) && isTime(flight?.time) ? Date.parse(`${flight.date}T${flight.time}:00+05:30`) : null;
export function tripStatus(now,s=state) {
  const day=today(now), targetTime=outboundTimestamp(departureTarget(s)), length=tripLength(s.trip);
  if(day>s.trip.end) return {mode:'complete',day:length,remaining:0,percent:100};
  if(targetTime!==null&&now.getTime()<targetTime) return {mode:'countdown',targetTime,day:0,remaining:length,percent:0};
  if(day>=s.trip.start){
    const number=daysBetween(s.trip.start,day)+1;
    return {mode:'vacation',day:number,remaining:length-number+1,percent:Math.round(number/length*100)};
  }
  return {mode:targetTime===null?'pending':'between',targetTime,day:0,remaining:length,percent:0};
}
// The default itinerary uses stable IDs for flight-linked activities. Synchronize only edited fields.
export function updateFlight(index,values,s=state){
 const old=s.flights[index];if(!old) return;
 const next={...old,...values};s.flights[index]=next;
 const plan=s.itinerary.find(p=>p.id===(index===0?'plan0':'plan30'));
 if(plan){
  if(next.date!==old.date||next.time!==old.time){plan.date=next.date;plan.time=next.time;
   if(index===0&&/^Departure to Sri Lanka(?: — (?:\d{1,2}(?::\d{2})? [AP]M))?$/.test(plan.title)) plan.title=next.time?`Departure to Sri Lanka — ${formatTime(next.time).replace(':00','')}`:'Departure to Sri Lanka';
  }
 }
 if(index===0){const arrival=s.itinerary.find(p=>p.id==='plan1');if(arrival&&next.arrival&&(next.arrival!==old.arrival||next.arrivalTime!==old.arrivalTime)){arrival.date=next.arrival;arrival.time=next.arrivalTime||'';}}
}
export function updateFlightFromPlan(plan,s=state){
 if(plan.id==='plan0'||plan.id==='plan30'){const i=plan.id==='plan0'?0:1;updateFlight(i,{date:plan.date,time:plan.time},s);}
 if(plan.id==='plan1') updateFlight(0,{arrival:plan.date,arrivalTime:plan.time},s);
}
export const sorted = items => [...items].sort((a,b)=>a.date.localeCompare(b.date) || a.time?.localeCompare(b.time || '') || 0);
export const range = (from,to) => !to || from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;
export const status = text => `<span class="status${['Cancelled','Skipped'].includes(text) ? ' warn' : ''}">${esc(text)}</span>`;
export const progress = (value,label) => `<progress class="progress" max="100" value="${Math.max(0,Math.min(100,value))}" aria-label="${esc(label)}"></progress>`;
export const empty = text => `<p class="empty">${esc(text)}</p>`;
export const heading = (label, title, copy, action = '') => `<header class="page-heading"><div><p class="eyebrow">${esc(label)}</p><h1>${esc(title)}</h1><p>${esc(copy)}</p></div>${action}</header>`;
export const sectionHead = (title, link = '') => `<div class="section-head"><h2>${esc(title)}</h2>${link}</div>`;
export const gmap = (destination, origin = '', waypoints = []) => `https://www.google.com/maps/dir/?${new URLSearchParams({api:'1',destination,travelmode:'driving',...(origin ? {origin} : {}),...(waypoints.length ? {waypoints:waypoints.join('|')} : {})})}`;
export const external = (url,text,cls='text-btn') => `<a href="${esc(url)}" class="${cls}" target="_blank" rel="noopener noreferrer">${esc(text)}${icon('arrow')}</a>`;
export const field = (name,label,type='text',options={}) => ({name,label,type,...options});
export function renderField(f, value = '') {
  const isNum = f.type === 'number';
  const attrs = `name="${esc(f.name)}"${f.id ? ` id="${esc(f.id)}"` : ''}${f.required ? ' required' : ''}${f.list ? ` list="${esc(f.list)}"` : ''}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}`;
  const control = f.type === 'select' ? `<select ${attrs}>${f.options.map(o=>{const [v,l] = Array.isArray(o)?o:[o,o]; return `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`;}).join('')}</select>` : f.type === 'textarea' ? `<textarea ${attrs} maxlength="${f.length || 1000}">${esc(value)}</textarea>` : `<input type="${f.type}" ${attrs} value="${esc(value)}"${f.type === 'text' ? ` maxlength="${f.length || 140}"` : ''}${isNum ? ` step="${f.step || 'any'}" inputmode="decimal"` : ''}${f.min !== undefined ? ` min="${f.min}"` : ''}${f.max !== undefined ? ` max="${f.max}"` : ''}>`;
  return `<label class="field${f.wide || f.type === 'textarea' ? ' wide' : ''}"><span>${esc(f.label)}</span>${control}</label>`;
}
const numeric = v => typeof v === 'number' || typeof v === 'string' && v.trim() !== '';
export const hasCoords = o => !!o && numeric(o.lat) && numeric(o.lng) && Number.isFinite(Number(o.lat)) && Number.isFinite(Number(o.lng)) && Math.abs(Number(o.lat)) <= 90 && Math.abs(Number(o.lng)) <= 180;
export const coords = o => [Number(o.lat),Number(o.lng)];
const moneyFormat = new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const finiteOrZero = n => Number.isFinite(n) ? n : 0;
export const money = (amount,currency) => `${currency==='LKR'?'Rs.':currency} ${moneyFormat.format(Math.abs(finiteOrZero(amount))<0.005?0:finiteOrZero(amount))}`;
export const toLkr = (amount,currency,rate) => finiteOrZero(currency==='AED' ? amount*rate : amount);
export const aedEquivalent = (lkr,rate) => `≈ ${money(rate>0?lkr/rate:0,'AED')}`;
export function budgetSummary(s, now=new Date()) {
  const day=today(now), dayStart=day<s.trip.start?s.trip.start:day;
  let spent=0, todaySpent=0;
  for(const e of s.expenses){const amount=toLkr(e.amount,e.currency,s.rate);spent+=amount;if(e.date===day) todaySpent+=amount;}
  const limit=s.budget?toLkr(s.budget.amount,s.budget.currency,s.rate):0, left=limit-spent;
  const remaining=Math.max(0,daysBetween(dayStart,s.trip.end)+1);
  return {spent,limit,left,percent:limit>0?Math.round(spent/limit*100):0,daily:s.budget&&remaining?Math.max(0,left)/remaining:null,remaining,todaySpent};
}
export function allowanceCard(sums,compact=false){
 const pair=n=>`<strong>${money(n,'LKR')}</strong><br><small class="muted">${aedEquivalent(n,state.rate)}</small>`;
 const daily=sums.daily!==null?pair(sums.daily):state.budget?'Vacation is over.':'Set a vacation budget first.';
 return `<section class="card pad stack"><div class="row wrap"><h2 class="grow section-label">Daily spending allowance</h2>${compact?go('budget','Budget'):''}</div><p>${daily}</p><p class="muted small">${sums.remaining} vacation ${sums.remaining===1?'day':'days'} remaining</p>${compact?'':`<p>Today’s recorded expenses: ${pair(sums.todaySpent)}</p>`}${state.budget&&sums.left<0?`<p class="notice">Over budget by ${money(-sums.left,'LKR')} · ${aedEquivalent(-sums.left,state.rate)}</p>`:''}${sums.daily!==null&&sums.todaySpent>sums.daily?'<p class="notice">Today’s spending exceeds the recommended allowance.</p>':''}</section>`;
}
export const listProgress = list => { const done = list.filter(x=>x.done).length; return {done, total:list.length, percent:list.length ? Math.round(done/list.length*100) : 0}; };
const upgradedLists=['vehicle','birthday','almsgiving'];
const defaultItems=(key,values)=>values.map((name,i)=>({id:`${key}${upgradedLists.includes(key)?'-v2-':''}${i}`,name,done:false}));
export const SCHEMA=2;
const defaults = () => structuredClone({schema:SCHEMA,trip:TRIP,phases:PHASES,itinerary:ITINERARY,sights:ATTRACTIONS,destinations:DESTINATIONS,islandRoutes:ROUTES.map(r=>({...r,id:`route${r.id}`})),routes:{},budget:null,expenses:[],rate:90,lists:Object.fromEntries(Object.entries(LISTS).map(([key,values])=>[key,defaultItems(key,values)])),docs:DOCS,flights:FLIGHTS,fuel:FUEL,shopping:[],luggage:[],bagWeights:[{},{}],events:DEFAULT_EVENTS,reminders:[],theme:'light',weather:null,accounts:[],transfers:[],stays:[],diary:[],photos:PHOTOS,odo:{start:null,current:null,logs:[]},pins:DEFAULT_PINS});
const V3_KEYS=['accounts','transfers','stays','diary','photos','odo','pins'];
let storageMessage = '';
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (obj,keys) => object(obj) && keys.every(k=>typeof obj[k] === 'string');
const id = v => typeof v === 'string' && /^[\w-]{1,100}$/.test(v);
const optId = v => v === undefined || id(v);
const items = (v,test) => Array.isArray(v) && v.every(x=>x && id(x.id) && test(x)) && new Set(v.map(x=>x.id)).size===v.length;
const itemList = v => items(v,x=>strings(x,['name']) && typeof x.done === 'boolean');
const finite = (v,min=0,max=1e9) => Number.isFinite(v) && v>=min && v<=max;
const currency = x => !!x && ['AED','LKR'].includes(x.currency) && Number.isFinite(x.amount) && x.amount>=0;
const phase = v => Number.isInteger(v) && v>=0 && v<PHASES.length;
const time = v => v==='' || isTime(v);
const optionalNumber=(v,min,max)=>v===null||finite(v,min,max);
const weatherDay=x=>object(x)&&isDate(x.date)&&[x.min,x.max,x.wind,x.code,x.rain].every(n=>n===null||Number.isFinite(n));
const valid = {
 schema:v=>v===SCHEMA,
 theme:v=>['light','dark','system'].includes(v),
 weather:v=>v===null||object(v)&&hasCoords(v)&&finite(v.updated,0,8.64e15)&&object(v.current)&&isDate(v.current.date)&&[v.current.temp,v.current.wind,v.current.code].every(Number.isFinite)&&Array.isArray(v.days)&&v.days.length>0&&v.days.length<=16&&v.days.every(weatherDay),
 bagWeights:v=>Array.isArray(v)&&v.length===2&&v.every(b=>object(b)&&Object.entries(b).every(([k,n])=>['checkedAllowance','checkedActual','cabinAllowance','cabinActual'].includes(k)&&optionalNumber(n,0,500))),
 trip:v=>strings(v,Object.keys(TRIP)) && v.traveler.trim() && v.title.trim() && v.homeBase.trim() && isDate(v.start) && isDate(v.end) && v.start<=v.end && ((v.countdownDate==='' && v.countdownTime==='') || (isDate(v.countdownDate)&&isTime(v.countdownTime))),
 phases:v=>Array.isArray(v)&&v.length===PHASES.length&&v.every(x=>typeof x==='string'&&x.trim()),
 itinerary:v=>items(v,x=>strings(x,['title','date','time','destination','status','notes'])&&isDate(x.date)&&time(x.time)&&phase(x.phase)),
 sights:v=>items(v,x=>strings(x,['name','from','to','status','priority','notes','safety'])&&isDate(x.from)&&(x.to===''||isDate(x.to)&&x.to>=x.from)&&Number.isInteger(x.region)&&x.region>=0&&x.region<8&&Number.isInteger(x.category)&&x.category>=0&&x.category<5),
 destinations:v=>items(v,x=>strings(x,['name'])&&x.name.trim()&&hasCoords(x)&&typeof x.visited==='boolean')&&new Set(v.map(x=>x.name.trim().toLowerCase())).size===v.length,
 islandRoutes:v=>items(v,x=>strings(x,['name','color'])&&/^#[\da-f]{6}$/i.test(x.color)&&phase(x.phase)&&Array.isArray(x.stops)&&x.stops.length>=2&&x.stops.every(id)),
 routes:v=>object(v)&&Object.entries(v).every(([date,r])=>isDate(date)&&strings(r,['start','end'])&&items(r.stops,x=>strings(x,['name','type','place'])&&(x.query===undefined||typeof x.query==='string'))),
 budget:v=>v===null||currency(v),expenses:v=>items(v,x=>currency(x)&&strings(x,['description','date','category','notes'])&&isDate(x.date)&&(x.shoppingId===undefined||id(x.shoppingId))&&optId(x.accountId)&&optId(x.stayId)&&(x.accountAmount===undefined||finite(x.accountAmount,0,1e12))&&(x.accountCurrency===undefined||['AED','LKR'].includes(x.accountCurrency))&&(x.accountRate===undefined||finite(x.accountRate,0.0001,100000)))&&new Set(v.filter(x=>x.shoppingId).map(x=>x.shoppingId)).size===v.filter(x=>x.shoppingId).length,rate:v=>finite(v,0.0001,100000),
 accounts:v=>items(v,x=>strings(x,['name','notes'])&&x.name.trim()&&ACCOUNT_KINDS.includes(x.kind)&&['LKR','AED'].includes(x.currency)&&finite(x.opening,0,1e12)&&finite(x.added,0,1e12)),
 transfers:v=>items(v,x=>isDate(x.date)&&id(x.from)&&id(x.to)&&x.from!==x.to&&finite(x.amount,0.01,1e12)&&finite(x.received,0.01,1e12)&&typeof x.notes==='string'),
 stays:v=>items(v,x=>strings(x,['name','destination','address','checkIn','checkOut','phone','booking','notes'])&&x.name.trim()&&(x.checkIn===''||isDate(x.checkIn))&&(x.checkOut===''||isDate(x.checkOut))&&['LKR','AED'].includes(x.currency)&&STAY_STATUSES.includes(x.status)&&finite(x.price,0,1e12)&&finite(x.paid,0,1e12)),
 diary:v=>items(v,x=>strings(x,['title','destination','memory','notes'])&&isDate(x.date)&&typeof x.fav==='boolean'),
 photos:v=>items(v,x=>strings(x,['name','date','destination','notes'])&&(x.date===''||isDate(x.date))&&PHOTO_TYPES.includes(x.type)&&typeof x.done==='boolean'),
 odo:v=>object(v)&&optionalNumber(v.start,0,1e8)&&optionalNumber(v.current,0,1e8)&&items(v.logs,x=>strings(x,['startPlace','endPlace','notes'])&&isDate(x.date)&&finite(x.from,0,1e8)&&finite(x.to,0,1e8)&&x.to>=x.from),
 pins:v=>Array.isArray(v)&&v.length<=12&&new Set(v).size===v.length&&v.every(k=>SHORTCUTS.some(s=>s[0]===k)),
 docs:v=>items(v,x=>strings(x,['title','date','time','office','notes'])&&isDate(x.date)&&time(x.time)&&typeof x.done==='boolean'&&itemList(x.requirements)),
 flights:v=>Array.isArray(v)&&v.length===2&&v.every(x=>strings(x,Object.keys(FLIGHTS[0]))&&isDate(x.date)&&time(x.time)&&time(x.arrivalTime)&&(x.arrival===''||isDate(x.arrival))),
 fuel:v=>object(v)&&optionalNumber(v.distance,0,100000)&&optionalNumber(v.efficiency,0.01,1000)&&optionalNumber(v.price,0,1e6),
 shopping:v=>items(v,x=>strings(x,['name','kind','recipient','notes'])&&SHOP_CATEGORIES.includes(x.kind)&&finite(x.quantity,1,10000)&&Number.isInteger(x.quantity)&&typeof x.done==='boolean'&&typeof x.packed==='boolean'&&['LKR','AED'].includes(x.currency)&&optionalNumber(x.estimate,0,1e9)&&optionalNumber(x.actual,0,1e9)),
 luggage:v=>items(v,x=>strings(x,['name','type'])&&BAG_TYPES.includes(x.type)&&[0,1].includes(x.flight)&&optionalNumber(x.allowance,0,500)&&optionalNumber(x.actual,0,500)),
 events:v=>items(v,x=>EVENT_TYPES.includes(x.kind)&&(x.flight===1|| (x.planId!==undefined?id(x.planId):strings(x,['title','date','time','notes'])&&isDate(x.date)&&time(x.time)))),
 reminders:v=>items(v,x=>strings(x,['title','date','time','notes'])&&isDate(x.date)&&time(x.time)&&typeof x.done==='boolean'&&REMINDER_CATEGORIES.includes(x.category)&&REMINDER_PRIORITIES.includes(x.priority)),
};
function upgrade(raw){
 const next={schema:SCHEMA,theme:'light',weather:null,bagWeights:[{},{}],...raw};
 if(object(raw.lists)){
  next.lists={...raw.lists};
  for(const key of upgradedLists) if(itemList(raw.lists[key])){
   next.lists[key]=[...raw.lists[key],...defaultItems(key,LISTS[key]).filter(x=>!raw.lists[key].some(old=>old.id===x.id||old.name.trim().toLowerCase()===x.name.toLowerCase()))];
  }
 }
 if(raw.fuel?.distance===0&&raw.fuel?.efficiency===12&&raw.fuel?.price===0) next.fuel={...FUEL};
 if(Array.isArray(raw.shopping)) next.shopping=raw.shopping.map(x=>object(x)?{packed:false,estimate:null,actual:null,currency:'LKR',...x,kind:x.kind==='Gift'?SHOP_CATEGORIES[0]:x.kind==='Shopping'?SHOP_CATEGORIES[2]:x.kind}:x);
 if(Array.isArray(raw.reminders)) next.reminders=raw.reminders.map(x=>object(x)?{category:REMINDER_CATEGORIES[0],priority:'Normal',...x}:x);
 if(Array.isArray(raw.events)) next.events=[...raw.events,...DEFAULT_EVENTS.filter(e=>['photo-shoot','temple-function','return-flight'].includes(e.id)&&!raw.events.some(old=>old&&(old.id===e.id||(e.planId&&old.planId===e.planId))))];
 return next;
}
function readState(raw,strict=false) {
 if(!object(raw)) throw new Error('This file does not contain HOMEBOUND trip data.');
 const initial=defaults();
 const report=()=>{if(strict) throw new Error('This backup contains invalid or incomplete trip data. No changes were made.'); storageMessage='Some saved data could not be read. Only the affected sections were reset.';};
 for(const key of Object.keys(initial)) {
  if(key==='lists') {
   if(Object.hasOwn(raw,key)&&!object(raw.lists)){report();continue;}
   for(const name of Object.keys(initial.lists)) {
    if(itemList(raw.lists?.[name])) initial.lists[name]=raw.lists[name];
    else if(strict||Object.hasOwn(raw.lists||{},name)) report();
   }
  } else if(valid[key](raw[key])) initial[key]=raw[key];
  else if(V3_KEYS.includes(key)&&!Object.hasOwn(raw,key)) continue;
  else if(strict||Object.hasOwn(raw,key)) report();
 }
 if(!Object.hasOwn(raw,'islandRoutes')&&Array.isArray(raw.sequences)) {
  initial.islandRoutes.forEach((route,i)=>{const stops=raw.sequences[i];if(Array.isArray(stops)&&stops.length>=2&&stops.every(x=>initial.destinations.some(d=>d.id===x))) route.stops=stops;});
 }
 if(initial.islandRoutes.some(r=>r.stops.some(stop=>!initial.destinations.some(d=>d.id===stop)))) {
  if(strict) report();
  initial.islandRoutes=initial.islandRoutes.map(r=>({...r,stops:r.stops.filter(stop=>initial.destinations.some(d=>d.id===stop))})).filter(r=>r.stops.length>=2);
 }
 return initial;
}
const RECOVERY=`${KEY}.recovery`;
let recoveryRaw=null, savePaused=false, recoveryKept=false;
const recoveryKeys=()=>{try{return Object.keys(localStorage).filter(k=>k===RECOVERY||k.startsWith(`${RECOVERY}.`)).sort();}catch{return [];}};
export const hasRecovery=()=>recoveryRaw!==null||recoveryKeys().length>0;
// Never overwrite an existing recovery record: a different unreadable value gets its own timestamped key.
function keepOriginal(raw){
 try{
  if(recoveryKeys().some(k=>localStorage.getItem(k)===raw)) return true;
  localStorage.setItem(localStorage.getItem(RECOVERY)===null?RECOVERY:`${RECOVERY}.${Date.now()}`,raw);
  return true;
 }catch{return false;}
}
function holdSavedData(raw){
 if(raw===null) return;
 recoveryRaw=raw;savePaused=true;recoveryKept=keepOriginal(raw);
}
export const state = (()=>{
 let raw=null;
 try {raw=localStorage.getItem(KEY);if(raw===null) return defaults();const data=JSON.parse(raw);const next=readState(object(data)&&!Object.hasOwn(data,'schema')?upgrade(data):data);if(storageMessage) holdSavedData(raw);return next;}
 catch {storageMessage='Saved data could not be read. This session started with the original trip plans.';holdSavedData(raw);return defaults();}
})();
export function downloadRecovery(){
 const records=recoveryKeys().map(key=>({key,raw:localStorage.getItem(key)}));
 if(recoveryRaw!==null&&!records.some(r=>r.raw===recoveryRaw)) records.push({key:'unsaved-copy',raw:recoveryRaw});
 if(!records.length) return false;
 downloadFile(`homebound-recovery-${today()}.json`,JSON.stringify({format:'homebound-recovery',exportedAt:new Date().toISOString(),note:'Each record holds the exact text that was saved in this browser before it could not be read. It is not a restorable backup file.',records},null,2),'application/json');
 return true;
}
export const backupJSON = () => JSON.stringify({format:'homebound',version:SCHEMA,exportedAt:new Date().toISOString(),data:state},null,2);
export function parseBackup(text) {
 let file;
 try {file=JSON.parse(text);} catch {throw new Error('Choose a valid JSON backup.');}
 if(file?.format!=='homebound'||![1,SCHEMA].includes(file.version)||!object(file.data)) throw new Error('Choose a compatible HOMEBOUND JSON backup.');
 if(file.version===SCHEMA&&(typeof file.exportedAt!=='string'||!Number.isFinite(Date.parse(file.exportedAt)))) throw new Error('This backup is missing a valid export date.');
 return {data:readState(file.version===1?upgrade(file.data):file.data,true),version:file.version,exportedAt:file.version===SCHEMA?file.exportedAt:null};
}
export function downloadFile(filename,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})), link=document.createElement('a');
 link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function restoreBackup(data) {
 try {localStorage.setItem(KEY,JSON.stringify(data));}
 catch {return false;}
 Object.assign(state,data);storageMessage='';savePaused=false;storageStatus();return true;
}
export function storageStatus() {
 const el = $('#storage'); if(!el) return;
 el.textContent = savePaused ? `${storageMessage} Your original saved data has not been changed${recoveryKept?' and a recovery copy is kept on this device':', but a recovery copy could not be stored'}. New changes are not being saved yet.` : storageMessage;
 if(savePaused) for(const [mode,label] of [['download','Download recovery data'],['replace','Replace saved data and continue']]){
  const button=document.createElement('button');button.type='button';button.className='chip-btn';button.dataset.recovery=mode;button.textContent=label;el.append(' ',button);
 }
 el.hidden = !storageMessage;
}
$('#storage')?.addEventListener('click',event=>{
 const mode=event.target.closest?.('[data-recovery]')?.dataset.recovery;
 if(mode==='download') downloadRecovery();
 if(mode==='replace'&&confirm('Replace the saved data on this device with the data currently shown? The unreadable original stays in the recovery copy, which you can download from Trip Settings. This cannot be undone from the app.')){
  savePaused=false;storageMessage='';
  if(save()) storageStatus();
 }
});
export function save() {
 if(savePaused) return false;
 try { localStorage.setItem(KEY,JSON.stringify(state)); return true; }
 catch { storageMessage = 'Changes are only in memory: this browser could not save them. Keep this page open.'; storageStatus(); return false; }
}
let toastTimer;
export function toast(message,{undo=false,ms=3000}={}) {
 const el = $('#toast'); el.textContent = message;
 if(undo){const b=document.createElement('button');b.type='button';b.className='toast-undo';b.dataset.action='undo-delete';b.textContent='Undo';el.append(' — ',b);}
 el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.hidden=true,undo?8000:ms);
}
