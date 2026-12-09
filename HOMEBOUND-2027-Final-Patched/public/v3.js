import {EXPENSE_CATEGORIES,ACCOUNT_KINDS,STAY_STATUSES,PHOTO_TYPES,SHORTCUTS,DEFAULT_PINS,MAX_PINS} from './data.js';
import {esc,uid,state,today,sorted,formatDate,daysBetween,progress,empty,heading,sectionHead,field,renderField,icon,symbol,btn,ib,go,external,gmap,money,toLkr,aedEquivalent,budgetSummary,listProgress,status,toast} from './ui.js';

const CUR=['LKR','AED'], req={required:true}, wide={required:true,wide:true};
const text=(n,l,o)=>field(n,l,'text',o), sel=(n,l,options,o=req)=>field(n,l,'select',{...o,options});
const num=(n,l,o={})=>field(n,l,'number',{step:.01,min:0,...o}), date=(n='date',l='Date',o=req)=>field(n,l,'date',o), area=(n,l,length=1000)=>field(n,l,'textarea',{length});
const amt=v=>v===''||v===undefined?0:Number(v);
const put=(list,o)=>{const i=list.findIndex(x=>x.id===o.id);if(i<0) list.push(o);else list[i]=o;};
const conv=(n,from,to)=>from===to?n:from==='AED'?n*state.rate:n/state.rate;
const pair=lkr=>`<strong>${money(lkr,'LKR')}</strong><br><small class="muted">${aedEquivalent(lkr,state.rate)}</small>`;
const lkrOf=e=>toLkr(e.amount,e.currency,state.rate);
const km=n=>`${(Math.round(n*10)/10).toLocaleString('en-GB')} km`;
const acc=id=>state.accounts.find(a=>a.id===id);
const longDate=d=>formatDate(d,{weekday:'short',day:'numeric',month:'short',year:'numeric'});
export const accountOptions=blank=>[...(blank?[['',blank]]:[]),...state.accounts.map(a=>[a.id,`${a.name} (${a.currency})`])];
export const accountName=id=>acc(id)?.name||'';
const round2=n=>Math.round(n*100)/100;
// A stored deduction is the actual amount taken from the account, in the account's own currency.
export const storedDeduction=(e,a)=>e.accountCurrency===a.currency&&Number.isFinite(e.accountAmount)&&e.accountAmount>=0;
export function balance(a){
 let b=a.opening+a.added;
 for(const t of state.transfers){if(t.to===a.id) b+=t.received;if(t.from===a.id) b-=t.amount;}
 for(const e of state.expenses) if(e.accountId===a.id) b-=storedDeduction(e,a)?e.accountAmount:conv(e.amount,e.currency,a.currency);
 return round2(b);
}
export function applyDeduction(e,entered){
 const a=e.accountId?acc(e.accountId):null;
 if(!a){delete e.accountAmount;delete e.accountCurrency;delete e.accountRate;return e;}
 const same=e.currency===a.currency, given=entered!==undefined&&entered!==null&&entered!=='';
 const value=round2(given?Number(entered):same?e.amount:conv(e.amount,e.currency,a.currency));
 e.accountAmount=value;e.accountCurrency=a.currency;
 const lkr=e.currency==='LKR'?e.amount:value, aed=e.currency==='AED'?e.amount:value, rate=aed>0&&lkr>0?Math.round(lkr/aed*1e4)/1e4:state.rate;
 if(same) delete e.accountRate;else e.accountRate=rate>=1e-4&&rate<=1e5?rate:state.rate;
 return e;
}
const legacyDeductions=()=>state.expenses.filter(e=>{const a=e.accountId&&acc(e.accountId);return a&&!storedDeduction(e,a);});

const J=v=>JSON.stringify(v), isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v), hasId=x=>isObj(x)&&x.id!==undefined;
export const snapshot=()=>JSON.parse(J(state));
function merge(before,after,cur){
 if(J(cur)===J(after)) return before===undefined?undefined:structuredClone(before);
 if(Array.isArray(before)&&Array.isArray(after)&&Array.isArray(cur)){
  if(![before,after,cur].every(l=>l.every(hasId))) return structuredClone(before);
  const out=cur.map(c=>{const b=before.find(x=>x.id===c.id),a=after.find(x=>x.id===c.id);return b&&a?merge(b,a,c):c;});
  before.forEach((b,i)=>{if(!after.some(a=>a.id===b.id)&&!out.some(o=>o.id===b.id)) out.splice(Math.min(i,out.length),0,structuredClone(b));});
  return out;
 }
 if(isObj(before)&&isObj(after)&&isObj(cur)){
  const out={...cur};
  for(const k of new Set([...Object.keys(before),...Object.keys(after)])){const m=merge(before[k],after[k],cur[k]);if(m===undefined) delete out[k];else out[k]=m;}
  return out;
 }
 return cur;
}
export function undoDelete({before,after}){
 for(const key of Object.keys(before)) if(J(before[key])!==J(after[key])) state[key]=merge(before[key],after[key],state[key]);
}

