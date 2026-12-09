export const START = '2027-01-15', END = '2027-02-13', DEPART = '2027-01-14';
export const TRIP = {traveler:'Bisara',title:'Sri Lanka 2027',homeBase:'Kurunegala',start:START,end:END,countdownDate:'',countdownTime:''};
export const FUEL = {distance:null,efficiency:null,price:null};
export const BAG_TYPES = ['Checked','Carry-on','Personal item','Other'];
export const SHOP_CATEGORIES = ['Gifts for family','Birthday shopping','Personal shopping','Road trip supplies','Items to bring back to UAE','Food and spices'];
export const REMINDER_CATEGORIES = ['Flight preparation','Packing','Birthday preparation','Almsgiving','Documents and VFS','Vehicle preparation','Return journey'];
export const REMINDER_PRIORITIES = ['Low','Normal','High'];
export const EVENT_TYPES = ['Birthday','Almsgiving','Other'];
export const DEFAULT_EVENTS = [
 {id:'photo-shoot',planId:'plan3',kind:'Birthday'}, {id:'birthday',planId:'plan8',kind:'Birthday'},
 {id:'temple-function',planId:'plan9',kind:'Other'}, {id:'almsgiving',planId:'plan12',kind:'Almsgiving'},
 {id:'return-flight',flight:1,kind:'Other'},
];
export const PHASES = [
  'Homecoming & Southern Adventure', 'Family, Birthday & Blessings', 'Colombo & Official Work',
  'The Great Island Adventure', 'Final Memories & Farewell',
];
export const DESTINATIONS = [
  ['Kurunegala', 7.4839, 80.3683], ['Galle', 6.0461, 80.2103], ['Hakmana', 6.08363, 80.64453],
  ['Morawaka', 6.2594, 80.4889], ['Anuradhapura', 8.31223, 80.41306], ['Colombo', 6.93548, 79.84868],
  ['Kandy', 7.2906, 80.6336], ['Nuwara Eliya', 6.97078, 80.78286], ['Ella', 6.8756, 81.0463],
  ['Siyambalanduwa', 6.9067, 81.5461], ['Kataragama', 6.4134, 81.3346], ['Arugam Bay', 6.8589, 81.8304],
].map(([name, lat, lng], i) => ({id: `dest${i}`, name, lat, lng, visited: false}));
export const ROUTES = [
  ['Southern Adventure', '#28765b', 0, [0,1,2,3,0]], ['Religious Visit', '#9a670c', 1, [0,4,0]],
  ['Colombo Trip', '#336395', 2, [0,5,0]], ['Great Island Adventure', '#75568c', 3, [0,6,7,8,9,10,11,0]],
].map(([name, color, phase, stops], id) => ({id, name, color, phase, stops: stops.map(i => `dest${i}`)}));
const K = 'Kurunegala', C = 'Colombo', M = 'Morawaka', N = 'Nuwara Eliya', S = 'Siyambalanduwa', T = 'To be confirmed';
export const ITINERARY = [
  [0,'Departure to Sri Lanka — 11 PM','UAE','23:00'], [0,'Arrival and rest at home',K], [0,'Travel to Galle','Galle'],
  [0,"Baby's 2nd Birthday Photo Shoot",T], [0,'Visit Hakmana','Hakmana'], [0,'Stay in Morawaka',M], [0,'Stay in Morawaka',M], [0,'Return to Kurunegala',K],
  [1,"Baby's 2nd Birthday Celebration",K], [1,'Temple Function',T], [1,'Visit Anuradhapura','Anuradhapura'], [1,'Prepare for Almsgiving (Dana)',K], [1,'Almsgiving Ceremony (Dana)',K],
  [2,'Travel to Colombo — Passport Work',C], [2,'Certificate-related Work',C], [2,'VFS-related Work',C], [2,'Return to Kurunegala',K], [2,'Rest Day',K],
  [3,'Travel to Kandy','Kandy'], [3,'Travel to Nuwara Eliya',N], [3,'Stay in Nuwara Eliya',N], [3,'Travel to Ella','Ella'], [3,'Travel to Siyambalanduwa',S], [3,'Stay in Siyambalanduwa',S], [3,'Stay in Siyambalanduwa',S],
  [3,'Visit Kataragama','Kataragama'], [3,'Visit Arugam Bay','Arugam Bay'], [3,'Return to Kurunegala',K],
  [4,'Family Time at Home',K], [4,'Stay in Kurunegala and Prepare for Return',K], [4,'Travel to Airport and Return to UAE','Airport to be confirmed'],
].map(([phase,title,destination,time = ''], i) => ({id:`plan${i}`, phase, title, destination, date: new Date(Date.UTC(2027,0,14+i)).toISOString().slice(0,10), time, notes:'', status:'Planned'}));

