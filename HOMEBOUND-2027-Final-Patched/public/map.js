import island from './island.js';
import {REGIONS} from './data.js';
import {state,esc,btn,external,gmap,hasCoords,coords,formatDate,sorted} from './ui.js';

const ISLAND_BOUNDS = [[5.91,79.63],[9.85,81.9]];
let map = null, activeLayers = null, tileLayer = null, fitPoints = [];
export function unmountMap() {
 if (map) map.remove();
 map = activeLayers = tileLayer = null; fitPoints = [];
}
export const destinationByName = name => state.destinations.find(d=>d.name.toLowerCase() === name?.trim().toLowerCase());
export const sightQuery = sight => `${sight.name}, ${REGIONS[sight.region][0]}, Sri Lanka`;
export const placeQuery = name => /sri lanka|\buae\b/i.test(name) ? name : `${name}, Sri Lanka`;
export const pinCoords = name => destinationByName(name) || state.sights.find(s=>s.name.toLowerCase() === name?.trim().toLowerCase() && hasCoords(s));
function followTiles() {
 if (!map || !tileLayer) return;
 if (navigator.onLine && !map.hasLayer(tileLayer)) tileLayer.addTo(map);
 if (!navigator.onLine && map.hasLayer(tileLayer)) tileLayer.remove();
}
addEventListener('online',followTiles);
addEventListener('offline',followTiles);
function base(el) {
 if (!el || !window.L) return null;
 const L = window.L;
 map = L.map(el,{scrollWheelZoom:false,zoomControl:true,minZoom:5,maxZoom:18,attributionControl:true});
 map.attributionControl.setPrefix(false);
 map.attributionControl.addAttribution('Outline: <a href="https://github.com/johan/world.geo.json" target="_blank" rel="noopener noreferrer">World GeoJSON</a>');
 map.attributionControl.addAttribution('Towns: <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> (CC BY)');
 map.createPane('schematic'); map.getPane('schematic').style.zIndex = 160;
 L.geoJSON(island,{pane:'schematic',interactive:false,style:{weight:1.5,color:'#98b4a3',fillColor:'#dbe6d7',fillOpacity:1}}).addTo(map);
 tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,keepBuffer:1,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'});
 followTiles();
 activeLayers = L.layerGroup().addTo(map);
 return L;
}
function makeMarker(L,place,label,kind,content,showLabel = false) {
 const size = kind.includes('sight') ? 17 : label ? 24 : 16;
 const position = coords(place);
 const marker = L.marker(position,{title:place.name,alt:place.name,icon:L.divIcon({className:`marker ${kind}`,html:label || ' ',iconSize:[size,size],iconAnchor:[size/2,size/2],popupAnchor:[0,-size/2]})});
 marker.bindPopup(content,{maxWidth:270});
 if (showLabel) marker.bindTooltip(esc(place.name),{permanent:true,direction:'right',offset:[6,0],className:'city-label'});
 marker.on('add',()=>marker.getElement()?.setAttribute('aria-label', /^\d+$/.test(label) ? `Stop ${label}: ${place.name}` : place.name));
 marker.addTo(activeLayers);
 return marker;
}
export function fitMap() {
 if (!map) return;
 if (fitPoints.length) map.fitBounds(fitPoints,{padding:[27,26],maxZoom:13,animate:false});
 else map.fitBounds(ISLAND_BOUNDS,{padding:[18,15],maxZoom:10,animate:false});
}
export function mountTripMap(el, {mini = false, phase = 'all', showRoutes = true, showSights = false, focus = ''} = {}) {
 const L = base(el); if (!L) return;
 const plans = sorted(state.itinerary.filter(p=>phase==='all' || p.phase===Number(phase)));
 const routes = state.islandRoutes.filter(r=>phase==='all' || r.phase===Number(phase));
 const routeIds = new Set(routes.flatMap(r=>r.stops));
 const visible = state.destinations.filter(d=>phase==='all' || routeIds.has(d.id) || plans.some(p=>p.destination.trim().toLowerCase()===d.name.toLowerCase()));
 if (showRoutes) for (const route of routes) {
  const points = route.stops.map(id=>state.destinations.find(d=>d.id===id)).filter(hasCoords).map(coords);
  if(points.length>1) L.polyline(points,{color:route.color,weight:mini?2:3,opacity:.78,dashArray:'5 7',lineCap:'round',interactive:false}).addTo(activeLayers);
 }
 let selected;
 for(const d of visible) {
  const matching = plans.filter(p=>p.destination.trim().toLowerCase()===d.name.toLowerCase());
  const info = matching.length ? `<ul>${matching.map(p=>`<li>${esc(formatDate(p.date))} · ${esc(p.title)}</li>`).join('')}</ul>` : '<p>No related activities in this view.</p>';
  const marker = makeMarker(L,d,'',d.visited?'visited':'',`<h3>${esc(d.name)}</h3><p>${d.visited ? 'Visited' : 'Planned'}</p>${info}${external(gmap(placeQuery(d.name)),'Google Maps directions')}${mini ? '' : `<br>${btn(d.visited?'Mark planned':'Mark visited',`visited:${d.id}`,{cls:'text-btn'})} ${btn('Edit destination',`coords:${d.id}`,{cls:'text-btn',glyph:'edit'})} ${btn('Weather',`weather-place:${d.id}`,{cls:'text-btn'})}`}`,mini && ['Kurunegala','Galle','Kandy','Arugam Bay'].includes(d.name));
  fitPoints.push(coords(d));
  if(d.id===focus) selected=marker;
 }
 if(showSights) for(const s of state.sights.filter(x=>hasCoords(x)&&(phase==='all'||REGIONS[x.region][3]===Number(phase)))) {
  makeMarker(L,s,'•',`sight${s.status==='Visited'?' visited':''}`,`<h3>${esc(s.name)}</h3><p>${esc(s.status)} · ${esc(formatDate(s.from))}</p>${external(gmap(sightQuery(s)),'Google Maps directions')}<br>${btn('Edit attraction',`sight:${s.id}`,{cls:'text-btn',glyph:'edit'})}`);
  fitPoints.push(coords(s));
 }
 if (mini && fitPoints.length && map.getSize().x >= 310) {
  fitMap();
  if(map.getZoom()===6) { const zoom = map.getBoundsZoom(L.latLngBounds(fitPoints),false,L.point(10,10)); if(zoom>6) map.setZoom(zoom); }
 } else fitMap();
 if(selected) { map.setView(selected.getLatLng(),11,{animate:false}); selected.openPopup(); }
}
export function routePoints(route) {
 const point = (place,type,id) => ({name:place,place,type,id,...(pinCoords(place) ? {lat:pinCoords(place).lat,lng:pinCoords(place).lng} : {})});
 return [...(route.start ? [point(route.start,'Start','start')] : []),...route.stops.map(s=>{
  const found=state.sights.find(x=>x.id===s.sight);
  if(found) return {...s,name:found.name,place:found.name,query:sightQuery(found),lat:found.lat,lng:found.lng};
  const geo=hasCoords(s)?s:pinCoords(s.place||s.name);
  return {...s,place:s.place||(s.type==='Attraction'?s.name:''),...(hasCoords(geo)?{lat:geo.lat,lng:geo.lng}:{})};
 }),...(route.end ? [point(route.end,'End','end')] : [])];
}
export function mountDailyMap(el, points) {
 const L = base(el); if(!L) return;
 fitPoints = points.filter(hasCoords).map(coords);
 if(fitPoints.length>1) L.polyline(fitPoints,{color:'#28765b',weight:3,dashArray:'5 7',interactive:false}).addTo(activeLayers);
 points.forEach((p,i)=>{ if(hasCoords(p)) makeMarker(L,p,String(i+1),'',`<h3>${esc(p.name)}</h3><p>${esc(p.type)}</p>${p.place ? external(gmap(p.query || placeQuery(p.place)),'Google Maps directions') : ''}`); });
 fitMap();
}