const inRange=(e,r)=>(!r.from||e.date>=r.from)&&(!r.to||e.date<=r.to);
const nights=s=>s.checkIn&&s.checkOut&&s.checkOut>=s.checkIn?daysBetween(s.checkIn,s.checkOut):null;
const stayPaid=s=>s.paid+state.expenses.filter(e=>e.stayId===s.id).reduce((n,e)=>n+conv(e.amount,e.currency,s.currency),0);
const dateChip=d=>`<time class="date-chip" datetime="${esc(d)}"><small>${esc(formatDate(d,{month:'short'}).toUpperCase())}</small><b>${esc(d.slice(8))}</b></time>`;
const places=()=>`<datalist id="v3-places">${state.destinations.map(d=>`<option value="${esc(d.name)}"></option>`).join('')}</datalist>`;

export function computeAwards(){
 const dest=ids=>{const ds=ids.map(i=>state.destinations.find(d=>d.id===i));const done=ds.filter(d=>d?.visited).length;return {ok:done===ids.length,note:`${done} of ${ids.length} visited`};};
 const planDone=p=>p?.status==='Completed';
 const logged=state.odo.logs.reduce((s,l)=>s+l.to-l.from,0), photos=state.photos.filter(p=>p.done).length, outbound=listProgress(state.lists.outbound);
 const sums=budgetSummary(state), over=today()>state.trip.end, budgetOk=!!state.budget&&over&&state.expenses.length>0&&sums.spent<=sums.limit;
 const finalPlan=state.itinerary.find(p=>p.id==='plan30')||sorted(state.itinerary).at(-1);
 const south=dest(['dest1','dest2','dest3']), sacred=dest(['dest4','dest10']), mountain=dest(['dest6','dest7','dest8']), coast=dest(['dest1','dest11']), island=dest(Array.from({length:11},(_,i)=>`dest${i+1}`));
 return [
  {title:'Home Sweet Home',glyph:'home',copy:'Arrival activity marked completed',ok:planDone(state.itinerary.find(p=>p.id==='plan1')),note:'Mark “Arrival and rest at home” as completed.'},
  {title:'Southern Explorer',glyph:'route',copy:'Galle, Hakmana and Morawaka visited',...south},
  {title:'Sacred Journey',glyph:'heritage',copy:'Anuradhapura and Kataragama visited',...sacred},
  {title:'Mountain Explorer',glyph:'view',copy:'Kandy, Nuwara Eliya and Ella visited',...mountain},
  {title:'Coastal Explorer',glyph:'coast',copy:'Galle and Arugam Bay visited',...coast},
  {title:'Island Explorer',glyph:'compass',copy:'All main destinations visited (every destination except your home base)',...island},
  {title:'Road Warrior',glyph:'route',copy:'At least 1,000 recorded kilometres',ok:logged>=1000,note:`${km(logged)} of 1,000 km recorded`},
  {title:'Memory Maker',glyph:'star',copy:'At least 10 diary entries',ok:state.diary.length>=10,note:`${state.diary.length} of 10 entries`},
  {title:'Photographer',glyph:'view',copy:'At least 10 photography tasks completed',ok:photos>=10,note:`${photos} of 10 completed`},
  {title:'Packing Pro',glyph:'bag',copy:'Outbound packing checklist completed',ok:outbound.total>0&&outbound.done===outbound.total,note:`${outbound.done} of ${outbound.total} packed`},
  {title:'Budget Master',glyph:'wallet',copy:'Vacation completed within your entered budget',ok:budgetOk,note:!state.budget?'Set a vacation budget and log expenses.':!over?`${sums.percent}% of budget used so far; checked after the vacation ends.`:state.expenses.length?`${sums.percent}% of budget used`:'No expenses recorded.'},
  {title:'30 Days of Memories',glyph:'trophy',copy:'Final return activity marked completed',ok:planDone(finalPlan),note:'Mark the return journey as completed.'},
 ];
}