export const REGIONS = [
  ['Galle, Matara & Deniyaya','01-16','01-20',0], ['Anuradhapura','01-24','01-24',1], ['Colombo','01-27','01-30',2], ['Kandy','02-01','02-01',3],
  ['Nuwara Eliya','02-02','02-03',3], ['Ella','02-04','02-05',3], ['Kataragama','02-08','02-08',3], ['Arugam Bay','02-09','02-09',3],
];
export const CATEGORIES = ['Heritage','Coast','Nature','Viewpoint','City'];
const VIEW = 'Exposed viewpoint: check conditions, barriers and child-safe footing.';
const HIKE = 'Long or steep walk: check trail conditions and suitability for a young child.';
const ROCK = 'Slippery rocks and fast water: check conditions; do not assume swimming is safe.';
export const ATTRACTIONS = [
  [['Galle Fort',0,6.0273,80.2168],['Galle Lighthouse',0,6.0245,80.2194],['Unawatuna Beach',1,6.0098,80.2468],['Dalawella Beach',1,5.9987,80.2602],['Coconut Tree Hill, Mirissa',3,5.9394,80.4710,VIEW],['Polhena Beach',1,5.9379,80.5243],['Dondra Lighthouse',0,5.9183,80.5905],['Paravi Duwa Temple',0,5.9430,80.5482],['Hiriketiya Beach',1,5.9636,80.7082],['Sinharaja Rainforest, Deniyaya entrance',2,6.3578,80.4748,HIKE],['Patna Sliding Rock',2,6.3503,80.5446,ROCK],['Deniyaya Tea Estates',2]],
  [['Ruwanwelisaya',0,8.3498,80.3964],['Jaya Sri Maha Bodhi',0,8.3449,80.3975],['Thuparamaya',0,8.3554,80.3968],['Abhayagiri Stupa',0,8.3709,80.3954],['Jetavanaramaya',0,8.3519,80.4038],['Isurumuniya',0,8.3347,80.3917],['Twin Ponds',0,8.3691,80.4019]],
  [['Lotus Tower',3,6.9272,79.8586],['Galle Face Green',1,6.9235,79.8440],['One Galle Face',4,6.9273,79.8452],['Colombo Port City',4,6.9358,79.8345],['Dehiwala Zoo',2,6.8569,79.8726],['Viharamahadevi Park',2,6.9136,79.8610],['Gangaramaya Temple',0,6.9167,79.8564],['Seema Malaka',0,6.9182,79.8534],['Independence Square',0,6.9037,79.8672]],
  [['Sri Dalada Maligawa',0,7.2936,80.6414],['Kandy Lake',2,7.2907,80.6425],['Kandy Viewpoint',3,7.2883,80.6407,VIEW],['Peradeniya Botanical Garden',2,7.2710,80.5955],['Ambuluwawa',3,7.1619,80.5488,VIEW,'02-02']],
  [['Ramboda Falls',2,7.0669,80.7008,ROCK],['Damro Labookellie Tea Estate',2,7.0185,80.7404],['Gregory Lake',2,6.9555,80.7795],['Ambewela Farm',2,6.8817,80.8096],['Hakgala Botanical Garden',2,6.9259,80.8204],['Victoria Park',2,6.9684,80.7690],['Seetha Amman Temple',0,6.9326,80.8100],['Historic Nuwara Eliya Post Office',0,6.9707,80.7666],["Lover's Leap Waterfall",2,6.9804,80.7899,ROCK],['Horton Plains National Park',2,6.8021,80.8072,`${HIKE} ${VIEW}`]],
  [['Nine Arch Bridge',0,6.8769,81.0619,'Keep clear of railway tracks and unprotected edges.'],["Little Adam's Peak",3,6.8659,81.0645,`${HIKE} ${VIEW}`],['Ella Gap',3,6.8663,81.0469,VIEW],['Ella Town',4,6.8667,81.0466],['Ravana Falls',2,6.8407,81.0547,ROCK],['Ravana Pool Club',4,6.8682,81.0617,'Supervise young children closely around pools.'],['Demodara Railway Loop',0,6.9005,81.0629],['Diyaluma Falls',2,6.7323,81.0319,`${ROCK} ${VIEW}`]],
  [['Kataragama Maha Devalaya',0,6.4203,81.3318],['Kiri Vehera',0,6.4254,81.3329]],
  [['Arugam Bay Beach',1,6.8378,81.8357],['Muhudu Maha Viharaya',0,6.8663,81.8363],['Elephant Rock',3,6.8021,81.8394,VIEW],['Pottuvil Lagoon',2,6.8928,81.8272]],
].flatMap((items, region) => items.map(([name, category, lat = '', lng = '', safety = '', extraDate], i) => ({id:`s${region}-${i}`, name, region, category, lat, lng, safety, from:`2027-${extraDate || REGIONS[region][1]}`, to:`2027-${extraDate || REGIONS[region][2]}`, priority:'Optional', status:'Wishlist', notes:''})));

