function WORK(){let ev={start:[],update:[],touch:{},click:{},btn:{}},O={},last={},U={},ul={},player={},pl='',SAVE={},dirty=0,num=0,pos={x:0,y:0,z:0};const MOV={},FOL={},USE={},TPL_={};const post=self.postMessage.bind(self);
const run=(n,f,a)=>{const bad=e=>post({err:n+': '+e.message});try{const r=f(a);if(r&&r.catch)r.catch(bad)}catch(e){bad(e)}};
const CHASE={},PAT={},HOP={},KID={},VAL={},KEYS={},DIE={},TIMERS=[];let types={};
const CORES={blue:'#2f6bff',azul:'#2f6bff',red:'#ff3b4e',vermelho:'#ff3b4e',green:'#2ecc71',verde:'#2ecc71',yellow:'#ffd32a',amarelo:'#ffd32a',white:'#ffffff',branco:'#ffffff',black:'#111111',preto:'#111111',purple:'#9b5cff',roxo:'#9b5cff',pink:'#ff5fa2',rosa:'#ff5fa2',orange:'#ff9f1c',laranja:'#ff9f1c',gray:'#888888',cinza:'#888888'};
const cor=c=>CORES[String(c).toLowerCase()]||String(c);
const where=t=>t&&t.isPlayer?pos:t,msg=(text,sec)=>post({msg:{text:String(text),sec:+sec||3}});
const hurt=v=>{if(v>0&&player.invulnerable>0)return;player.health=Math.max(0,Math.min(player.maxHealth||100,player.health-v));if(player.health<=0)player.kill()};
const force=(o,x,y,z)=>post({force:{id:o.id,v:[+x||0,+y||0,+z||0]}});
const more=o=>Object.defineProperties(o,{
setColor:{value:c=>{o.color=cor(c)}},setPosition:{value:(x,y,z)=>{o.x=+x||0;o.y=+y||0;o.z=+z||0}},teleport:{value:(x,y,z)=>{delete MOV[o.id];o.setPosition(x,y,z)}},
rotate:{value:deg=>{o.ry+=(+deg||0)*Math.PI/180}},lookAt:{value:t=>{const a=where(t);if(a)o.ry=Math.atan2(a.x-o.x,a.z-o.z)}},
setSpeed:{value:v=>{o.speed=Math.max(0,+v||0)}},jump:{value:f=>{if(!HOP[o.id])HOP[o.id]={v:+f||12,base:o.y}}},
patrol:{value:(points,v)=>{PAT[o.id]={points,v,i:0}}},
setName:{value:n=>{o.name=String(n).slice(0,40)}},say:{value:(t,s=4)=>post({bubble:{id:o.id,text:String(t).slice(0,60),sec:+s||4}})},nameTag:{value:t=>post({bubble:{id:o.id,text:String(t).slice(0,30),tag:1}})},setVisible:{value:v=>{o.visible=!!v}},setCollision:{value:v=>{o.collide=!!v}},
setMaterial:{value:m=>post({material:{id:o.id,m:String(m).toLowerCase()}})},setAnchored:{value:v=>post({anchor:{id:o.id,v:!!v}})},applyForce:{value:(x,y,z)=>force(o,x,y,z)},
clone:{value:()=>{const id='c'+(++num);if(Object.keys(O).length>400)throw Error('Objetos demais');const c=build({...o,id});c.x+=2;O[id]=c;post({spawn:{id,from:o.id}});return c}},
setParent:{value:parent=>{if(!parent){delete KID[o.id];return}for(let q=parent.id;q;q=KID[q]&&KID[q].id)if(q===o.id)throw Error('Um objeto não pode ser filho dele mesmo');KID[o.id]={id:parent.id,x:parent.x,y:parent.y,z:parent.z}}},
getParent:{value:()=>KID[o.id]?O[KID[o.id].id]||null:null},getChildren:{value:()=>Object.keys(KID).filter(k=>KID[k].id===o.id).map(k=>O[k]).filter(Boolean)},
onDestroy:{value:f=>{(DIE[o.id]=DIE[o.id]||[]).push([o.name,f])}}});
let DIM={},PEERS=[],VEL={},PING=0,TEAM=null,TOOL=null;const ATT={},BEH={},TW={},ROPE=[],TOOLS={},MSG=[],JOIN=[],LEFT=[],HOME={};
const V=(a,b,c)=>a&&typeof a=='object'?[+a.x||a[0]||0,+a.y||a[1]||0,+a.z||a[2]||0]:[+a||0,+b||0,+c||0],P3=o=>({x:o.x,y:o.y,z:o.z}),RAD=Math.PI/180;
const dist=(a,b)=>{const p=where(a),q=where(b);return p&&q?Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z):Infinity};
const AABB=o=>{const d=DIM[o.type]||[2,2,2,0,0,0],s=o.sc||[1,1,1];return[0,1,2].map(i=>{const c=[o.x,o.y,o.z][i]+d[i+3]*s[i],h=Math.abs(d[i]*s[i])/2;return[c-h,c+h]})};
const solids=skip=>Object.values(O).filter(o=>o.collide!==false&&o.visible&&!skip.includes(o));
function raycast(from,dir,max=100){const a=V(where(from)),v=V(dir),l=Math.hypot(...v)||1;let best=null;for(const o of solids([from])){const b=AABB(o);let t0=0,t1=max;for(let i=0;i<3;i++){const d=v[i]/l;if(Math.abs(d)<1e-6){if(a[i]<b[i][0]||a[i]>b[i][1])t1=-1;continue}let p=(b[i][0]-a[i])/d,q=(b[i][1]-a[i])/d;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q)}
if(t0<=t1&&(!best||t0<best.distance))best={object:o,distance:t0,position:{x:a[0]+v[0]/l*t0,y:a[1]+v[1]/l*t0,z:a[2]+v[2]/l*t0}}}return best}
const overlap=o=>{const a=AABB(o||null);return Object.values(O).filter(q=>q!==o&&q.visible&&AABB(q).every((r,i)=>r[0]<a[i][1]&&r[1]>a[i][0]))};
function pathfind(from,to){const a=where(from),b=where(to);if(!a||!b)return[];const sx=Math.round(a.x),sz=Math.round(a.z),gx=Math.round(b.x),gz=Math.round(b.z),walls=solids([from,to]).map(AABB).filter(q=>q[1][1]>a.y+.3&&q[1][0]<a.y+1.5);
const free=(x,z)=>Math.abs(x-sx)<=40&&Math.abs(z-sz)<=40&&!walls.some(q=>x>q[0][0]-.5&&x<q[0][1]+.5&&z>q[2][0]-.5&&z<q[2][1]+.5),prev=new Map([[sx+','+sz,null]]),todo=[[sx,sz]];
for(let i=0;i<todo.length;i++){const[x,z]=todo[i];if(x==gx&&z==gz){const path=[];for(let k=x+','+z;prev.get(k);k=prev.get(k)){const[p,q]=k.split(',').map(Number);path.unshift([p,a.y,q])}return path}
for(const[p,q]of[[x+1,z],[x-1,z],[x,z+1],[x,z-1]])if(!prev.has(p+','+q)&&free(p,q)){prev.set(p+','+q,x+','+z);todo.push([p,q])}}return[]}
const tween=(o,goal,sec=1,done)=>{TW[o.id]={o,goal,sec:Math.max(.01,sec),t:0,from:Object.fromEntries(Object.keys(goal).map(k=>[k,+o[k]||0])),done}},cancelTween=o=>{delete TW[o.id]};
let cool=0;function attack(who,target,dmg=10,range=5){if(cool>0||dist(who,target)>range)return false;cool=.8;if(target.isPlayer)target.damage(dmg);else{target.health=(target.health??100)-dmg;if(target.health<=0)target.destroy()}return true}
/* inventário (salvo junto com o progresso) */
const inv=()=>SAVE._inv||(SAVE._inv={});
const addItem=(n,q=1)=>{inv()[n]=(inv()[n]||0)+Math.max(0,+q||0);dirty=1},removeItem=(n,q=1)=>{if(!inv()[n])return false;inv()[n]-=q;if(inv()[n]<=0)delete inv()[n];dirty=1;return true};
const unequip=()=>{if(TOOL?.o)TOOL.o.destroy();TOOL=null};
const net=d=>post({net:d});
const getPlayers=()=>[player,...PEERS.map(p=>({...p,isPlayer:()=>true,isA:t=>t=='Player',damage:()=>{}}))];
const send=(to,text)=>net({type:'msg',to:to&&(to.id||to),text:String(text).slice(0,150)});
/* interface */
const mkui=(type,name,text,x=40,y=40,extra)=>{U[name]={name,text:String(text??''),value:0};ul[name]=JSON.stringify(U[name]);post({uiNew:{type,name,text:U[name].text,x:+x,y:+y,...extra}});return U[name]};
const uiSet=(n,props)=>post({uiSet:{name:String(n?.name||n),props}});
function lib(me,who){const spawnTool=n=>{const o=spawn('Part',pos.x,pos.y,pos.z);o.setSize(.3,1.4,.3);o.collide=false;o.name=n;return o};
const equip=n=>{if(!TOOLS[n]&&!inv()[n])return false;unequip();TOOL={name:n,o:spawnTool(n)};return true};
const G={createNPC:(name,x,y,z)=>{const n=spawn('Bicho',x,y,z);n.setName(name||'NPC');n.collide=false;n.health=100;TPL_[n.name]={...n};HOME[n.id]=P3(n);return n},
getDistance:(a,b)=>b===undefined?dist(me,a):dist(a,b),respawn:t=>{if(!t||t.isPlayer)post({cmd:'respawn'});else if(HOME[t.id])t.setPosition(HOME[t.id])},
createTool:(name,f)=>{const t=TOOLS[name]={name,use:f,onUse:g=>{t.use=g}};addItem(name,1);return t},equipTool:equip,equipItem:equip,unequipTool:unequip,useTool:n=>{const t=TOOLS[n||TOOL?.name];if(t?.use)run(who,t.use,player)},
addItem,removeItem,hasItem:(n,q=1)=>(inv()[n]||0)>=q,getInventory:()=>({...inv()}),dropItem:n=>{if(!removeItem(n))return null;if(TOOL?.name===n&&!inv()[n])unequip();const o=spawn('Part',pos.x+2.5,pos.y+.5,pos.z);o.setSize(.8,.8,.8);o.setColor('yellow');o.collide=false;o.onTouch(()=>{addItem(n);o.destroy()});return o},
giveItem:(target,n,q=1)=>{if(!target||target===player||target.id===player.id)return addItem(n,q);if((inv()[n]||0)<q)return false;removeItem(n,q);net({type:'item',to:target.id,item:String(n),q});return true},
getPlayers,getPlayerById:id=>getPlayers().find(p=>p.id===id)||null,getClosestPlayer:o=>getPlayers().sort((a,b)=>dist(o||me,a)-dist(o||me,b))[0],
sendMessage:send,broadcast:t=>{send(null,t);msg(t)},onMessage:f=>MSG.push([who,f]),onPlayerJoin:f=>JOIN.push([who,f]),onPlayerLeave:f=>LEFT.push([who,f]),
setTeam:t=>{TEAM=String(t).slice(0,20);player.team=TEAM;net({type:'team',team:TEAM})},getTeam:p=>!p||p===player?TEAM:p.team||null,getPing:()=>PING,
saveData:(k,v)=>{SAVE[k]=v;dirty=1},setData:(k,v)=>{SAVE[k]=v;dirty=1},loadData:k=>SAVE[k],getData:k=>SAVE[k],deleteData:k=>{delete SAVE[k];dirty=1},resetData:()=>{for(const k in SAVE)delete SAVE[k];player.money=0;dirty=1},
saveCheckpoint:()=>{SAVE._cp=[pos.x,pos.y,pos.z];dirty=1;post({cmd:'checkpoint'})},loadCheckpoint:()=>{if(SAVE._cp){post({tp:SAVE._cp});return true}return false},
setCameraMode:m=>post({cam:{mode:String(m).toLowerCase()}}),setCameraTarget:t=>post({cam:{target:t&&!t.isPlayer?t.id:null}}),shakeCamera:(f=.5,s=.5)=>post({cam:{shake:[+f,+s]}}),zoomCamera:d=>post({cam:{zoom:+d}}),resetCamera:()=>post({cam:{reset:1}}),setFieldOfView:f=>post({cam:{fov:+f}}),lockCamera:()=>post({cam:{lock:true}}),unlockCamera:()=>post({cam:{lock:false}}),
raycast,overlap:o=>overlap(o||me),createConstraint:(a,b,kind='solda',len)=>{if(kind=='corda')ROPE.push({a,b,len:+len||dist(a,b)});else b.setParent(a)},
tween:(o,g,s,d)=>tween(o,g,s,d),cancelTween,pathfind,createExplosionEffect:(x,y,z,r=5)=>{const c=V(x,y,z);post({boom:{p:c,r:+r}});if(Math.hypot(pos.x-c[0],pos.y-c[1],pos.z-c[2])<r)post({cam:{shake:[.6,.4]}})},
createButton:(n,t,x,y,f)=>{const b=mkui('Botão',n,t??n,x,y);if(f)(ev.btn[n]=ev.btn[n]||[]).push([who,f]);return b},createFrame:(n,x,y)=>mkui('Quadro',n,'',x,y,{h:25}),createLabel:(n,t,x,y)=>mkui('Texto',n,t,x,y),createImage:(n,src,x,y)=>mkui('Imagem',n,'',x,y,{src:String(src||''),h:20}),createTextBox:(n,t,x,y)=>mkui('Campo de texto',n,t,x,y),
setUIPosition:(n,x,y)=>uiSet(n,{x:+x,y:+y}),setUISize:(n,w,h)=>uiSet(n,{w:+w,h:+h}),onButtonClick:(n,f)=>{n=String(n?.name||n);(ev.btn[n]=ev.btn[n]||[]).push([who,f])},onTextChanged:(n,f)=>{(ev.btn['txt:'+n]=ev.btn['txt:'+n]||[]).push([who,f])}};
/* formas obj.comando() e comando(obj, ...) */
for(const k of['setPosition','getPosition','setRotation','getRotation','setSize','getSize','setTransparency','setTexture','setReflectance','setAttribute','getAttribute','isA','attack','flee','setNPCBehavior','playAnimation','setAnimation','setVelocity','getVelocity','applyImpulse'])
G[k]=(a,...r)=>a&&typeof a=='object'&&a[k]?a[k](...r):me[k](a,...r);return G}
const props=o=>Object.defineProperties(o,Object.fromEntries(Object.entries({
getPosition:()=>P3(o),setRotation:(x,y,z)=>{const r=V(x,y,z);o.rx=r[0]*RAD;o.ry=r[1]*RAD;o.rz=r[2]*RAD},getRotation:()=>({x:(o.rx||0)/RAD,y:o.ry/RAD,z:(o.rz||0)/RAD}),
setSize:(x,y,z)=>{const d=DIM[o.type]||[2,2,2],v=V(x,y,z);o.sc=v.map((n,i)=>Math.max(.05,n)/(d[i]||1))},getSize:()=>{const b=AABB(o);return{x:b[0][1]-b[0][0],y:b[1][1]-b[1][0],z:b[2][1]-b[2][0]}},
setTransparency:v=>{o.transparency=Math.min(1,Math.max(0,+v||0))},setTexture:n=>{o.texture=String(n).toLowerCase()},setReflectance:v=>{o.reflect=Math.min(1,Math.max(0,+v||0))},
setAttribute:(k,v)=>{(ATT[o.id]=ATT[o.id]||{})[k]=v},getAttribute:k=>ATT[o.id]?.[k],isA:t=>t===o.type||t==='Part'&&o.type==='Block'||t==='Object',
attack:(t,d,r)=>attack(o,t,d,r),flee:(t,v)=>{BEH[o.id]={mode:'flee',t,v}},setNPCBehavior:(mode,t,v)=>{o.stop();delete BEH[o.id];if(mode=='follow')o.follow(t||player,v);else if(mode!='idle')BEH[o.id]={mode,t:t||player,v,home:P3(o)}},
playAnimation:(n,sec=1)=>{if(ANIM[n])return startAnim(o,n,sec===true);const y=o.y,r=o.ry;if(n=='girar')tween(o,{ry:r+Math.PI*2},sec);else if(n=='pular')o.jump();else if(n=='pulsar'){const t=o.transparency||0;tween(o,{transparency:.7},sec/2,()=>tween(o,{transparency:t},sec/2))}else cancelTween(o)},
setAnimation:n=>{if(n=='parar'){delete BEH[o.id];cancelTween(o)}else BEH[o.id]={mode:'anim',n,wait:0}},
setVelocity:(x,y,z)=>post({vel:{id:o.id,v:V(x,y,z),set:true}}),getVelocity:()=>{const v=VEL[o.id]||[0,0,0];return{x:v[0],y:v[1],z:v[2]}},applyImpulse:(x,y,z)=>post({vel:{id:o.id,v:V(x,y,z)}})
}).map(([k,value])=>[k,{value}])));
function extraTick(m){cool-=m.dt;VEL=m.vel||{};PING=m.ping||0;
for(const d of m.inbox||[]){if(d.type=='team'){const p=PEERS.find(x=>x.id===d.from);if(p)p.team=d.team}else if(d.to&&d.to!==cur)continue;else if(d.type=='item')addItem(d.item,Math.min(100,+d.q||1));else if(d.type=='msg'){msg(d.name+': '+d.text);for(const[n,f]of MSG)run(n,f,d)}}
for(const id in BEH){const o=O[id],b=BEH[id];if(!o){delete BEH[id];continue}if(b.mode=='anim'){b.wait-=m.dt;if(b.wait<=0){b.wait=1;o.playAnimation(b.n)}continue}const a=where(b.t);if(!a)continue;const d=dist(o,b.t),v=(b.v||o.speed||4)*m.dt;
if(b.mode=='flee'&&d<15){const dx=o.x-a.x,dz=o.z-a.z,l=Math.hypot(dx,dz)||1;o.x+=dx/l*v;o.z+=dz/l*v;o.ry=Math.atan2(dx,dz)}else if(b.mode=='attack'){if(d>2.5){o.lookAt(b.t);o.x+=Math.sin(o.ry)*v;o.z+=Math.cos(o.ry)*v}else attack(o,b.t,10)}else if(b.mode=='wander'&&!MOV[id])o.moveTo(b.home.x+Math.random()*10-5,o.y,b.home.z+Math.random()*10-5,b.v||2);else if(b.mode=='patrol'&&!PAT[id])o.patrol([[b.home.x,o.y,b.home.z],[b.home.x+8,o.y,b.home.z]],b.v)}
for(const id in TW){const t=TW[id];if(!O[id]){delete TW[id];continue}t.t+=m.dt;const k=Math.min(1,t.t/t.sec);for(const p in t.goal)t.o[p]=t.from[p]+(t.goal[p]-t.from[p])*k;if(k==1){delete TW[id];if(t.done)run(t.o.name,t.done)}}
for(const r of ROPE){const d=dist(r.a,r.b);if(d>r.len&&O[r.b.id]){const k=(d-r.len)/d,a=where(r.a);for(const p of['x','y','z'])r.b[p]+=(a[p]-r.b[p])*k}}
if(TOOL?.o){TOOL.o.x=pos.x+.9;TOOL.o.y=pos.y+1.4;TOOL.o.z=pos.z}}
let FPS=60,MEM=0;const ANIM={},PL={},STATE={},TIM={};
const stopAnim=o=>{const a=PL[o.id];if(a){Object.assign(o,a.base);delete PL[o.id]}};
const startAnim=(o,n,sec)=>{stopAnim(o);PL[o.id]={n,t:0,loop:sec===true,base:{x:o.x,y:o.y,z:o.z,ry:o.ry}}};
const sample=(n,t)=>{const k=ANIM[n],i=k.findIndex(q=>q.t>=t),B=k[i<0?k.length-1:i],A=k[Math.max(0,(i<0?k.length:i)-1)],f=B.t>A.t?Math.min(1,Math.max(0,(t-A.t)/(B.t-A.t))):1;return Object.fromEntries(['x','y','z','ry'].map(p=>[p,(+A[p]||0)+((+B[p]||0)-(+A[p]||0))*f]))};
function animTick(dt){for(const id in PL){const a=PL[id],o=O[id];if(!o){delete PL[id];continue}if(a.paused)continue;a.t+=dt;const len=ANIM[a.n].at(-1).t,v=sample(a.n,a.loop?a.t%len:a.t);
if(a.mix&&ANIM[a.mix[0]]){const u=sample(a.mix[0],a.t%ANIM[a.mix[0]].at(-1).t);for(const p in v)v[p]+=(u[p]-v[p])*a.mix[1]}
o.x=a.base.x+v.x;o.y=a.base.y+v.y;o.z=a.base.z+v.z;o.ry=a.base.ry+v.ry*RAD;if(!a.loop&&a.t>=len)delete PL[id]}
for(const n in TIM){const t=TIM[n];if(!t.on)continue;t.left-=dt;if(t.left>0)continue;t.on=!!t.again;t.left=t.sec;if(t.f)run('timer '+n,t.f)}}
function lib2(me,who,G){const is=a=>a&&typeof a=='object'&&a.id!==undefined&&!a.isPlayer,obj=(a,r)=>is(a)?[a,...r]:[me,a,...r],of=f=>(a,...r)=>f(...obj(a,r));
const box=(name,type,parts)=>{const c=build({id:'c'+(++num),type,name:String(name||type),x:0,y:0,z:0,ry:0,visible:false,collide:false,color:'#ffffff'});O[c.id]=c;for(const p of parts||[])p.setParent(c);c.onDestroy(()=>c.getChildren().forEach(k=>k.destroy()));return c};
const all=o=>o.getChildren().flatMap(k=>[k,...all(k)]),ai=o=>{o.stop();delete BEH[o.id]},post_=(k,v)=>post({[k]:v});
Object.assign(G,{createFolder:(n,p)=>box(n,'Folder',p),createModel:(n,p)=>box(n,'Model',p),getDescendants:of(o=>all(o)),
mergeParts:(parts,name)=>box(name||'União','Model',parts),
moveBy:of((o,x,y,z,v)=>o.moveTo(o.x+(+x||0),o.y+(+y||0),o.z+(+z||0),v||o.speed||6)),
rotateTo:of((o,deg,sec=.5,done)=>tween(o,{ry:(+deg||0)*RAD},sec,done)),smoothMove:of((o,x,y,z,sec=1,done)=>tween(o,{x:+x,y:+y,z:+z},sec,done)),
dash:(a,d,s)=>{if(is(a)){const r=a.ry;a.moveTo(a.x+Math.sin(r)*(d||6),a.y,a.z+Math.cos(r)*(d||6),30)}else post_('move',{dash:+a||6})},
climb:(sec=1,v=6)=>post_('move',{climb:+sec,v:+v}),crouch:(on=true)=>post_('move',{crouch:!!on}),slide:(sec=.7)=>post_('move',{slide:+sec}),setMovementMode:m=>post_('move',{mode:String(m).toLowerCase()}),
setTarget:of((o,t)=>{ai(o);o.target=t;o.follow(t||player)}),clearTarget:of(o=>{delete o.target;ai(o)}),
detectPlayer:of((o,r=10)=>getPlayers().find(p=>dist(o,p)<=r)||null),detectObstacle:of((o,d=3)=>raycast(o,[Math.sin(o.ry),0,Math.cos(o.ry)],d)?.object||null),
stopAI:of(o=>ai(o)),setAIState:of((o,s)=>{STATE[o.id]=String(s);if(['follow','flee','attack','wander','patrol','idle'].includes(s))o.setNPCBehavior(s,o.target)}),getAIState:of(o=>STATE[o.id]||'idle'),
setPatrolPoints:of((o,pts,v)=>{ai(o);o.patrol(pts,v)}),
getHealth:()=>player.health,setMaxHealth:v=>{player.maxHealth=Math.max(1,+v||100);player.health=player.maxHealth},getMaxHealth:()=>player.maxHealth,
applyKnockback:(from,force=8)=>{const a=where(from||me);let x=pos.x-a.x,z=pos.z-a.z;const l=Math.hypot(x,z)||1;post_('move',{knock:[x/l,z/l],force:+force})},
setInvulnerable:(sec=3)=>{player.invulnerable=sec===false?0:sec===true?1e9:+sec},
createCheckpoint:(x,y,z)=>{const c=spawn('Part',x,y,z);c.setSize(3,.3,3);c.setColor('blue');c.setName('Checkpoint');c.onTouch(()=>{if(c.used)return;c.used=true;c.setColor('green');post({cmd:'checkpoint'})});return c},
setScore:v=>{player.score=+v||0;post({score:player.score})},getScore:()=>player.score,
addCurrency:v=>player.addMoney(v),removeCurrency:v=>player.spend(v),
setVolume:(n,v)=>post_('audio',{n,vol:+v}),fadeIn:(n,s=2)=>post_('audio',{n,fade:1,s:+s}),fadeOut:(n,s=2)=>post_('audio',{n,fade:0,s:+s}),pauseAudio:n=>post_('audio',{n,pause:true}),resumeAudio:n=>post_('audio',{n,pause:false}),
createAnimation:(name,keys)=>{const k=(keys||[]).filter(q=>Number.isFinite(q.t)).sort((a,b)=>a.t-b.t);if(!k.length)throw Error('A animação precisa de keyframes com t');ANIM[name]=k;return name},
stopAnimation:of(o=>{stopAnim(o);cancelTween(o);delete BEH[o.id]}),pauseAnimation:of(o=>{if(PL[o.id])PL[o.id].paused=true}),resumeAnimation:of(o=>{if(PL[o.id])PL[o.id].paused=false}),
blendAnimation:of((o,a,b,w=.5)=>{if(!ANIM[a]||!ANIM[b])throw Error('Crie as duas animações antes');startAnim(o,a,true);PL[o.id].mix=[b,Math.min(1,Math.max(0,w))]}),
createProgressBar:(n,value=50,x,y)=>{const b=mkui('Barra de progresso',n,'',x,y,{value:+value,h:5});b.value=+value;return b},
createNotification:(t,s=4)=>post_('note',{t:String(t).slice(0,120),s:+s}),
createDropdown:(n,list,x=40,y=40,f)=>{U[n]={name:n,text:String(list?.[0]??'')};post_('widget',{kind:'select',name:n,list:(list||[]).slice(0,30).map(String),x,y});if(f)(ev.btn['txt:'+n]=ev.btn['txt:'+n]||[]).push([who,f]);return U[n]},
createScrollView:(n,list,x=10,y=30)=>post_('widget',{kind:'list',name:n,list:(list||[]).slice(0,100).map(String),x,y}),
setUIFont:(n,font)=>uiSet(n,{font:String(font)}),setUIColor:(n,c,bg)=>uiSet(n,{color:cor(c),bg:bg&&cor(bg)}),
createTimer:(name,sec,f,again)=>{TIM[name]={sec:+sec||1,left:+sec||1,f,again,on:false}},startTimer:n=>{const t=TIM[n];if(t){t.on=true;if(t.left<=0)t.left=t.sec}},stopTimer:n=>{if(TIM[n])TIM[n].on=false},
formatNumber:v=>(+v||0).toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:1}),formatTime:s=>{s=Math.max(0,Math.floor(s));const p=n=>String(n).padStart(2,'0');return(s>=3600?Math.floor(s/3600)+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)},
isServer:()=>false,isClient:()=>true,getFPS:()=>FPS,getMemoryUsage:()=>MEM,getObjectCount:()=>Object.keys(O).length});
return G}
const DEF={ach:{},pass:{},prod:{},rew:{},cat:[]},CB={ach:[],pass:[],prod:[],rew:[]},OWN={},HIST={},APPLIED={};
const keep=k=>SAVE[k]||(SAVE[k]={}),pid=()=>player.id||'eu',fire=(t,a)=>{for(const[w,f]of CB[t])run(w,f,a)};
const achInfo=id=>{const d=DEF.ach[id];if(!d)return null;const s=keep('_ach')[id]||{};return{id,name:d.name,desc:d.desc,goal:d.goal,progress:s.p||0,done:!!s.done}};
const popup=id=>{const d=DEF.ach[id];if(d)post({note:{t:'🏆 '+d.name,s:4}})};
const unlock=id=>{const d=DEF.ach[id];if(!d)return false;const s=keep('_ach')[id]||(keep('_ach')[id]={});if(s.done)return false;s.done=true;s.p=d.goal;dirty=1;popup(id);fire('ach',achInfo(id));return true};
const item=(kind,id)=>DEF[kind][id]||null,info=(kind,id)=>{const d=item(kind,id);return d&&{id,name:d.name,price:d.price,category:d.category}};
const define=(kind,id)=>{const d=DEF[kind][id];post({shopDef:{key:id,kind,name:d.name,price:d.price}})};
const create=(kind,id,o={})=>{id=String(id).slice(0,40);DEF[kind][id]={...o,name:String(o.name||id).slice(0,40),price:Math.max(0,Math.min(10000,Math.floor(+o.price||0)))};define(kind,id);return id};
const has=id=>!!OWN[pid()]?.has(id);
const benefit=id=>{const f=DEF.pass[id]?.benefit;if(f)run('gamepass '+id,f,player)};
const grant=id=>{const f=DEF.prod[id]?.grant;if(f)run('produto '+id,f,player)};
const prompt_=(kind,id)=>{if(item(kind,id)&&!(kind=='pass'&&has(id)))post({shopBuy:id})};
const reward=id=>{const d=DEF.rew[id];if(!d)return false;if(d.money)player.addMoney(d.money);if(d.item)addItem(d.item,1);post({note:{t:'🎁 '+d.name,s:4}});return true};
function purchases(list){if(!Array.isArray(list))return;HIST[pid()]=list;const own=OWN[pid()]=new Set(list.filter(x=>x.kind=='pass').map(x=>x.key)),done=APPLIED[pid()]||(APPLIED[pid()]=new Set()),got=keep('_got');
for(const x of list){if(x.kind=='pass'){if(!done.has(x.key)){done.add(x.key);benefit(x.key)}if(!got[x.id]){got[x.id]=1;dirty=1;fire('pass',info('pass',x.key))}}else if(!got[x.id]&&DEF.prod[x.key]){got[x.id]=1;dirty=1;grant(x.key);fire('prod',info('product'==x.kind?'prod':x.kind,x.key))}}}
function lib3(who,G){const on=t=>f=>CB[t].push([who,f]);Object.assign(G,{
createAchievement:(id,o={})=>{DEF.ach[id]={name:String(o.name||id),desc:String(o.desc||''),goal:Math.max(1,+o.goal||1)};post({hasAch:1});return id},
unlockAchievement:unlock,hasAchievement:id=>!!keep('_ach')[id]?.done,getAchievements:()=>Object.keys(DEF.ach).map(achInfo),getAchievementInfo:achInfo,
setAchievementProgress:(id,v)=>{const d=DEF.ach[id];if(!d)return false;const s=keep('_ach')[id]||(keep('_ach')[id]={});if(s.done)return true;s.p=Math.max(0,Math.min(d.goal,+v||0));dirty=1;if(s.p>=d.goal)unlock(id);return true},
getAchievementProgress:id=>keep('_ach')[id]?.p||0,resetAchievement:id=>{delete keep('_ach')[id];dirty=1},onAchievementUnlocked:on('ach'),showAchievementPopup:popup,
createGamepass:(id,o)=>create('pass',id,o),getGamepassInfo:id=>info('pass',id),hasGamepass:has,getGamepasses:()=>Object.keys(DEF.pass).map(id=>info('pass',id)),
promptGamepassPurchase:id=>prompt_('pass',id),onGamepassPurchased:on('pass'),grantGamepassBenefit:benefit,removeGamepassBenefit:id=>{const f=DEF.pass[id]?.remove;if(f)run('gamepass '+id,f,player)},
getGamepassPrice:id=>DEF.pass[id]?.price,showGamepassShop:()=>post({shopOpen:Object.keys(DEF.pass)}),
createProduct:(id,o)=>create('prod',id,o),getProductInfo:id=>info('prod',id),promptProductPurchase:id=>prompt_('prod',id),onProductPurchased:on('prod'),grantProduct:grant,
getPurchaseHistory:()=>(HIST[pid()]||[]).map(x=>({key:x.key,kind:x.kind,price:x.price})),createShopCategory:name=>{if(!DEF.cat.includes(name))DEF.cat.push(name);return name},
setProductPrice:(id,v)=>{const d=DEF.prod[id];if(!d)return false;d.price=Math.max(0,Math.min(10000,Math.floor(+v||0)));define('prod',id);return true},
createReward:(id,o={})=>{DEF.rew[id]={...o,name:String(o.name||id)};return id},setRewardCondition:(id,f)=>{if(DEF.rew[id])DEF.rew[id].condition=f},giveReward:reward,
hasClaimedReward:id=>!!keep('_rew')[id],claimReward:id=>{const d=DEF.rew[id];if(!d||keep('_rew')[id]||d.condition&&!d.condition(player))return false;keep('_rew')[id]=1;dirty=1;reward(id);fire('rew',{id,name:d.name});return true},onRewardClaimed:on('rew')})}
const INP={},MAPS={cur:null},CUT={},PERM={},VEH={},COL=[],EMIT={};CB.data=[];CB.saved=[];CB.ready=[];CB.map=[];CB.in0=[];CB.in1=[];CB.venter=[];CB.vexit=[];
const inp=()=>INP[pid()]||(INP[pid()]={keys:{},mouse:{x:0,y:0}}),K=k=>String(k).toLowerCase();
const onInput=m=>{if(m.inb){const k=K(m.inb.k),i=inp();if(!!i.keys[k]===!!m.inb.down)return;i.keys[k]=!!m.inb.down;fire(m.inb.down?'in0':'in1',k)}if(m.mouse)inp().mouse={x:+m.mouse.x||0,y:+m.mouse.y||0}};
const hits=(a,b)=>{const p=AABB(a),q=AABB(b);return[0,1,2].every(i=>p[i][0]<=q[i][1]+.1&&p[i][1]>=q[i][0]-.1)};
const touching=o=>Object.values(O).filter(x=>x!==o&&x.visible!==false&&hits(o,x));
const rayAll=(from,dir,max=50)=>{const s=Array.isArray(from)?from:[from.x,from.y,from.z],d=Array.isArray(dir)?dir:[dir.x,dir.y,dir.z],n=Math.hypot(...d)||1;return Object.values(O).map(o=>{if(o===from||o.visible===false)return;let a=0,b=max;const q=AABB(o);for(let i=0;i<3;i++){const v=d[i]/n;if(!v){if(s[i]<q[i][0]||s[i]>q[i][1])return}else{let t=(q[i][0]-s[i])/v,u=(q[i][1]-s[i])/v;if(t>u)[t,u]=[u,t];a=Math.max(a,t);b=Math.min(b,u);if(a>b)return}}return{object:o,distance:a}}).filter(Boolean).sort((a,b)=>a.distance-b.distance)};
const mapShow=(name,on)=>{for(const o of Object.values(O))if(String(o.name).startsWith(name+'_')){o.visible=on;o.collide=on}};
function lib4(me,who,G){const on=t=>f=>CB[t].push([who,f]);
const store=name=>{const k='ds_'+name;return{name,get:(key,def)=>keep(k)[key]??def,set:(key,v)=>{keep(k)[key]=v;dirty=1;return v},update:(key,f)=>{const v=f(keep(k)[key]);keep(k)[key]=v;dirty=1;return v},remove:key=>{delete keep(k)[key];dirty=1}}};
const prop=(o,k,v)=>{(o.ph||(o.ph={}))[k]=+v;post({phys:{id:o.id,k,v:+v}})};
const emit=(id,n=10)=>{const e=EMIT[id];if(e)post({fx:{id:e.obj.id,color:e.color,n:Math.min(60,n)}})};
const stopCut=()=>{CUT['t'+pid()]=(CUT['t'+pid()]||0)+1;post({camx:null})};
const leave=(v,p=player)=>{const s=VEH[v.id];if(!s||s.driver!==p.id)return;s.driver=null;p.setWalkSpeed?.(s.old);fire('vexit',v)};
const enter=(v,p=player)=>{const s=VEH[v.id];if(!s||s.driver)return false;s.driver=p.id||pid();s.old=player.speed||8;v.collide=false;player.setWalkSpeed(s.speed);fire('venter',v);return true};
Object.assign(G,{createDataStore:store,getDataStore:store,updateData:(n,key,f)=>store(n).update(key,f),onDataLoaded:on('data'),onDataSaved:on('saved'),setAutoSave:sec=>G.every(Math.max(5,+sec||30),()=>{dirty=1;flushSave()}),
getInput:()=>({...inp(),keys:Object.keys(inp().keys).filter(k=>inp().keys[k])}),isKeyDown:k=>!!inp().keys[K(k)],isKeyUp:k=>!inp().keys[K(k)],getMousePosition:()=>inp().mouse,setMouseVisible:v=>post({mouseVis:!!v}),onInputBegan:on('in0'),onInputEnded:on('in1'),vibrateController:(ms=200)=>post({vibrate:Math.min(2000,+ms||200)}),
                 loadMap:n=>{mapShow(n,true);MAPS.cur=n;fire('map',n)},unloadMap:n=>{mapShow(n||MAPS.cur,false);if(!n||n===MAPS.cur)MAPS.cur=null},getCurrentMap:()=>MAPS.cur,changeMap:n=>{if(MAPS.cur)mapShow(MAPS.cur,false);mapShow(n,true);MAPS.cur=n;fire('map',n)},onMapLoaded:on('map'),
loadAsset:n=>{CUT['a'+n]=1;return n},unloadAsset:n=>{delete CUT['a'+n];G.stopSound?.(n)},preloadAssets:(l,done)=>{for(const n of l||[])CUT['a'+n]=1;done?.()},
createVehicle:(obj=me,o={})=>{VEH[obj.id]={speed:+o.speed||20,driver:null,old:8,y:obj.y};obj.prompt('Dirigir / Sair',()=>VEH[obj.id].driver===pid()?leave(obj):enter(obj));G.every(.066,()=>{const d=VEH[obj.id].driver;if(!d)return;const q=d===pid()?pos:typeof CTX!='undefined'?CTX[d]?.pos:null;if(!q){VEH[obj.id].driver=null;return}obj.x=q.x;obj.z=q.z;obj.y=q.y+.3});return obj},
enterVehicle:enter,exitVehicle:leave,setVehicleSpeed:(v,n)=>{const s=VEH[v.id];if(!s)return;s.speed=Math.max(1,Math.min(60,+n||20));if(s.driver===pid())player.setWalkSpeed(s.speed)},getVehicleSpeed:v=>VEH[v.id]?.speed||0,setVehicleDriver:(v,p)=>p?enter(v,p):leave(v),onVehicleEntered:on('venter'),onVehicleExited:on('vexit'),
setMass:(o,v)=>prop(o,'mass',Math.max(.1,v)),getMass:o=>o.ph?.mass??1,setFriction:(o,v)=>prop(o,'friction',v),setBounciness:(o,v)=>prop(o,'bounce',Math.max(0,Math.min(1.5,v))),raycastAll:rayAll,getTouchingParts:(o=me)=>touching(o),
onCollisionEnter:(f,o=me)=>{const c={o,set:new Set(),a:f,b:null};COL.push(c);G.every(.1,()=>colTick(c,who))},onCollisionExit:(f,o=me)=>{const c={o,set:new Set(),a:null,b:f};COL.push(c);G.every(.1,()=>colTick(c,who))},
getWorkspace:()=>({find:G.find,spawn:G.spawn,getParts:()=>Object.values(O),raycast:rayAll}),getPlayersService:()=>({getPlayers:G.getPlayers,getClosestPlayer:G.getClosestPlayer,onPlayerJoin:G.onPlayerJoin,onPlayerLeave:G.onPlayerLeave}),getPhysicsService:()=>({setMass:G.setMass,setGravity:G.setGravity,raycastAll:rayAll,getTouchingParts:touching}),getAudioService:()=>({play:G.playSound,stop:G.stopSound,music:G.playMusic}),getLightingService:()=>({setTime:G.setTime,setWeather:G.setWeather}),getStorageService:()=>({save:G.saveData,load:G.loadData,getDataStore:store}),getNetworkService:()=>({send:G.sendMessage,broadcast:G.broadcast,onMessage:G.onMessage}),
createCutscene:(n,steps)=>{CUT['c'+n]=steps;return n},playCutscene:n=>{const steps=CUT['c'+n];if(!steps)return false;stopCut();const t=CUT['t'+pid()];let i=0;const next=()=>{if(CUT['t'+pid()]!==t)return;const s=steps[i++];if(!s)return post({camx:null});post({camx:{pos:s.pos,look:s.look,rot:s.rot}});G.wait(s.time||2,next)};next();return true},skipCutscene:stopCut,
setCameraPosition:(x,y,z)=>post({camx:{pos:[+x,+y,+z]}}),setCameraRotation:(x,y,z)=>post({camx:{rot:[+x,+y,+z]}}),
createParticleEmitter:(obj=me,o={})=>{const id='e'+Object.keys(EMIT).length;EMIT[id]={obj,color:o.color||'#ffd32a',rate:+o.rate||0,acc:0};G.every(.25,()=>{const e=EMIT[id];e.acc+=e.rate/4;const n=Math.floor(e.acc);if(n){e.acc-=n;emit(id,n)}});return id},setParticleRate:(id,r)=>{if(EMIT[id])EMIT[id].rate=Math.max(0,Math.min(100,+r||0))},emitParticles:emit,
validateRequest:(v,r={})=>(!r.type||typeof v===r.type)&&(typeof v!='number'||Number.isFinite(v)&&v>=(r.min??-Infinity)&&v<=(r.max??Infinity))&&(typeof v!='string'||v.length<=(r.maxLength??200)),
setPermission:(n,v=true,p=player)=>{PERM[(p.id||pid())+':'+n]=!!v},checkPermission:(n,p=player)=>!!PERM[(p.id||pid())+':'+n],getServerTime:()=>Date.now(),onServerReady:on('ready'),getGameVersion:()=>META.version,getServerRegion:()=>META.region})}
const META={version:1,region:'local'};
const colTick=(c,who)=>{const now=new Set(touching(c.o));if(c.a)for(const x of now)if(!c.set.has(x))run(who,c.a,x);if(c.b)for(const x of c.set)if(!now.has(x))run(who,c.b,x);c.set=now};
const build=d=>props(more(api(d)));
const api=o=>Object.defineProperties(o,{moveTo:{value:(x,y,z,v=4,done)=>{MOV[o.id]={x,y,z,v,done};delete FOL[o.id]}},stop:{value:()=>{delete MOV[o.id];delete CHASE[o.id];delete PAT[o.id];delete FOL[o.id]}},
follow:{value:(t=true,v)=>{delete MOV[o.id];delete FOL[o.id];delete CHASE[o.id];if(t===true){FOL[o.id]=1;o.collide=false}else if(t)CHASE[o.id]={t,v}}},destroy:{value:()=>{if(!O[o.id])return;for(const[n,f]of DIE[o.id]||[])run(n,f,o);for(const t of[CHASE,PAT,HOP,KID,DIE])delete t[o.id];for(const t of[O,last,MOV,FOL,USE,ev.touch,ev.click])delete t[o.id];post({destroy:o.id})}},
onTouch:{value:f=>{(ev.touch[o.id]=ev.touch[o.id]||[]).push([o.name,f]);post({touchable:o.id})}},onClick:{value:f=>{(ev.click[o.id]=ev.click[o.id]||[]).push([o.name,f])}},
prompt:{value:(text,f,hold)=>{if(text==null)delete USE[o.id];else USE[o.id]=[o.name,f];post({prompt:{id:o.id,text,hold}})}}});
const spawn=(name,x,y,z)=>{let t=TPL_[name];const type=name==='Part'?'Block':name,fresh=!t&&types[type];if(fresh)t={type,name,color:types[type],ry:0,collide:true,transparency:0};if(!t)throw Error('Não achei o modelo '+name);if(Object.keys(O).length>400)throw Error('Objetos demais');const o=build({...t,id:'c'+(++num),visible:true});o.x=+x||0;o.y=+y||0;o.z=+z||0;O[o.id]=o;post({spawn:{id:o.id,from:t.id,type:fresh?type:null}});return o};
const flushSave=()=>{if(dirty){dirty=0;post({save:SAVE});for(const[w,f]of CB.saved)run(w,f)}};
const CTX={};let cur=null;const PK=['health','maxHealth','money','score','invulnerable','team','id','name','speed','jump'];
const emit=()=>{const c=CTX[cur];if(!c)return;flushSave();const j=JSON.stringify(player);if(j!=c.pl){c.pl=j;post({player:JSON.parse(j)})}};
function use(id){if(id===cur||!CTX[id])return;const old=CTX[cur];if(old){emit();for(const k of PK)old.p[k]=player[k];Object.assign(old.pos,pos);old.save=SAVE}
cur=id;const c=CTX[id];Object.assign(player,c.p);Object.assign(pos,c.pos);SAVE=c.save;TEAM=c.p.team||null;PEERS=Object.keys(CTX).filter(k=>k!==id).map(k=>({id:k,name:CTX[k].p.name,...CTX[k].pos}));post({ctx:id})}
const near=o=>{let best,d=Infinity;for(const k in CTX){const q=k===cur?pos:CTX[k].pos,v=Math.hypot(q.x-o.x,q.z-o.z);if(v<d){d=v;best=k}}if(best)use(best)};
function join(j){const save=j.save||{};CTX[j.id]={p:{health:100,maxHealth:100,money:+save._money||0,score:0,invulnerable:0,team:null,id:j.id,name:j.name,speed:j.player.speed,jump:j.player.jump},pos:{...j.pos},save}}
onmessage=({data:m})=>{if(m.join&&!m.objs){join(m.join);use(m.join.id);for(const[n,f]of ev.spawn||[])run(n,f,player);for(const[n,f]of JOIN)run(n,f,player);fire('data');emit();return}
if(m.leave){if(cur===m.leave)cur=null;delete CTX[m.leave];const k=Object.keys(CTX)[0];if(k){use(k);for(const[n,f]of LEFT)run(n,f,{id:m.leave})}return}
if(m.who){use(m.who);if(m.pos)Object.assign(CTX[m.who].pos,m.pos)}
if(m.pos)Object.assign(pos,m.pos);if(m.objs){Object.assign(player,m.player);for(const c of['kill','win','addScore','checkpoint','launch'])player[c]=v=>post({cmd:c,v});pl=JSON.stringify(player);for(const e of m.ui){U[e.name]={name:e.name,text:e.text,value:e.value};ul[e.name]=JSON.stringify(U[e.name])}for(const o of m.objs){O[o.id]=build({...o});delete O[o.id].scripts;TPL_[o.name]={...O[o.id]};last[o.id]=JSON.stringify(O[o.id])}SAVE=m.save||{};player.money=+SAVE._money||0;const money=v=>{player.money=Math.max(0,player.money+v);SAVE._money=player.money;dirty=1};player.addMoney=v=>money(+v||0);player.spend=v=>{v=Math.abs(+v||0);if(player.money<v)return false;money(-v);return true};Object.defineProperty(player,'position',{value:pos});let n=0;
types=m.types||{};DIM=m.dims||{};player.health=100;player.id=m.myId;player.name=m.myName;
player.maxHealth=100;player.invulnerable=0;player.score=0;const die=()=>{if(player.invulnerable>0)return;post({cmd:'kill'});player.health=player.maxHealth;for(const[n,f]of ev.death||[])run(n,f,player);for(const[n,f]of ev.spawn||[])run(n,f,player)};
Object.assign(player,{isA:t=>t=='Player',getPosition:()=>P3(pos),setPosition:(x,y,z)=>post({tp:V(x,y,z)}),respawn:()=>post({cmd:'respawn'}),playAnimation:n=>post({anim:String(n)}),setAnimation:n=>post({anim:String(n)}),attack:(t,d)=>attack(player,t,d),
kill:die,isPlayer:()=>true,damage:v=>hurt(+v||0),heal:v=>hurt(-(+v||0)),setHealth:v=>hurt(player.health-(+v||0)),kick:t=>post({kick:String(t||'Você foi removido da partida')}),
                      setWalkSpeed:v=>{player.speed=+v},setJumpPower:v=>{player.jump=+v},teleport:(x,y,z)=>post({tp:[+x||0,+y||0,+z||0]}),applyForce:(x,y)=>post({cmd:'launch',v:+y||12})});
const AF=Object.getPrototypeOf(async()=>{}).constructor,find=name=>Object.values(O).find(x=>x.name==name)||null;
const timer=(sec,f,once)=>TIMERS.push({t:sec,sec,f,once,who:cur});
join(m.join);cur=m.join.id;CTX[cur].save=SAVE;
for(const o of m.objs)for(const sc of o.scripts){const me=O[o.id],who=o.name+'/'+sc.name,add=(k,f)=>(ev[k]=ev[k]||[]).push([who,f]),on=(k,f)=>(ev[k][o.id]=ev[k][o.id]||[]).push([who,f]);
const near_=f=>(...a)=>{near(me);return f(...a)};const G={obj:me,spawn,destroy:x=>(x||me).destroy(),clone:x=>(x||me).clone(),find,getObject:find,
moveTo:(x,y,z,v)=>me.moveTo(x,y,z,v||me.speed||4),follow:(t,v)=>me.follow(t,v),teleport:(x,y,z)=>me.teleport(x,y,z),rotate:d=>me.rotate(d),jump:()=>post({cmd:'launch',v:player.jump}),stop:()=>me.stop(),lookAt:t=>me.lookAt(t),setSpeed:v=>me.setSpeed(v),patrol:(p,v)=>me.patrol(p,v),
player,getPlayer:()=>player,getClosestPlayer:()=>player,getCharacter:()=>player,setHealth:v=>player.setHealth(v),damage:v=>player.damage(v),heal:v=>player.heal(v),kick:t=>player.kick(t),setWalkSpeed:v=>player.setWalkSpeed(v),setJumpPower:v=>player.setJumpPower(v),
onStart:f=>add('start',f),onUpdate:f=>add('update',near_(f)),onSpawn:f=>add('spawn',f),onDeath:f=>add('death',f),onTouch:f=>on('touch',f),onCollision:f=>on('touch',f),onClick:f=>on('click',f),onDestroy:f=>me.onDestroy(f),
onKeyPress:(k,f)=>{const n=String(k).toLowerCase();(KEYS[n]=KEYS[n]||[]).push([who,f])},onButton:(n,f)=>{(ev.btn[n]=ev.btn[n]||[]).push([who,f])},
playSound:n=>post({play:String(n)}),stopSound:n=>post({stop:String(n)}),playMusic:n=>post({music:String(n)}),showMessage:msg,
ui:n=>U[n],showGUI:n=>post({gui:{n:n==null?null:String(n),show:true}}),hideGUI:n=>post({gui:{n:n==null?null:String(n),show:false}}),setText:(n,t)=>{if(U[n])U[n].text=String(t)},
setVisible:(t,v)=>{const x=typeof t=='string'?find(t):t;if(x)x.visible=!!v;else post({gui:{n:String(t),show:!!v}})},
setGravity:v=>post({world:{grav:+v}}),setTime:v=>post({world:{hour:+v}}),setWeather:v=>post({world:{weather:String(v).toLowerCase()}}),setColor:(x,c)=>c===undefined?me.setColor(x):x.setColor(c),
setMaterial:(x,v)=>v===undefined?me.setMaterial(x):x.setMaterial(v),setAnchored:(x,v)=>v===undefined?me.setAnchored(x):x.setAnchored(v),setCollision:(x,v)=>v===undefined?me.setCollision(x):x.setCollision(v),applyForce:(x,y,z)=>me.applyForce(x,y,z),
wait:(sec,f)=>f?timer(+sec||.03,f,true):new Promise(done=>timer(+sec||.03,done,true)),every:(sec,f)=>timer(Math.max(.03,+sec||1),near_(f)),loop:(f,sec)=>timer(Math.max(.03,+sec||.03),near_(f)),repeat:(n,f)=>{for(let i=0;i<Math.min(1000,n);i++)f(i)},
random:(a=1,b)=>b===undefined?(Number.isInteger(a)&&a>1?1+Math.floor(Math.random()*a):Math.random()*a):Number.isInteger(a)&&Number.isInteger(b)?a+Math.floor(Math.random()*(b-a+1)):a+Math.random()*(b-a),
print:(...a)=>{if(n++<200)post({log:a.join(' ')})},getValue:k=>VAL[k],setValue:(k,v)=>{VAL[k]=v},save:(k,v)=>{SAVE[k]=v;dirty=1},load:k=>SAVE[k]};Object.assign(G,lib(me,who));lib2(me,who,G);lib3(who,G);lib4(me,who,G);
try{new AF(...Object.keys(G),'{'+sc.code+'\n}')(...Object.values(G)).catch(e=>post({err:who+': '+e.message}))}catch(e){post({err:who+': '+e.message})}}
player.addScore=v=>{player.score+=+v||1;post({score:player.score})};for(const o of Object.values(O))HOME[o.id]=P3(o);for(const[n3,f]of ev.spawn||[])run(n3,f,player);
for(const[n2,f]of ev.start)run(n2,f)}
if(m.purchases)purchases(m.purchases);if(m.btn=='__achs')post({achList:Object.keys(DEF.ach).map(achInfo)});if(m.objs){if(m.meta)Object.assign(META,m.meta);post({shopReady:1});fire('data');fire('ready')}onInput(m);
if(m.input&&U[m.input[0]]===undefined)U[m.input[0]]={name:m.input[0]};if(m.input){U[m.input[0]].text=m.input[1];for(const[n,f]of ev.btn['txt:'+m.input[0]]||[])run(n,f,m.input[1])}
if(m.key)for(const[n,f]of KEYS[m.key]||[])run(n,f,m.key);
if(m.dt){extraTick(m);FPS=m.fps||60;MEM=m.mem||0;if(player.invulnerable>0)player.invulnerable-=m.dt;animTick(m.dt);for(const[n,f]of ev.update)run(n,f,m.dt);
for(const t of TIMERS.slice()){t.t-=m.dt;if(t.t>0)continue;if(t.once)TIMERS.splice(TIMERS.indexOf(t),1);else t.t=t.sec;use(t.who);run('timer',t.f)}
const go=(o,a,v)=>{const dx=a.x-o.x,dz=a.z-o.z,dy=a.y-o.y,d=Math.hypot(dx,dy,dz),k=d?Math.min(1,v*m.dt/d):1;o.x+=dx*k;o.y+=dy*k;o.z+=dz*k;if(Math.hypot(dx,dz)>.01)o.ry=Math.atan2(dx,dz);return k==1};
for(const id in CHASE){const o=O[id],c=CHASE[id],a=where(c.t);if(o&&a&&Math.hypot(a.x-o.x,a.z-o.z)>2)go(o,{x:a.x,y:o.y,z:a.z},c.v||o.speed||6)}
for(const id in PAT){const o=O[id],q=PAT[id],n=o&&q.points[q.i%q.points.length];if(!n)continue;const a=Array.isArray(n)?{x:n[0],y:n[1],z:n[2]}:n;if(go(o,a,q.v||o.speed||4))q.i++}
for(const id in HOP){const o=O[id],j=HOP[id];if(!o){delete HOP[id];continue}j.v-=32*m.dt;o.y+=j.v*m.dt;if(o.y<=j.base){o.y=j.base;delete HOP[id]}}for(const id in MOV){const o=O[id],t=MOV[id],dx=t.x-o.x,dy=t.y-o.y,dz=t.z-o.z,d=Math.hypot(dx,dy,dz),k=d?Math.min(1,t.v*m.dt/d):1;o.x+=dx*k;o.y+=dy*k;o.z+=dz*k;if(d)o.ry=Math.atan2(dx,dz);if(k==1){delete MOV[id];if(t.done)run(o.name,t.done)}}for(const id in FOL){const o=O[id];o.x=pos.x;o.y=pos.y+3.4;o.z=pos.z}
for(const id in KID){const o=O[id],k=KID[id],q=O[k.id];if(!o||!q){delete KID[id];continue}o.x+=q.x-k.x;o.y+=q.y-k.y;o.z+=q.z-k.z;k.x=q.x;k.y=q.y;k.z=q.z}}if(m.use&&USE[m.use])run(...USE[m.use]);if(m.touch)for(const[n,f]of ev.touch[m.touch]||[])run(n,f,player);if(m.click)for(const[n,f]of ev.click[m.click]||[])run(n,f);
if(m.btn)for(const[n,f]of ev.btn[m.btn]||[])run(n,f);const uc=[];for(const k in U){const j=JSON.stringify(U[k]);if(j!=ul[k]){ul[k]=j;uc.push(U[k])}}emit();if(uc.length)post({uc});const ch=[];for(const id in O){const j=JSON.stringify(O[id]);if(j!=last[id]){last[id]=j;ch.push(O[id])}}flushSave();post({ch,done:!!(m.dt||m.objs)})}}