export function makeV3({edit,changed,render,navigate}) {
 let chart={cat:'all',from:'',to:''}, hist={from:'',to:''}, dq={q:'',from:'',to:'',fav:false}, pf={type:'all',done:'all'}, openDays=new Set(), customizing=false, pendingScroll='';

 function transfersList(){
  if(!state.transfers.length) return '';
  const rows=[...state.transfers].sort((a,b)=>b.date.localeCompare(a.date));
  return `<h3>Transfers</h3><p class="muted small">Internal transfers are never counted as vacation expenses.</p><ul class="simple-list">${rows.map(t=>{
   const f=acc(t.from),to=acc(t.to);
   return `<li class="simple-row"><div class="grow"><b>${esc(f?.name||'Account')} → ${esc(to?.name||'Account')}</b><p class="muted small">${esc(formatDate(t.date,{day:'numeric',month:'short',year:'numeric'}))}${t.notes?` · ${esc(t.notes)}`:''}</p></div><span>${money(t.amount,f?.currency||'LKR')}${f&&to&&f.currency!==to.currency?`<br><small class="muted">received ${money(t.received,to.currency)}</small>`:''}</span>${ib('edit','Edit transfer',`transfer:${t.id}`)}</li>`;
  }).join('')}</ul>`;
 }
 function legacyNotice(){
  const n=legacyDeductions().length;
  return n?`<div class="notice stack"><p>${n} linked ${n===1?'expense was':'expenses were'} saved before exact account deductions were recorded. ${n===1?'Its':'Their'} balance impact is still estimated at the current planning rate (1 AED = ${esc(state.rate)} LKR), so it can change if you change the rate.</p><p class="small">Edit the expense to enter the amount actually deducted, or lock ${n===1?'it':'them'} at today’s rate.</p><div class="actions">${btn('Lock at current rate','wallet-lock',{cls:'chip-btn'})}</div></div>`:'';
 }
 function wallet(){
  const bal=state.accounts.map(a=>{const b=balance(a);return {a,b,lkr:toLkr(b,a.currency,state.rate)};});
  const sum=f=>bal.filter(f).reduce((s,x)=>s+x.lkr,0);
  const cards=[['Total available',sum(()=>true)],['Cash',sum(x=>x.a.kind===ACCOUNT_KINDS[0])],['Bank',sum(x=>x.a.kind===ACCOUNT_KINDS[1]||x.a.kind===ACCOUNT_KINDS[2])]];
  return `<section class="card pad stack map-stack" id="wallet" aria-label="Travel Wallet"><div class="row wrap"><h2 class="grow section-label">Travel Wallet</h2>${btn('Add account','account:new',{glyph:'plus'})}${btn('Transfer','transfer:new',{glyph:'route'})}</div><p class="muted small">Money you have available, kept separate from your planned vacation budget. Balances are tracked here only; nothing connects to a bank.</p>${legacyNotice()}${state.accounts.length?`<div class="budget-grid">${cards.map(([t,n])=>`<div class="card pad stack"><span class="muted">${t}</span><strong class="big-amount">${money(n,'LKR')}</strong><small class="muted">${aedEquivalent(n,state.rate)}</small></div>`).join('')}</div><ul class="simple-list">${bal.map(({a,b,lkr})=>`<li class="simple-row"><div class="grow"><b>${esc(a.name)}</b><p class="muted small">${esc(a.kind)} · ${a.currency}${a.notes?` · ${esc(a.notes)}`:''}</p></div><div${b<0?' class="overweight"':''}><strong>${money(b,a.currency)}</strong><br><small class="muted">${a.currency==='LKR'?aedEquivalent(lkr,state.rate):`≈ ${money(lkr,'LKR')}`}</small></div>${ib('edit',`Edit ${a.name}`,`account:${a.id}`)}</li>`).join('')}</ul>`:empty('No accounts yet. Add cash or a bank account to start.')}${transfersList()}</section>`;
 }
 function charts(){
  const list=state.expenses.filter(e=>inRange(e,chart)&&(chart.cat==='all'||e.category===chart.cat));
  const total=list.reduce((s,e)=>s+lkrOf(e),0), by={};
  for(const e of list) by[e.category]=(by[e.category]||0)+lkrOf(e);
  const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]), sums=budgetSummary(state);
  const body=!state.expenses.length?empty('No expenses yet. Add an expense to see where your money goes.'):!rows.length?empty('No expenses match these filters.'):`<p>Total: <strong>${money(total,'LKR')}</strong> <small class="muted">${aedEquivalent(total,state.rate)}</small></p><p class="small">Highest category: <strong>${esc(rows[0][0])}</strong> · ${Math.round(rows[0][1]/total*100)}%</p><ul class="simple-list">${rows.map(([cat,n])=>{const pct=Math.round(n/total*100);return `<li class="simple-row"><div class="grow stack"><div class="row"><b class="grow">${esc(cat)}</b><span>${pct}%</span></div>${progress(pct,`${cat} share of spending`)}<small class="muted">${money(n,'LKR')} · ${aedEquivalent(n,state.rate)}</small></div></li>`;}).join('')}</ul>`;
  return `<section class="card pad stack map-stack" aria-label="Spending by category"><h2 class="section-label">Spending by category</h2><div class="toolbar">${renderField(sel('chart-cat','Category',[['all','All categories'],...EXPENSE_CATEGORIES],{}),chart.cat)}${renderField(date('chart-from','From',{}),chart.from)}${renderField(date('chart-to','To',{}),chart.to)}</div>${body}<p class="small">${state.budget?`Budget usage: ${sums.percent}% (${money(sums.spent,'LKR')} of ${money(sums.limit,'LKR')})`:'No vacation budget set.'}</p>${state.budget?progress(sums.percent,'Budget usage'):''}</section>`;
 }
 function history(){
  const days=new Map();
  for(const e of state.expenses.filter(x=>inRange(x,hist))){const d=days.get(e.date)||{date:e.date,lkr:0,items:[]};d.lkr+=lkrOf(e);d.items.push(e);days.set(e.date,d);}
  const rows=[...days.values()].sort((a,b)=>b.date.localeCompare(a.date)), top=rows.reduce((m,d)=>!m||d.lkr>m.lkr?d:m,null);
  const todayTotal=state.expenses.filter(e=>e.date===today()).reduce((s,e)=>s+lkrOf(e),0);
  return `<section class="card clipped map-stack" aria-label="Daily expense history"><div class="list-head"><h2 class="section-label">Daily history</h2></div><div class="pad stack"><div class="toolbar">${renderField(date('hist-from','From',{}),hist.from)}${renderField(date('hist-to','To',{}),hist.to)}</div><p class="small">Today (Sri Lanka): <strong>${money(todayTotal,'LKR')}</strong> <span class="muted">${aedEquivalent(todayTotal,state.rate)}</span></p>${top?`<p class="small">Highest-spending day: <strong>${esc(formatDate(top.date,{day:'numeric',month:'short',year:'numeric'}))}</strong> · ${money(top.lkr,'LKR')}</p>`:''}</div>${rows.length?`<ul class="simple-list">${rows.map(d=>{
   const open=openDays.has(d.date);
   return `<li class="stack"><div class="simple-row"><div class="grow"><b>${esc(longDate(d.date))}</b><p class="muted small">${d.items.length} ${d.items.length===1?'transaction':'transactions'}</p></div><div>${pair(d.lkr)}</div><button type="button" class="chip-btn" data-action="hist-toggle:${esc(d.date)}" aria-expanded="${open}">${open?'Hide':'Show'}</button></div>${open?`<ul class="simple-list">${d.items.map(e=>`<li class="simple-row"><span class="grow"><b>${esc(e.description)}</b><span class="muted small"> ${esc(e.category)} · ${esc(accountName(e.accountId)||'No account linked')}</span></span><span>${pair(lkrOf(e))}</span>${ib('edit',`Edit ${e.description}`,`expense:${e.id}`)}</li>`).join('')}</ul>`:''}</li>`;
  }).join('')}</ul>`:empty(state.expenses.length?'No expenses in this date range.':'No expenses yet.')}</section>`;
 }
 const budgetSections=()=>wallet()+charts()+history();

 function accountEdit(id){
  const a=acc(id), used=a&&(state.expenses.some(e=>e.accountId===id)||state.transfers.some(t=>t.from===id||t.to===id));
  edit(a?'Edit account':'Add account',[text('name','Account name',wide),sel('kind','Account type',ACCOUNT_KINDS),sel('currency','Currency',CUR),num('opening','Opening balance',req),num('added','Additional funds added',req),area('notes','Notes',300)],a||{kind:ACCOUNT_KINDS[0],currency:'LKR',opening:0,added:0},v=>{
   if(a&&used&&v.currency!==a.currency) return 'This account has linked expenses or transfers recorded in '+a.currency+', so its currency can’t be changed. Add a new account in the other currency instead.';
   put(state.accounts,{id:a?.id||uid(),name:v.name,kind:v.kind,currency:v.currency,opening:amt(v.opening),added:amt(v.added),notes:v.notes});
  },a&&!used?()=>{state.accounts=state.accounts.filter(x=>x.id!==id);}:null,{extra:a?`<p class="small">Current calculated balance: <strong>${money(balance(a),a.currency)}</strong></p>${used?'<p class="muted small">This account has linked expenses or transfers, so it can’t be deleted. Unlink them first.</p>':''}`:''});
 }
 function transferEdit(id){
  const t=state.transfers.find(x=>x.id===id);
  if(!t&&state.accounts.length<2){toast('Add at least two accounts to record a transfer.');return;}
  const opts=accountOptions();
  edit(t?'Edit transfer':'Transfer money',[date(),sel('from','From account',opts),sel('to','To account',opts),num('amount','Amount sent (from-account currency)',{required:true,min:.01}),num('received','Actual amount received (optional)',{min:.01}),area('notes','Notes',300)],t||{date:today(),from:state.accounts[0]?.id,to:state.accounts[1]?.id},v=>{
   const from=acc(v.from),to=acc(v.to),amount=Number(v.amount);
   if(!from||!to||from===to) return 'Choose two different accounts.';
   if(!(amount>0)) return 'Enter an amount greater than zero.';
   const untouched=!!t&&v.received===String(t.received), moved=!!t&&(amount!==t.amount||from.id!==t.from||to.id!==t.to);
   const received=round2(v.received===''||untouched&&moved?conv(amount,from.currency,to.currency):Number(v.received));
   if(!(received>0)) return 'The received amount must be greater than zero.';
   put(state.transfers,{id:t?.id||uid(),date:v.date,from:from.id,to:to.id,amount,received,notes:v.notes});
  },t?()=>{state.transfers=state.transfers.filter(x=>x.id!==id);}:null,{extra:'<p class="muted small">Transfers move money between accounts and are never counted as vacation expenses. For a cash withdrawal, send from a bank account to Cash in hand. For different currencies, enter the amount you actually received.</p>'});
 }

 function stays(){
  const day=today(), live=state.stays.filter(s=>!['Cancelled','Wishlist','Completed'].includes(s.status));
  const ins=live.filter(s=>s.checkIn>=day).sort((a,b)=>a.checkIn.localeCompare(b.checkIn)).slice(0,3), outs=live.filter(s=>s.checkOut>=day).sort((a,b)=>a.checkOut.localeCompare(b.checkOut)).slice(0,3);
  const list=[...state.stays].sort((a,b)=>(a.checkIn||'9').localeCompare(b.checkIn||'9'));
  return heading('Where you’ll rest','Accommodation','Record bookings and payments. Unpaid costs never count as expenses.',btn('Add accommodation','stay:new',{glyph:'plus',cls:'btn primary'}))+
   `<section class="card pad stack"><h2 class="section-label">Coming up</h2>${ins.length||outs.length?`${ins.map(s=>`<p class="small">Check-in · <b>${esc(s.name)}</b> · ${esc(formatDate(s.checkIn,{day:'numeric',month:'short'}))}</p>`).join('')}${outs.map(s=>`<p class="small">Check-out · <b>${esc(s.name)}</b> · ${esc(formatDate(s.checkOut,{day:'numeric',month:'short'}))}</p>`).join('')}`:'<p class="muted small">No upcoming check-ins or check-outs.</p>'}</section>`+
   `<div class="stack map-stack">${list.length?list.map(s=>{
    const n=nights(s), paid=stayPaid(s), left=Math.max(0,s.price-paid), q=s.address||`${s.name} ${s.destination}`.trim(), url=/^https?:\/\//i.test(q)?q:gmap(q), tel=s.phone.replace(/[^\d+]/g,'');
    return `<article class="card pad stack"><div class="row"><div class="grow"><h3>${esc(s.name)}</h3>${s.destination?`<p class="place">${icon('pin')} ${esc(s.destination)}</p>`:''}</div>${status(s.status)}${ib('edit',`Edit ${s.name}`,`stay:${s.id}`)}</div>
    <p class="small">${s.checkIn?esc(longDate(s.checkIn)):'Check-in to be confirmed'} → ${s.checkOut?esc(longDate(s.checkOut)):'Check-out to be confirmed'}${n!==null?` · ${n} ${n===1?'night':'nights'}`:''}</p>
    <p class="small">${s.price>0?`Price ${money(s.price,s.currency)} · Paid ${money(paid,s.currency)} · <strong>Remaining ${money(left,s.currency)}</strong>`:`Price not entered${paid>0?` · Paid ${money(paid,s.currency)}`:''}`}</p>${s.booking?`<p class="small muted">Booking ref: ${esc(s.booking)}</p>`:''}${s.address&&!/^https?:\/\//i.test(s.address)?`<p class="small muted">${esc(s.address)}</p>`:''}${s.notes?`<p class="notes">${esc(s.notes)}</p>`:''}
    <div class="actions">${external(url,'Navigate')}${tel?`<a class="text-btn" href="tel:${esc(tel)}">${icon('phone')} Call ${esc(s.phone)}</a>`:''}${btn('Add payment to expenses',`stay-pay:${s.id}`,{glyph:'wallet'})}</div></article>`;
   }).join(''):empty('No accommodation yet. Add your first booking.')}</div>`;
 }
 function stayEdit(id){
  const s=state.stays.find(x=>x.id===id), n=s&&nights(s);
  edit(s?'Edit accommodation':'Add accommodation',[text('name','Hotel or accommodation',wide),text('destination','Destination',{list:'v3-places'}),text('address','Address or Google Maps link',{wide:true,length:300}),date('checkIn','Check-in date',{}),date('checkOut','Check-out date',{}),field('phone','Contact number','tel',{}),text('booking','Booking reference',{}),num('price','Total price'),sel('currency','Currency',CUR),num('paid','Paid outside expense log'),sel('status','Booking status',STAY_STATUSES),area('notes','Notes',600)],s||{currency:'LKR',status:'Planned',price:'',paid:''},v=>{
   if(v.checkIn&&v.checkOut&&v.checkOut<v.checkIn) return 'Check-out must be on or after check-in.';
   if(s&&v.currency!==s.currency&&state.expenses.some(e=>e.stayId===s.id)) return `Payments are already recorded in ${s.currency}, so the booking currency can’t be changed.`;
   put(state.stays,{id:s?.id||uid(),name:v.name,destination:v.destination,address:v.address,checkIn:v.checkIn,checkOut:v.checkOut,phone:v.phone,booking:v.booking,currency:v.currency,price:amt(v.price),paid:amt(v.paid),status:v.status,notes:v.notes});
  },s?()=>{for(const e of state.expenses) if(e.stayId===id) delete e.stayId;state.stays=state.stays.filter(x=>x.id!==id);}:null,{deleteMessage:'Delete this booking? Payments already added to Expenses stay there as regular expenses.',extra:`${places()}<p class="muted small">${n!==null?`${n} ${n===1?'night':'nights'}. `:'Nights are calculated from the dates. '}Payments added from the booking card are linked expenses; use “Paid outside expense log” only for money you don’t want in Expenses.</p>`});
 }
 function stayPay(id){
  const s=state.stays.find(x=>x.id===id);if(!s) return;
  edit(`Add payment · ${s.name}`,[num('amount',`Amount (${s.currency})`,{required:true,min:.01}),date(),sel('accountId','Payment account (optional)',accountOptions('Not linked to an account'),{}),num('accountAmount','Actual amount deducted from the account (optional)',{min:.01}),area('notes','Notes',300)],{amount:Math.max(0,s.price-stayPaid(s))||'',date:today(),accountId:'',accountAmount:''},v=>{
   const amount=Number(v.amount);if(!(amount>0)) return 'Enter an amount greater than zero.';
   if(v.accountAmount!==''&&!(Number(v.accountAmount)>0)) return 'The deducted amount must be greater than zero.';
   const expense={id:uid(),stayId:s.id,description:`Accommodation: ${s.name}`,amount,currency:s.currency,date:v.date,category:'Accommodation',notes:v.notes,...(v.accountId?{accountId:v.accountId}:{})};
   state.expenses.push(applyDeduction(expense,v.accountAmount));
  },null,{label:'Add to expenses',extra:'<p class="muted small">Creates one expense linked to this booking, so the payment is counted once. If the account uses a different currency, leave the deducted amount blank to convert at the planning rate, or enter what was actually taken.</p>'});
 }

 function diaryRows(){
  const q=dq.q.trim().toLowerCase();
  const list=state.diary.filter(e=>(!q||`${e.title} ${e.destination} ${e.memory} ${e.notes}`.toLowerCase().includes(q))&&(!dq.from||e.date>=dq.from)&&(!dq.to||e.date<=dq.to)&&(!dq.fav||e.fav)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
  if(!list.length) return state.diary.length?empty('No memories match your filters.'):empty('Your diary is empty. Write today’s memory to begin.');
  return `<div class="timeline">${list.map(e=>`<article class="card plan-card"><div class="grow"><p class="plan-date">${esc(longDate(e.date))}</p><h3>${esc(e.title)}</h3>${e.destination?`<p class="place">${icon('pin')} ${esc(e.destination)}</p>`:''}${e.memory?`<p class="notes">${esc(e.memory)}</p>`:''}${e.notes?`<p class="muted small">Private note: ${esc(e.notes)}</p>`:''}<div class="actions"><button type="button" class="chip-btn" data-action="diary-fav:${esc(e.id)}" aria-pressed="${e.fav}">${icon('star')} Favorite</button></div></div>${ib('edit',`Edit ${e.title}`,`diary:${e.id}`)}</article>`).join('')}</div>`;
 }
 function diary(){
  return heading('Vacation diary','Little Moments, Lifetime Memories.','Text memories saved on this device. They work offline.',`<div class="actions">${btn('Write Today’s Memory','diary-today',{glyph:'edit',cls:'btn primary'})}${btn('Add entry','diary:new',{glyph:'plus'})}</div>`)+
   `<div class="toolbar">${renderField(text('diary-q','Search',{placeholder:'Search memories'}),dq.q)}${renderField(date('diary-from','From',{}),dq.from)}${renderField(date('diary-to','To',{}),dq.to)}<label class="row"><input type="checkbox" name="diary-fav"${dq.fav?' checked':''}> Favorites only</label></div><div id="diary-results">${diaryRows()}</div>`;
 }
 function diaryEdit(id,day){
  const e=state.diary.find(x=>x.id===id);
  edit(e?'Edit memory':'Add memory',[date(),text('title','Title',wide),text('destination','Destination',{list:'v3-places',wide:true}),area('memory','Written memory',4000),area('notes','Personal notes',2000),sel('fav','Favorite',[['no','Not a favorite'],['yes','Favorite']])],{date:day||today(),...e,fav:e?.fav?'yes':'no'},v=>{
   put(state.diary,{id:e?.id||uid(),date:v.date,title:v.title,destination:v.destination,memory:v.memory,notes:v.notes,fav:v.fav==='yes'});
  },e?()=>{state.diary=state.diary.filter(x=>x.id!==id);}:null,{extra:places()});
 }

 function photos(){
  const prog=listProgress(state.photos);
  const rows=state.photos.filter(p=>(pf.type==='all'||p.type===pf.type)&&(pf.done==='all'||(pf.done==='done')===p.done)).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  return heading('Capture the trip','Photography Bucket List','Optional ideas only. They don’t change your itinerary.',btn('Add idea','photo:new',{glyph:'plus',cls:'btn primary'}))+
   `<div class="card pad progress-line"><p><strong>${prog.done} of ${prog.total} completed</strong><span>${prog.percent}%</span></p>${progress(prog.percent,'Photography tasks completed')}</div><p class="notice map-stack">Stay safe: never stand on railway tracks or roads, and keep well back from cliffs and waterfall edges for any photo or video.</p><div class="toolbar">${renderField(sel('photo-type','Type',[['all','All types'],...PHOTO_TYPES],{}),pf.type)}${renderField(sel('photo-done','Status',[['all','All'],['open','To do'],['done','Completed']],{}),pf.done)}</div>
   <section class="card clipped">${rows.length?`<ul class="simple-list">${rows.map(p=>`<li class="simple-row"><div class="grow stack"><label class="check-label"><input type="checkbox" data-check="photos:${esc(p.id)}"${p.done?' checked':''}><span>${esc(p.name)}</span></label><p class="muted small">${p.date?`${esc(formatDate(p.date,{day:'numeric',month:'short'}))} · `:''}${esc(p.destination||'Anywhere')} · ${esc(p.type)}</p>${p.notes?`<p class="notes">${esc(p.notes)}</p>`:''}</div>${ib('edit',`Edit ${p.name}`,`photo:${p.id}`)}</li>`).join('')}</ul>`:empty('No ideas match these filters.')}</section>`;
 }
 function photoEdit(id){
  const p=state.photos.find(x=>x.id===id);
  edit(p?'Edit idea':'Add idea',[text('name','Title',wide),date('date','Suggested date',{}),text('destination','Destination',{list:'v3-places'}),sel('type','Type',PHOTO_TYPES),sel('done','Status',[['no','To do'],['yes','Completed']]),area('notes','Inspiration notes (add 9:16 reel ideas here)',800)],{type:'Photo',...p,done:p?.done?'yes':'no'},v=>{
   put(state.photos,{id:p?.id||uid(),name:v.name,date:v.date,destination:v.destination,type:v.type,notes:v.notes,done:v.done==='yes'});
  },p?()=>{state.photos=state.photos.filter(x=>x.id!==id);}:null,{extra:places()});
 }

 function odometer(){
  const o=state.odo, logs=[...o.logs].sort((a,b)=>b.date.localeCompare(a.date)||b.to-a.to), total=o.logs.reduce((s,l)=>s+l.to-l.from,0), days=new Set(o.logs.map(l=>l.date)).size;
  const todayKm=o.logs.filter(l=>l.date===today()).reduce((s,l)=>s+l.to-l.from,0), diff=o.start!==null&&o.current!==null?o.current-o.start:null;
  const line=(a,b)=>`<div class="simple-row"><span>${a}</span><strong>${b}</strong></div>`;
  return `<section class="card pad stack map-stack" id="distance"><div class="row wrap"><h2 class="grow section-label">Distance Tracker</h2>${btn('Odometer readings','odo-set',{glyph:'edit'})}${btn('Add daily distance','odo:new',{glyph:'plus'})}</div>${line('Vacation odometer',`${o.start===null?'—':km(o.start)} → ${o.current===null?'—':km(o.current)}`)}${line('Odometer difference',diff===null?'—':km(diff))}${line('Total recorded (daily logs)',km(total))}${line('Today',km(todayKm))}${line('Average per logged day',days?km(total/days):'—')}${diff!==null&&days&&Math.abs(diff-total)>0.05?`<p class="notice">The odometer difference (${km(diff)}) and the daily logs (${km(total)}) don’t match. They are kept separate.</p>`:''}<div class="actions">${btn('Use distance in Fuel Calculator','odo-fuel',{glyph:'route',disabled:total<=0})}</div>${logs.length?`<ul class="simple-list">${logs.map(l=>`<li class="simple-row"><div class="grow"><b>${esc(formatDate(l.date,{day:'numeric',month:'short',year:'numeric'}))} · ${km(l.to-l.from)}</b><p class="muted small">${esc(l.startPlace||'Start')} → ${esc(l.endPlace||'End')} · ${l.from.toLocaleString('en-GB')}–${l.to.toLocaleString('en-GB')}${l.notes?` · ${esc(l.notes)}`:''}</p></div>${ib('edit','Edit daily distance',`odo:${l.id}`)}</li>`).join('')}</ul>`:empty('No daily distances logged yet.')}<p class="muted small">Manual entries only. No GPS or route lookups.</p></section>`;
 }
 function odoLogEdit(id){
  const l=state.odo.logs.find(x=>x.id===id), last=[...state.odo.logs].sort((a,b)=>b.date.localeCompare(a.date)||b.to-a.to)[0];
  edit(l?'Edit daily distance':'Add daily distance',[date('date','Travel date'),num('from','Starting odometer for the day (km)',{required:true,step:.1}),num('to','Ending odometer for the day (km)',{required:true,step:.1}),text('startPlace','Starting destination',{list:'v3-places'}),text('endPlace','Ending destination',{list:'v3-places'}),area('notes','Travel notes (optional)',300)],l||{date:today(),from:last?.to??state.odo.current??''},v=>{
   const from=Number(v.from),to=Number(v.to);
   if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<0) return 'Enter valid odometer readings.';
   if(to<from) return 'The ending odometer can’t be lower than the starting odometer.';
   if(to-from>5000) return 'A single day can’t exceed 5,000 km. Check the readings.';
   put(state.odo.logs,{id:l?.id||uid(),date:v.date,from,to,startPlace:v.startPlace,endPlace:v.endPlace,notes:v.notes});
  },l?()=>{state.odo.logs=state.odo.logs.filter(x=>x.id!==id);}:null,{extra:places()});
 }

 function awards(){
  const list=computeAwards(), n=list.filter(a=>a.ok).length;
  return heading('Your journey','Travel Achievements','Badges unlock only from what you actually record in the app.')+`<div class="card pad progress-line"><p><strong>${n} of ${list.length} unlocked</strong></p>${progress(n/list.length*100,'Achievements unlocked')}</div><div class="bucket-grid map-stack">${list.map(a=>`<article class="card pad stack"><div class="row">${symbol(a.glyph,a.ok)}<div class="grow"><h3>${esc(a.title)}</h3><p class="muted small">${esc(a.copy)}</p></div>${status(a.ok?'Unlocked':'Locked')}</div><p class="small">${esc(a.note||(a.ok?'Completed':''))}</p></article>`).join('')}</div>`;
 }
 function home(){
  const pinned=state.pins.map(k=>SHORTCUTS.find(s=>s[0]===k)).filter(Boolean), list=computeAwards(), n=list.filter(a=>a.ok).length;
  const tile=([,label,glyph,act])=>act.startsWith('#')?`<a class="chip-btn quick-tile" href="${act}">${icon(glyph)}${esc(label)}</a>`:`<button type="button" class="chip-btn quick-tile" data-action="${esc(act)}">${icon(glyph)}${esc(label)}</button>`;
  const manage=`<div class="card pad stack"><ul class="simple-list">${SHORTCUTS.map(([k,label])=>{const i=state.pins.indexOf(k);return `<li class="simple-row"><span class="grow">${esc(label)}</span>${i>=0?`${ib('up',`Move ${label} up`,`pin-move:${k}:up`,i===0)}${ib('down',`Move ${label} down`,`pin-move:${k}:down`,i===state.pins.length-1)}`:''}${btn(i>=0?'Unpin':'Pin',`pin:${k}`,{cls:'chip-btn'})}</li>`;}).join('')}</ul><div class="actions">${btn('Reset to defaults','pins-reset')}</div></div>`;
  return `<section class="map-stack" aria-label="Quick access">${sectionHead('Quick access',btn(customizing?'Done':'Customize','pins-customize',{cls:'text-btn',glyph:'edit'}))}${pinned.length?`<div class="quick-grid">${pinned.map(tile).join('')}</div>`:empty('No shortcuts pinned. Choose Customize to add some.')}${customizing?manage:''}</section>
  <a class="card bucket-banner menu-item map-stack" href="#awards">${symbol('trophy',true)}<div class="grow"><h3>Travel achievements</h3><p class="muted small">${n} of ${list.length} unlocked</p>${progress(n/list.length*100,'Achievements unlocked')}</div>${icon('chevron')}</a>`;
 }

 function onAction(action,id,detail){
  switch(action){
   case 'account':accountEdit(id);break;
   case 'transfer':transferEdit(id);break;
   case 'hist-toggle':if(openDays.has(id)) openDays.delete(id);else openDays.add(id);render({keepFocus:true});break;
   case 'wallet-lock':{
    const list=legacyDeductions();
    if(list.length&&confirm(`Lock ${list.length} account deduction${list.length===1?'':'s'} at today’s planning rate (1 AED = ${state.rate} LKR)? Wallet balances will stay stable if you change the rate later.`)){list.forEach(e=>applyDeduction(e));changed('Account deductions locked',{keepFocus:true});}
    break;
   }
   case 'wallet-open':pendingScroll='wallet';navigate('budget');break;
   case 'stay':stayEdit(id);break;
   case 'stay-pay':stayPay(id);break;
   case 'diary':diaryEdit(id);break;
   case 'diary-today':{const e=state.diary.find(x=>x.date===today());if(e) diaryEdit(e.id);else diaryEdit('new');break;}
   case 'diary-fav':{const e=state.diary.find(x=>x.id===id);if(e){e.fav=!e.fav;changed('',{keepFocus:true});}break;}
   case 'photo':photoEdit(id);break;
   case 'odo':odoLogEdit(id);break;
   case 'odo-set':edit('Vacation odometer',[num('start','Starting vacation odometer (km)',{step:.1}),num('current','Current odometer (km)',{step:.1})],{start:state.odo.start??'',current:state.odo.current??''},v=>{
    const start=v.start===''?null:Number(v.start),current=v.current===''?null:Number(v.current);
    if(start!==null&&current!==null&&current<start) return 'The current odometer can’t be lower than the starting odometer.';
    state.odo.start=start;state.odo.current=current;
   });break;
   case 'odo-fuel':{const total=state.odo.logs.reduce((s,l)=>s+l.to-l.from,0);if(total>0){state.fuel.distance=Math.round(total*10)/10;changed(`Fuel Calculator distance set to ${km(total)}`,{keepFocus:true});}break;}
   case 'pins-customize':customizing=!customizing;render({keepFocus:true});break;
   case 'pin':{
    if(!SHORTCUTS.some(s=>s[0]===id)) break;
    const i=state.pins.indexOf(id);
    if(i>=0) state.pins.splice(i,1);
    else if(state.pins.length>=MAX_PINS){toast(`You can pin up to ${MAX_PINS} shortcuts.`);break;}
    else state.pins.push(id);
    changed('',{keepFocus:true});break;
   }
   case 'pin-move':{const i=state.pins.indexOf(id),j=i+(detail==='up'?-1:1);if(i>=0&&j>=0&&j<state.pins.length){[state.pins[i],state.pins[j]]=[state.pins[j],state.pins[i]];changed('',{keepFocus:true});}break;}
   case 'pins-reset':state.pins=[...DEFAULT_PINS];changed('Shortcuts reset',{keepFocus:true});break;
   default:return false;
  }
  return true;
 }
 function onChange(el){
  const name=el.name||'';
  if(name.startsWith('chart-')){chart[name.slice(6)]=el.value;render({keepFocus:true});return true;}
  if(name==='hist-from'||name==='hist-to'){hist[name.slice(5)]=el.value;render({keepFocus:true});return true;}
  if(name.startsWith('diary-')&&name!=='diary-q'){dq[name.slice(6)]=name==='diary-fav'?el.checked:el.value;document.querySelector('#diary-results').innerHTML=diaryRows();return true;}
  if(name==='photo-type'||name==='photo-done'){pf[name.slice(6)]=el.value;render({keepFocus:true});return true;}
  return false;
 }
 function onInput(el){
  if(el.name==='diary-q'){dq.q=el.value;document.querySelector('#diary-results').innerHTML=diaryRows();return true;}
  return false;
 }
 function mount(){
  if(pendingScroll){const id=pendingScroll;pendingScroll='';requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));}
 }
 return {pages:{stays,diary,photos,awards},budgetSections,odometer,home,onAction,onChange,onInput,mount};
}
