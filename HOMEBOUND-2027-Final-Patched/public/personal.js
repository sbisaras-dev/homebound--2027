import {BAG_TYPES,EVENT_TYPES,SHOP_CATEGORIES,REMINDER_CATEGORIES,REMINDER_PRIORITIES} from './data.js';
import {state,uid,today,daysBetween,sorted,formatDate,formatTime,range,esc,field,renderField,btn,ib,go,heading,empty,toast,tripLength,money,toLkr,aedEquivalent,progress,backupJSON,parseBackup,restoreBackup,downloadFile,SCHEMA,hasRecovery,downloadRecovery} from './ui.js';

const required={required:true}, wide={required:true,wide:true}, notes=field('notes','Notes','textarea');
const text=(name,label,opts=wide)=>field(name,label,'text',opts);
const date=(name='date',label='Date',opts=required)=>field(name,label,'date',opts);
const time=(name='time',label='Time (Sri Lanka)')=>field(name,label,'time');
const select=(name,label,options)=>field(name,label,'select',{options,required:true});
const number=(name,label,min,max,step=.01)=>field(name,label,'number',{required:true,min,max,step});
const detail=(label,value)=>`<div class="simple-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
export const specialEvents=()=>sorted(state.events.flatMap(event=>{
 if(event.flight===1) return [{...event,...state.flights[1],title:'Return flight',destination:state.flights[1].to}];
 if(!event.planId) return [event];
 const plan=state.itinerary.find(p=>p.id===event.planId&&p.status!=='Cancelled');
 return plan?[{...plan,id:event.id,kind:event.kind,planId:event.planId}]:[];
}));
const deviceDate=(now=new Date())=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
export function reminderStatus(r,now=new Date()){
 const local=deviceDate(now);
 return r.done?'Completed':r.date<local||r.date===local&&r.time&&new Date(`${r.date}T${r.time}`)<now?'Overdue':r.date===local?'Today':'Upcoming';
}
export const eventAction=e=>e.flight===1?'flight:1':e.planId?`plan:${e.planId}`:`event:${e.id}`;
const dateAndTime=e=>`${formatDate(e.date,{day:'numeric',month:'short',year:'numeric'})}${e.time?` · ${formatTime(e.time)}`:''}`;
export function eventCountdown(e){
 const days=daysBetween(today(),e.date);
 return days===0?'Today':days<0?'Completed date':`In ${days} ${days===1?'day':'days'}`;
}
const optional=(name,label,min,max)=>field(name,label,'number',{min,max,step:.01});
const amount=value=>value===''?null:Number(value);
const pair=lkr=>`${money(lkr,'LKR')} · ${aedEquivalent(lkr,state.rate)}`;

export function makePersonal({edit,render,changed},checkList){
 function editRecord(key,id,title,fields,defaults,transform=v=>v){
  const list=state[key], item=list.find(x=>x.id===id);
  edit(`${item?'Edit':'Add'} ${title}`,fields,item||defaults,v=>{
   const next={...transform(v,item),id:item?.id||uid()};
   if(item) list[list.indexOf(item)]=next;else list.push(next);
  },item?()=>{if(key==='shopping')for(const e of state.expenses)if(e.shoppingId===item.id)delete e.shoppingId;list.splice(list.indexOf(item),1);}:null,{deleteMessage:key==='shopping'?'Delete this shopping item? Any recorded expense stays in your budget.':undefined});
 }
 function listCard(title,add,rows){
  return `<section class="card clipped"><div class="list-head"><div class="row"><h2 class="grow">${esc(title)}</h2>${add}</div></div>${rows?`<ul class="simple-list">${rows}</ul>`:empty('No items yet.')}</section>`;
 }
 function row(title,copy,id,action,side=''){
  return `<li class="simple-row"><div class="grow"><b>${esc(title)}</b><p class="muted small">${esc(copy)}</p></div>${side}${ib('edit',`Edit ${title}`,`${action}:${id}`)}</li>`;
 }
 function settings(){
  const t=state.trip;
  return heading('Personalize HOMEBOUND','Trip Settings','Changes are saved on this device. Vacation dates do not move the itinerary.',btn('Edit trip settings','trip-settings',{glyph:'edit',cls:'btn primary'}))+
   `<div class="split"><section class="card clipped" aria-label="Trip profile">${detail('Traveler',t.traveler)}${detail('Vacation title',t.title)}${detail('Home base',t.homeBase)}${detail('Vacation dates',range(t.start,t.end))}${detail('Duration',`${tripLength()} days`)}</section>
   <section class="card pad stack"><h2>Flights & budget</h2><p class="muted">${t.countdownDate?`Custom countdown: ${esc(dateAndTime({date:t.countdownDate,time:t.countdownTime}))} UAE time`:'Countdown follows the outbound flight.'}</p><div class="actions">${btn('Edit countdown target','countdown',{glyph:'edit'})}${btn('Outbound flight','flight:0',{glyph:'edit'})}${btn('Return flight','flight:1',{glyph:'edit'})}</div><p>${state.budget?`${money(toLkr(state.budget.amount,state.budget.currency,state.rate),'LKR')}<br><small class="muted">${aedEquivalent(toLkr(state.budget.amount,state.budget.currency,state.rate),state.rate)}</small>`:'No vacation budget set'}</p><p class="muted small">Manual rate: 1 AED = ${esc(state.rate)} LKR</p><div class="actions">${btn('Vacation budget','budget',{glyph:'edit'})}${btn('Manual exchange rate','rate',{glyph:'edit'})}</div></section></div>
   <div class="split map-stack"><section class="card pad stack"><h2>Appearance</h2>${renderField(select('appearance','Color theme',[['light','Light'],['dark','Dark'],['system','System']]),state.theme)}</section><section class="card pad stack"><h2>Backup & Restore</h2><p class="muted small">JSON · Schema version ${SCHEMA} · Backups are dated when downloaded.</p><p>Backup files can contain private travel and financial information. Restoring replaces the data on this device.</p><div class="actions">${btn('Download backup','backup-download',{glyph:'doc'})}${btn('Restore backup','backup-open')}${hasRecovery()?btn('Download recovery data','recovery-download',{glyph:'doc'}):''}<input type="file" accept=".json,application/json" id="backup-file" aria-label="Choose a HOMEBOUND backup" hidden></div><p role="status" id="backup-status" hidden></p></section></div>`;
 }
 function fuel(){
  const {distance,efficiency,price}=state.fuel, liters=distance!==null&&efficiency!==null?distance/efficiency:null, cost=liters!==null&&price!==null?liters*price:null;
  return heading('Travel essentials','Fuel Calculator','Enter your own distance, fuel efficiency and price; these are estimates, not routed distances.')+
   `<section class="card pad stack"><div class="row wrap"><h2 class="grow">Fuel estimate</h2>${btn('Edit fuel settings','fuel',{glyph:'edit'})}</div><p class="muted">${distance??'—'} km · ${efficiency??'—'} km/L · ${price===null?'—':money(price,'LKR')}/L</p><p><strong>${liters===null?'Add distance and efficiency to estimate litres.':`${liters.toFixed(2)} L`}</strong></p>${cost===null?'<p class="muted">Add fuel price to estimate cost.</p>':`<p><strong>${money(cost,'LKR')}</strong><br><small class="muted">${aedEquivalent(cost,state.rate)}</small></p>`}</section>`;
 }
 function vehicle(){
  return heading('Travel essentials','Vehicle Checklist','Prepare the car for the island trip.',btn('Reset checklist','reset-vehicle'))+checkList(state.lists.vehicle,'vehicle','Vehicle preparation');
 }
 function shopping(){
  const total=key=>state.shopping.reduce((s,i)=>s+toLkr(i[key]??0,i.currency,state.rate),0);
  const purchased=state.shopping.filter(i=>i.done).length, packed=state.shopping.filter(i=>i.packed).length, count=state.shopping.length;
  return heading('Travel essentials','Shopping & Gifts','Track gifts, supplies and purchases without counting expenses twice.')+
   `<div class="split"><section class="card pad stack"><h2>Shopping progress</h2><p>${purchased} of ${count} purchased · ${packed} packed</p>${progress(count?purchased/count*100:0,'Items purchased')}</section><section class="card pad stack"><h2>Shopping totals</h2><p>Estimated: <strong>${pair(total('estimate'))}</strong></p><p>Actual: <strong>${pair(total('actual'))}</strong></p></section></div>`+
   `<div class="map-stack">${listCard('Items',btn('Add item','shopping:new',{glyph:'plus'}),state.shopping.map(i=>{
    const linked=state.expenses.find(e=>e.shoppingId===i.id);
    return `<li class="simple-row"><div class="grow stack"><div class="row"><div class="grow"><b>${esc(i.name)}</b><p class="muted small">${esc(i.kind)} · Qty ${i.quantity}${i.recipient?` · ${esc(i.recipient)}`:''}</p></div>${ib('edit',`Edit ${i.name}`,`shopping:${i.id}`)}</div><p class="small">Estimated: ${i.estimate===null?'—':pair(toLkr(i.estimate,i.currency,state.rate))} · Actual: ${i.actual===null?'—':pair(toLkr(i.actual,i.currency,state.rate))}</p>${i.notes?`<p class="notes">${esc(i.notes)}</p>`:''}<div class="actions"><label class="row"><input type="checkbox" data-shopping="done:${esc(i.id)}"${i.done?' checked':''} aria-label="Purchased: ${esc(i.name)}">Purchased</label><label class="row"><input type="checkbox" data-shopping="packed:${esc(i.id)}"${i.packed?' checked':''} aria-label="Packed: ${esc(i.name)}">Packed</label>${linked?go('budget','Expense added')+((linked.amount!==i.actual||linked.currency!==i.currency)?`<span class="small notice">Linked expense differs from actual cost.</span>${btn('Update linked expense',`shop-update-expense:${i.id}`,{disabled:!(i.actual>0)})}`:''):btn('Add to Expenses',`shop-expense:${i.id}`,{disabled:!(i.actual>0)})}</div></div></li>`;
   }).join(''))}</div>`;
 }
 function weightValues(which){
  const result={}, notes=state.flights[which].baggage;
  for(const [key,type,pattern] of [['checked','Checked','checked(?: baggage)?'],['cabin','Carry-on','(?:cabin(?: baggage)?|carry[- ]on)']]){
   const group=state.luggage.filter(b=>b.flight===which&&b.type===type);
   const matches=[...notes.matchAll(new RegExp(`(?:^|[;,.\\n])\\s*${pattern}(?: allowance)?\\s*:?\\s*(\\d+(?:\\.\\d+)?)\\s*kg(?=\\s*(?:$|[;,.\\n]))`,'gi'))];
   const confirmed=matches.length===1&&Number(matches[0][1])<=500?Number(matches[0][1]):null;
   const total=key=>group.length&&group.every(b=>b[key]!==null)?Math.round(group.reduce((s,b)=>s+b[key],0)*100)/100:null;
   result[`${key}Allowance`]=total('allowance')??confirmed;
   result[`${key}Actual`]=total('actual');
  }
  return {...result,...state.bagWeights[which]};
 }
 function travel(){
  return heading('Travel essentials','Luggage Weight Calculator','Compare checked and cabin weights separately. Enter unknown airline allowances when confirmed.')+
   `<div class="split">${[0,1].map(which=>{
    const bags=state.luggage.filter(b=>b.flight===which), values=weightValues(which);
    const totals=[['checked','Checked'],['cabin','Cabin']].map(([key,label])=>{
     const allowance=values[`${key}Allowance`], actual=values[`${key}Actual`], difference=allowance!==null&&actual!==null?Math.round((allowance-actual)*100)/100:null;
     const over=difference!==null&&difference<0;
     return `<div class="stack${over?' overweight':''}"><h3>${label} baggage</h3><p>${actual??'—'} kg packed · ${allowance??'—'} kg allowance</p>${difference===null?'<p class="muted small">Enter both weights to compare.</p>':`${progress(allowance?actual/allowance*100:over?100:0,`${label} allowance used`)}<p class="small">${Math.abs(difference)} kg ${over?'over allowance':'remaining'}</p>`}</div>`;
    }).join('');
    return `<div class="stack"><section class="card pad stack"><div class="row wrap"><h2 class="grow">${which?'Return':'Outbound'}</h2>${btn('Edit weights',`bag-weights:${which}`,{glyph:'edit'})}</div>${totals}</section>${listCard('Individual bags',btn('Add bag',`luggage:${which}-new`,{glyph:'plus'}),bags.map(b=>row(b.name,`${b.type} · ${b.actual??'—'} / ${b.allowance??'—'} kg`,b.id,'luggage')).join(''))}</div>`;
   }).join('')}</div>`;
 }
 function occasions(){
  return heading('Family milestones','Events & Reminders','Event dates follow Plans and Flights. Reminders appear here and on Home, not as notifications.')+
   `<div class="split"><div class="stack"><details class="card pad" id="events-details"><summary>Special Events & Preparation</summary><div class="stack map-stack"><div class="actions">${btn('Add event','event:new',{glyph:'plus'})}</div>${specialEvents().map(e=>`<article class="card event-card"><div class="grow"><p class="muted small">${esc(dateAndTime(e))}</p><h3>${esc(e.title)}</h3><p class="status">${eventCountdown(e)}</p>${e.notes?`<p class="notes">${esc(e.notes)}</p>`:''}</div>${ib('edit',`Edit ${e.title}`,eventAction(e))}</article>`).join('')}</div></details>${checkList(state.lists.birthday,'birthday','Birthday & photo shoot preparation')}${checkList(state.lists.almsgiving,'almsgiving','Almsgiving preparation')}</div>
   <div>${listCard('Reminders',btn('Add reminder','reminder:new',{glyph:'plus'}),sorted(state.reminders).map(r=>row(r.title,`${dateAndTime(r)} · ${reminderStatus(r)} · ${r.priority} priority · ${r.category}${r.notes?` · ${r.notes}`:''}`,r.id,'reminder',btn(r.done?'Reopen':'Mark done',`reminder-done:${r.id}`,{cls:'chip-btn',glyph:r.done?'check':undefined}))).join(''))}</div></div>`;
 }
 function onAction(action,id){
  switch(action){
   case 'trip-settings': edit('Edit trip settings',[text('traveler','Traveler name'),text('title','Vacation title'),text('homeBase','Home base'),date('start','Vacation start'),date('end','Vacation end')],state.trip,v=>{
    if(v.end<v.start) return 'Vacation end must be on or after the start.';
    Object.assign(state.trip,v);
   },null,{extra:'<p class="muted small">Existing activities, flights and routes stay on their saved dates.</p>'});break;
   case 'countdown': edit('Edit countdown target',[date('countdownDate','Custom departure date',{}),time('countdownTime','Custom departure time (UAE)')],state.trip,v=>{
    if(Boolean(v.countdownDate)!==Boolean(v.countdownTime)) return 'Enter both a date and a time, or leave both blank to follow the outbound flight.';
    Object.assign(state.trip,v);
   },null,{extra:'<p class="muted small">Leave both fields blank to follow the outbound flight automatically.</p>'});break;
   case 'backup-download':downloadFile(`homebound-2027-backup-${today()}.json`,backupJSON(),'application/json');backupStatus(`Backup downloaded · ${formatDate(today(),{day:'numeric',month:'long',year:'numeric'})} · Schema version ${SCHEMA}`);break;
   case 'recovery-download':if(!downloadRecovery())toast('No recovery data available.');break;
   case 'backup-open':document.querySelector('#backup-file').click();break;
   case 'fuel':edit('Edit fuel settings',[optional('distance','Distance (km)',0,100000),optional('efficiency','Efficiency (km per litre)',.01,1000),optional('price','Price (LKR per litre)',0,1000000)],state.fuel,v=>{state.fuel=Object.fromEntries(Object.entries(v).map(([k,value])=>[k,amount(value)]));});break;
   case 'bag-weights': {
    const which=Number(id);if(![0,1].includes(which)) break;
    edit(which?'Return luggage weights':'Outbound luggage weights',[
     optional('checkedAllowance','Checked allowance (kg)',0,500),optional('checkedActual','Actual checked weight (kg)',0,500),optional('cabinAllowance','Cabin allowance (kg)',0,500),optional('cabinActual','Actual cabin weight (kg)',0,500),
    ],weightValues(which),v=>{
     const previous=weightValues(which), next={...state.bagWeights[which]};
     for(const [k,value] of Object.entries(v)) if(amount(value)!==previous[k]){if(value==='') delete next[k];else next[k]=amount(value);}
     state.bagWeights[which]=next;
    },null,{extra:'<p class="muted small">Blank values use saved bag totals or an explicitly stated flight allowance when available.</p>'});break;
   }
   case 'shopping':editRecord('shopping',id,'shopping or gift item',[text('name','Item'),select('kind','Category',SHOP_CATEGORIES),number('quantity','Quantity',1,10000,1),text('recipient','Recipient (optional)',{}),optional('estimate','Estimated total cost',0,1e9),optional('actual','Actual total cost',0,1e9),select('currency','Currency',['LKR','AED']),notes],{kind:SHOP_CATEGORIES[2],quantity:1,currency:'LKR'},(v,item)=>({...v,quantity:Number(v.quantity),estimate:amount(v.estimate),actual:amount(v.actual),done:item?.done??false,packed:item?.packed??false}));break;
   case 'shop-expense': {
    const item=state.shopping.find(i=>i.id===id);
    if(!item||!(item.actual>0)||state.expenses.some(e=>e.shoppingId===id)) break;
    state.expenses.push({id:uid(),shoppingId:id,description:item.name,amount:item.actual,currency:item.currency,date:today(),category:'Shopping',notes:item.notes});
    changed('Shopping expense added',{keepFocus:true});break;
   }
   case 'luggage':editRecord('luggage',id,'bag',[text('name','Bag label'),select('flight','Flight',[[0,'Outbound'],[1,'Return']]),select('type','Luggage type',BAG_TYPES),optional('allowance','Allowance (kg)',0,500),optional('actual','Actual weight (kg)',0,500)],{flight:id==='1-new'?1:0,type:BAG_TYPES[0]},v=>({...v,flight:Number(v.flight),allowance:amount(v.allowance),actual:amount(v.actual)}));break;
   case 'event':editRecord('events',id,'special event',[text('title','Event name'),select('kind','Type',EVENT_TYPES),date(),time(),notes],{date:state.trip.start,kind:'Other'});break;
   case 'reminder':editRecord('reminders',id,'reminder',[text('title','Reminder'),date('date','Scheduled date'),time('time','Time (on this device)'),select('category','Category',REMINDER_CATEGORIES),select('priority','Priority',REMINDER_PRIORITIES),notes],{date:deviceDate(),priority:'Normal',category:REMINDER_CATEGORIES[0]},(v,item)=>({...v,done:item?.done??false}));break;
   default:return false;
  }
  return true;
 }
 function backupStatus(message){
  const status=document.querySelector('#backup-status');if(status){status.textContent=message;status.hidden=false;}else toast(message);
 }
 async function importFile(input){
  const [file]=input.files;input.value='';if(!file) return;
  try{
   if(file.size>10_000_000) throw new Error('Choose a backup smaller than 10 MB.');
   const backup=parseBackup(await file.text());
   const details=`${backup.exportedAt?new Date(backup.exportedAt).toLocaleString():'Date not recorded'} · Schema version ${backup.version}`;
   if(!confirm(`Restore this backup? This replaces all trip data on this device.\n\n${details}`)) return;
   if(!restoreBackup(backup.data)) throw new Error('This browser could not save the restored data. Nothing was replaced.');
   render();backupStatus(`Backup restored · ${details}`);
  }catch(error){backupStatus(error.message||'The backup could not be restored.');}
 }
 return {pages:{settings,travel,shopping,fuel,vehicle,occasions},onAction,importFile};
}
