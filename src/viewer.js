import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const style=`
:host{display:block;position:relative;isolation:isolate;height:clamp(290px,46vw,520px);min-width:0;background:radial-gradient(ellipse at center,#244154,#131e2d 58%,#0c131e);border-radius:15px;overflow:hidden;border:1px solid #ffffff18}
.stage,.markers,.fallback{position:absolute;inset:0}.stage canvas{display:block;width:100%;height:100%;outline:none}.markers{pointer-events:none}.hud{position:absolute;left:13px;top:12px;font:600 10px/1.4 system-ui;letter-spacing:.12em;color:#c5d6e9;pointer-events:none}.toolbar{position:absolute;bottom:12px;right:10px;display:flex;flex-wrap:wrap;gap:5px;max-width:calc(100% - 20px);padding:5px;background:#111b2de8;border:1px solid #a7c3e81f;border-radius:12px;backdrop-filter:blur(10px)}
button{font:inherit;font-size:12px;color:#dae9fc;background:#26394b;border:1px solid #ffffff17;border-radius:8px;padding:7px 10px;cursor:pointer}
button:focus-visible{outline:2px solid #8de5fe;outline-offset:2px}
.marker{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;min-width:25px;height:25px;display:grid;place-items:center;background:#287dacdd;border:1px solid #d4f5ff;border-radius:100%;box-shadow:0 0 0 3px #6bcbff22,0 3px 9px #0009;color:#fff;font:700 11px/1 system-ui;cursor:pointer;padding:0}
.marker.good{background:#207c63}.marker.warn{background:#a57222}.marker.bad{background:#a8454e}.marker:hover{z-index:4;transform:translate(-50%,-50%) scale(1.15)}
.fallback{display:grid;place-items:center;padding:40px 12px 55px;color:#ccdced;text-align:center}.fallback svg{width:100%;height:100%;max-height:390px}.fallback[hidden],.stage[hidden]{display:none}
.fallback p{font-size:11px;margin:0;position:absolute;bottom:60px;left:10px;color:#dbe8f6}.loading{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);padding:10px;background:#101b2c;border-radius:8px;color:#c6d7ed;font:12px system-ui}
@media(max-width:600px){:host{height:320px}.marker{height:24px;min-width:24px}.toolbar{bottom:8px;right:8px}.toolbar button{padding:6px 8px}}
`;
const svgNS='http://www.w3.org/2000/svg';
const safeColor=c=>/^#[a-fA-F0-9]{6}$/.test(c||'')?c:'#a9b3ba';
function roomBounds(rooms){const boxes=rooms.filter(r=>r.box).map(r=>r.box);if(!boxes.length)return [0,0,10,7];const x=Math.min(...boxes.map(b=>b[0])),z=Math.min(...boxes.map(b=>b[1])),x2=Math.max(...boxes.map(b=>b[0]+b[2])),z2=Math.max(...boxes.map(b=>b[1]+b[3]));return [x,z,Math.max(1,x2-x),Math.max(1,z2-z)]}
const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.84});
function cube(size,pos,material){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;return m}
function sampleModel(rooms) {
 const g=new THREE.Group(), wall=mat(0xd2d7d6),base=mat(0x788898),furniture=mat(0xb7d8e5);
 for(const r of rooms){if(!r.box)continue;let [x,z,w,d]=r.box, floor=mat(safeColor(r.color));g.add(cube([w,.16,d],[x+w/2,-.08,z+d/2],floor));
 // Architectural toy model: low cutaway walls; no real household geometry.
 const h=.55;g.add(cube([w,h,.10],[x+w/2,h/2,z],wall));g.add(cube([.10,h,d],[x,h/2,z+d/2],wall));
 g.add(cube([w,.13,.08],[x+w/2,.065,z+d],base));g.add(cube([.08,.13,d],[x+w,.065,z+d/2],base));
 // One abstract freestanding block per room purely to demonstrate depth.
 if(w>1.2&&d>1.2)g.add(cube([Math.min(1.25,w*.28),.42,Math.min(.65,d*.28)],[x+w*.23,.21,z+d*.23],furniture));
 }
 return g;
}
function disposeTree(o){o?.traverse(x=>{x.geometry?.dispose?.();for(const m of [].concat(x.material||[])){for(const val of Object.values(m)){if(val?.isTexture)val.dispose()}m.dispose?.()}});}
export class RegulusModelView extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});this.config={rooms:[],devices:[]};this.states={};this._markers=[];this._frame=0;this._disposeTimer=null;this._modelKey='';this._view='angle';this._ready=false;this._generation=0;}
 set data(v){const key=JSON.stringify([v.rooms,v.model_url]);this.config=v;if(this.isConnected){if(key!==this._modelKey){this._modelKey=key;this.loadModel()}this.updateMarkers()}}
 set statuses(v){this.states=v||{};this.updateMarkerColors()}
 set view(v){if(v!==this._view){this._view=v;this.home(v==='top')}}
 connectedCallback(){clearTimeout(this._disposeTimer);if(!this.shadowRoot.querySelector('.stage'))this.init();this._active=true;this.resize();this.loop();this.updateMarkers()}
 disconnectedCallback(){this._active=false;cancelAnimationFrame(this._frame);this._frame=0;clearTimeout(this._disposeTimer);this._disposeTimer=setTimeout(()=>{if(!this.isConnected)this.dispose()},2000)}
 init(){this.shadowRoot.innerHTML='<style>'+style+'</style><div class="stage" role="img" aria-label="交互式三维空间"></div><div class="fallback" hidden></div><div class="markers"></div><div class="hud">REGULUS · DIGITAL TWIN</div><div class="toolbar"><button data-view="angle">斜视</button><button data-view="top">俯视</button><button data-view="rotate" aria-pressed="false">旋转</button><button data-view="reset">复位</button></div>';
 this.stage=this.shadowRoot.querySelector('.stage');this.fallback=this.shadowRoot.querySelector('.fallback');this.markerRoot=this.shadowRoot.querySelector('.markers');
 this.shadowRoot.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;const k=b.dataset.view;if(k==='rotate'&&this.controls){this.controls.autoRotate=!this.controls.autoRotate;b.setAttribute('aria-pressed',String(this.controls.autoRotate));return}this._view=k==='top'?'top':'angle';this.home(this._view==='top')});
 try {this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});}catch{this.useFallback();return}
 this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.7));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.12;this.stage.append(this.renderer.domElement);
 this.renderer.domElement.setAttribute('aria-label','使用指针拖动旋转、滚轮缩放模型');this.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.useFallback()});
 this.scene=new THREE.Scene();this.camera=new THREE.OrthographicCamera(-7,7,5,-5,.05,300);this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.minZoom=.5;this.controls.maxZoom=4;this.controls.minPolarAngle=.01;this.controls.maxPolarAngle=Math.PI/2;this.controls.autoRotateSpeed=.6;
 this.scene.add(new THREE.HemisphereLight(0xc5e1ff,0x46525c,2.6));const sun=new THREE.DirectionalLight(0xffefd9,3);sun.position.set(6,14,8);this.scene.add(sun);
 this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this);this._modelKey=JSON.stringify([this.config.rooms,this.config.model_url]);this.loadModel();
 }
 async loadModel(){if(!this.renderer||!this.scene){this.useFallback();return;}const generation=++this._generation;this._ready=false;
 if(this.model){this.scene.remove(this.model);disposeTree(this.model);this.model=null}
 try{if(this.config.model_url){const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(/^(data:|blob:)/i.test(url))return url;const target=new URL(url,location.href);if(target.origin!==location.origin||!target.pathname.startsWith('/local/'))throw Error('Only same-origin /local/ model assets are permitted');return target.href});const model=await new GLTFLoader(manager).loadAsync(this.config.model_url);if(generation!==this._generation){disposeTree(model.scene);return}this.model=model.scene;}else this.model=sampleModel(this.config.rooms);}catch{if(generation!==this._generation)return;this.useFallback('模型读取失败，显示房间轮廓');return}
 this.scene.add(this.model);const b=new THREE.Box3().setFromObject(this.model);if(b.isEmpty()){const [x,z,w,d]=roomBounds(this.config.rooms);b.set(new THREE.Vector3(x,0,z),new THREE.Vector3(x+w,.8,z+d));}this.bounds=b;this._ready=true;this.stage.hidden=false;this.fallback.hidden=true;this.home(this._view==='top');this.updateMarkers();
 }
 home(top=false){if(!this.camera||!this.bounds||!this.controls)return;const center=this.bounds.getCenter(new THREE.Vector3());const size=this.bounds.getSize(new THREE.Vector3());this.scale=Math.max(size.x,size.z,size.y,2)*.70;const range=Math.max(size.x,size.z,size.y,2)*2.4;this.controls.target.copy(center);this.camera.position.copy(center).add(top?new THREE.Vector3(0,range,.001):new THREE.Vector3(range*.67,range*.8,range*.9));this.camera.zoom=1;this.camera.updateProjectionMatrix();this.controls.update();this.resize();}
 resize(){if(!this.renderer||!this.camera)return;const w=Math.max(1,this.clientWidth),h=Math.max(1,this.clientHeight),ratio=w/h,scale=this.scale||6;this.renderer.setSize(w,h,false);const s=ratio<1?scale/ratio:scale;this.camera.left=-s*ratio;this.camera.right=s*ratio;this.camera.top=s;this.camera.bottom=-s;this.camera.updateProjectionMatrix();}
 updateMarkers(){if(!this.markerRoot)return;this.markerRoot.replaceChildren();this._markers=[];this.config.devices.filter(d=>d.point).forEach((d,i)=>{const b=document.createElement('button');b.className='marker';b.textContent=String(i+1);b.title=d.name;b.setAttribute('aria-label',d.name);b.addEventListener('click',()=>this.dispatchEvent(new CustomEvent('regulus-pin',{detail:{id:d.id},bubbles:true,composed:true})));this.markerRoot.append(b);this._markers.push({button:b,point:new THREE.Vector3(...d.point),id:d.id});});this.updateMarkerColors();this.project();}
 updateMarkerColors(){for(const m of this._markers||[]){const s=this.states[m.id];m.button.className='marker '+(['good','bad','warn'].includes(s)?s:'warn')}}
 project(){if(!this._ready||this.fallback&&!this.fallback.hidden){for(const m of this._markers)m.button.hidden=true;return}const w=this.clientWidth,h=this.clientHeight;for(const m of this._markers){const v=m.point.clone().project(this.camera);const x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h;m.button.hidden=v.z<-1||v.z>1||x<0||y<0||x>w||y>h;m.button.style.left=x+'px';m.button.style.top=y+'px';}}
 loop(){if(!this._active||this._frame)return;const step=()=>{this._frame=0;if(!this._active)return;if(this.renderer&&this._ready){this.controls?.update();this.renderer.render(this.scene,this.camera);this.project()}this._frame=requestAnimationFrame(step);};this._frame=requestAnimationFrame(step);}
 useFallback(message='浏览器未启用 WebGL；显示二维房间轮廓'){if(!this.fallback)return;this._ready=false;this.fallback.hidden=false;this.stage.hidden=true;this.fallback.replaceChildren();const [x,z,w,d]=roomBounds(this.config.rooms);const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox',[x-.3,z-.3,w+.6,d+.6].join(' '));for(const r of this.config.rooms){if(!r.box)continue;const [a,b,c,e]=r.box;const rect=document.createElementNS(svgNS,'rect');for(const [k,v] of Object.entries({x:a,y:b,width:c,height:e,fill:safeColor(r.color),stroke:'#53667a','stroke-width':'.035'}))rect.setAttribute(k,v);svg.append(rect);const t=document.createElementNS(svgNS,'text');t.setAttribute('x',a+c/2);t.setAttribute('y',b+e/2);t.setAttribute('text-anchor','middle');t.setAttribute('font-size','.2');t.setAttribute('fill','#17212e');t.textContent=r.name;svg.append(t);}this.fallback.append(svg);const p=document.createElement('p');p.textContent=message;this.fallback.append(p);this.project();}
 dispose(){this._generation++;this.resizeObserver?.disconnect();this.controls?.dispose();disposeTree(this.model);this.renderer?.dispose();this.renderer=null;this.model=null;this._ready=false;this.shadowRoot.replaceChildren();}
}
if(!customElements.get('regulus-model-view'))customElements.define('regulus-model-view',RegulusModelView);
