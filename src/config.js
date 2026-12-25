/** Public, self-contained example only. These IDs are fictional. */
export const DEMO_ROOMS = [
 {id:'living',name:'起居室',box:[0,0,6,4],color:'#aaa79d'},
 {id:'office',name:'工作间',box:[6,0,3,4],color:'#a8abb0'},
 {id:'studio',name:'多用途空间',box:[0,4,9,2.8],color:'#c9c5b8'}
];
export const DEFAULTS = {
 title:'REGULUS HOME', subtitle:'家庭中控', hide_native_chrome:false,
 rooms:DEMO_ROOMS, devices:[], environment:[], energy:[], network:{nodes:[],links:[]}
};
const safeArray=v=>Array.isArray(v)?v:[];
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function entityId(v) {return typeof v==='string'&&/^[a-z0-9_]+\.[a-z0-9_]+$/.test(v)?v:null}
export function localModel(v) {
 // Deliberately block external URLs: the floor model is served by this HA instance.
 return typeof v==='string'&&/^\/local\/[a-zA-Z0-9_./-]+\.(glb|gltf)$/.test(v)&&!v.includes('..')?v:null;
}
const id=(v,fallback)=>typeof v==='string'&&/^[a-zA-Z0-9_-]+$/.test(v)?v:fallback;
const str=(v,fallback='')=>typeof v==='string'?v.slice(0,180):fallback;
const number=(v,fallback=0)=>Number.isFinite(Number(v))?Number(v):fallback;
const vec=(v,size)=>Array.isArray(v)&&v.length===size&&v.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1000)?v:null;
const unique=(items)=>{const seen=new Set();return items.filter(x=>!seen.has(x.id)&&seen.add(x.id));};
const normalizeMetric=(x,i)=>({id:id(x.id,'metric-'+i),name:str(x.name,'指标'),entity:entityId(x.entity),icon:str(x.icon,'energy'),unit:str(x.unit),history:!!x.history,days:Math.max(1,Math.min(90,number(x.days,7)))});
export function normalizeConfig(c={}) {
 if(!plain(c)) throw new TypeError('config must be an object');
 const rooms=unique(safeArray(c.rooms??DEMO_ROOMS).filter(plain).map((x,i)=>({id:id(x.id,'room-'+i),name:str(x.name,'空间 '+(i+1)),box:vec(x.box,4),color:/^#[a-fA-F0-9]{6}$/.test(x.color||'')?x.color:'#aab2bb'}))).filter(x=>!x.box||(x.box[2]>0&&x.box[3]>0));
 const devices=unique(safeArray(c.devices).filter(plain).map((x,i)=>{
  const primary=entityId(x.entity??x.primary);
  return {id:id(x.id,'device-'+i), name:str(x.name,'设备 '+(i+1)),room:id(x.room,''),group:str(x.group,'其他'),icon:str(x.icon,'device'),
   entity:primary,entities:[...new Set([primary,...safeArray(x.entities).map(entityId)].filter(Boolean))],point:vec(x.point,3),model:str(x.model),monitor_only:!!x.monitor_only};
 }));
 const nodes=unique(safeArray(c.network?.nodes).filter(plain).map((x,i)=>({id:id(x.id,'node-'+i),name:str(x.name,'节点 '+(i+1)),entity:entityId(x.entity),latency:entityId(x.latency),loss:entityId(x.loss),address:str(x.address),role:str(x.role)})));
 const links=safeArray(c.network?.links).filter(x=>Array.isArray(x)&&x.length===2&&x[0]!==x[1]&&x.every(k=>nodes.some(n=>n.id===k)));
 return {title:str(c.title,DEFAULTS.title),subtitle:str(c.subtitle,DEFAULTS.subtitle),hide_native_chrome:!!c.hide_native_chrome,model_url:localModel(c.model_url),rooms,devices,
  environment:unique(safeArray(c.environment).filter(plain).map(normalizeMetric)),
  energy:unique(safeArray(c.energy).filter(plain).map(normalizeMetric)),network:{nodes,links},
  default_page:['overview','space','devices','environment','energy','network','system'].includes(c.default_page)?c.default_page:'overview'};
}
export function readState(hass,id) {const v=id&&hass?.states?.[id];return v&&!['unknown','unavailable','none',''].includes(v.state)?v:null}
export function status(hass,id) {
 const v=readState(hass,id);if(!v)return 'warn';
 if(['off','not_home','disconnected','problem','error','alert'].includes(v.state))return 'bad';return 'good';
}
export function numberState(hass,id) {const v=readState(hass,id);return v&&v.state!==null&&v.state!==undefined&&String(v.state).trim()!==''&&Number.isFinite(Number(v.state))?Number(v.state):null}
export const stateLabel=s=>({on:'开启',off:'关闭',unknown:'未知',unavailable:'不可用',docked:'已回充',cleaning:'清扫中',idle:'待机',heat:'制热',cool:'制冷',home:'在线',not_home:'离线'})[s]||String(s??'未接入');