export const EXPENSE_CATEGORIES = ['Flights','Transport','Fuel','Parking','Tolls','Food','Accommodation','Birthday','Almsgiving','Shopping','Documents','VFS','Attractions','Other'];
export const LISTS = {
 vehicle: ['Tyres and tyre pressure','Spare tyre','Brakes','Engine oil','Coolant','Battery','Headlights and indicators','Windscreen wipers','Vehicle documents','Insurance','Child car seat','First-aid kit','Emergency tools','Phone holder','Charging cable','Drinking water'],
 birthday: ['Confirm photographer','Prepare birthday outfit','Confirm photo shoot location','Order birthday cake','Arrange decorations','Prepare birthday gifts','Coordinate with family'],
 almsgiving: ['Confirm arrangements','Plan food and refreshments','Prepare required items','Coordinate with family','Complete final preparations'],
  outbound: ['Passport','Emirates ID','Flight ticket','Residency documents','Wallet','Cash and bank cards','Phone charger','Power bank','Travel adapter','Clothes','Warm clothes for Nuwara Eliya','White clothes for temple visits','Birthday gifts','Gifts for family','Camera','Toiletries','Personal medication'],
  inbound: ['Passport','Emirates ID','Return ticket','Clothes','Phone and chargers','Sri Lankan food items','Spices','Gifts','Completed documents','Personal belongings'],
  baby: ['Suitable child car seat','Diapers','Wet wipes','Extra clothes','Milk','Drinking water','Snacks','Feeding supplies','Favorite toys','Stroller or carrier','Blanket','Suitable sunscreen','Prescribed medication','First-aid essentials'],
};
export const DOCS = ['Passport-related work','Certificate-related work','VFS-related work'].map((title,i) => ({id:`doc${i}`, title, date:`2027-01-${27+i}`, time:'', office:'', notes:'', done:false, requirements:[]}));
export const FLIGHTS = [
  {date:DEPART, time:'23:00', arrival:START}, {date:END, time:'', arrival:''},
].map(item => ({airline:'', number:'', from:'', to:'', arrivalTime:'', booking:'', seat:'', baggage:'', notes:'', ...item}));
export const ACCOUNT_KINDS = ['Cash in hand','Sri Lankan bank account','UAE bank account','Other wallet or account'];
export const STAY_STATUSES = ['Wishlist','Planned','Booked','Checked In','Completed','Cancelled'];
export const PHOTO_TYPES = ['Photo','Video','Reel'];
export const SHORTCUTS = [
  ['converter','Currency Converter','wallet','converter-open'],['expense','Add Expense','plus','expense:new'],['routes','Daily Route Planner','route','#routes'],
  ['sights','Sightseeing Bucket List','compass','#sights'],['fuel','Fuel Calculator','route','#fuel'],['weather','Weather','view','#map'],
  ['packing','Packing','bag','#packing'],['baby','Baby Checklist','baby','#baby'],['wallet','Travel Wallet','wallet','wallet-open'],
  ['stays','Accommodation','bed','#stays'],['diary','Diary','star','#diary'],['photos','Photography Checklist','view','#photos'],
];
export const DEFAULT_PINS = ['converter','expense','routes','sights','wallet','diary'];
export const MAX_PINS = 8;
export const PHOTOS = [
  ['UAE airport departure photo','2027-01-14','UAE','Photo','Family photo at the terminal before boarding. Reel idea (9:16): luggage cart rolling to the gate.'],
  ['Sri Lanka arrival and family reunion','2027-01-15','Kurunegala','Photo','Capture the first hugs at home. Reel idea (9:16): arrival hello clips.'],
  ['Galle Fort scenic photos','2027-01-16','Galle','Photo','Ramparts, lighthouse and old streets. Stay well back from rampart edges and watch for traffic.'],
  ['Baby’s birthday photo shoot','2027-01-17','Kurunegala','Photo','Soft natural light, simple props. Reel idea (9:16): behind-the-scenes giggles.'],
  ['Southern coastal road trip video','2027-01-18','Southern coast','Video','Short clips from safe stops only; the passenger films, never the driver. Reel idea (9:16): coastline window view.'],
  ['Deniyaya tea estate and nature videos','2027-01-19','Deniyaya','Video','Jan 19–20. Tea rows and misty hills. Stay on paths. Reel idea (9:16): slow pan across the hills.'],
  ['Baby’s 2nd birthday memories','2027-01-22','Kurunegala','Photo','Cake, family and little details. Reel idea (9:16): candle moment.'],
  ['Anuradhapura pilgrimage photos','2027-01-24','Anuradhapura','Photo','Follow local etiquette and ask before photographing people or sacred spaces.'],
  ['Almsgiving family memories','2027-01-26','Kurunegala','Photo','Quiet, respectful moments with family.'],
  ['Colombo skyline and city reels','2027-01-27','Colombo','Reel','Jan 27–30. Skyline, markets and street food. Reel idea (9:16): city in 15 seconds. Keep clear of traffic.'],
  ['Kandy Lake and Dalada Maligawa','2027-02-01','Kandy','Photo','Lakeside walk and temple surroundings, respecting temple rules.'],
  ['Ramboda Falls and tea plantations','2027-02-02','Ramboda','Photo','Shoot from marked viewpoints only; keep well back from waterfall edges and wet rocks.'],
  ['Gregory Lake and Ambewela Farm','2027-02-03','Nuwara Eliya','Photo','Cool-weather family shots. Reel idea (9:16): countryside views.'],
  ['Nine Arch Bridge and Ella mountain views','2027-02-04','Ella','Photo','Photograph from the viewpoint. Never stand on or near the railway tracks.'],
  ['Road trip scenic videos','2027-02-05','On the road','Video','Film only from safe stops. Reel idea (9:16): road trip highlights.'],
  ['Kataragama pilgrimage memories','2027-02-08','Kataragama','Photo','Respect local customs and ask before photographing people.'],
  ['Arugam Bay beach memories','2027-02-09','Arugam Bay','Photo','Sunrise or sunset family shots. Stay out of strong surf and watch your belongings.'],
  ['Final family photo','2027-02-12','Kurunegala','Photo','One last photo together before the return.'],
].map(([name,date,destination,type,notes],i)=>({id:`photo${i}`,name,date,destination,type,notes,done:false}));
