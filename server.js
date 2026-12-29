const http=require('http'),fs=require('fs'),ivm=require('isolated-vm'),{WebSocketServer}=require('ws');
const URL_=process.env.SUPABASE_URL||'https://tbhypkwbosoxjmnvyznq.supabase.co',KEY=process.env.SUPABASE_KEY||'sb_publishable_xAI5YNrBpTu_aZG9yupjTg_dvfsLDmW';
const ENGINE=fs.readFileSync(__dirname+'/engine.js','utf8'),rooms=new Map();
const SHARED=['ch','spawn','destroy','material','anchor','bubble','force','vel','boom','prompt','touchable','world','uiNew','uiSet','shopDef','hasAch','phys','fx'];
const sales=(game,token)=>api('/rest/v1/game_sales?select=id,key,kind,price&game=eq.'+encodeURIComponent(game),token);
const tx=(c,m)=>c&&c.ws.readyState===1&&c.ws.send(JSON.stringify(m));
async function api(path,token,body){const r=await fetch(URL_+path,{method:body?'POST':'GET',headers:{apikey:KEY,authorization:'Bearer '+token,'content-type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error('Supabase recusou ('+r.status+')');return r.json()}
function createRoom(key){
 const room={players:new Map(),log:[],state:new Map(),target:null,iso:new ivm.Isolate({memoryLimit:64}),last:Date.now()};
 const ctx=room.iso.createContextSync();
 ctx.global.setSync('_post',new ivm.Callback(s=>{const m=JSON.parse(s);
  if(m.ctx!==undefined){room.target=m.ctx;return}
  if(m.net){for(const[id,c]of room.players)if(id!==room.target)c.inbox.push({...m.net,from:room.target,name:room.players.get(room.target)?.name});return}
  if(m.ch){for(const o of m.ch)room.state.set(o.id,o);if(!m.ch.length&&!m.done)return}
  if(SHARED.some(k=>k in m)){if(!m.ch&&!m.boom&&!m.vel&&!m.force&&room.log.length<3000)room.log.push(m);for(const c of room.players.values())tx(c,m)}
  else tx(room.players.get(room.target),m)}));
 ctx.evalSync('var self={postMessage:m=>_post(JSON.stringify(m))},onmessage;'+ENGINE+';WORK()',{timeout:1000});
 room.send=d=>{try{ctx.evalClosureSync('onmessage({data:JSON.parse($0)})',[JSON.stringify(d)],{timeout:500})}catch(e){for(const c of room.players.values()){tx(c,{err:'Servidor parou os scripts: '+e.message});c.ws.close()}close(key,room)}};
 room.timer=setInterval(()=>{const now=Date.now(),dt=Math.min(.2,(now-room.last)/1000);room.last=now;
  for(const[id,c]of room.players)if(c.inbox.length)room.send({who:id,inbox:c.inbox.splice(0)});
  if(rooms.get(key)===room)room.send({dt})},66);
 rooms.set(key,room);return room}
function close(key,room){if(rooms.get(key)!==room)return;rooms.delete(key);clearInterval(room.timer);room.iso.dispose()}
const web=http.createServer((q,r)=>r.end('Servidor de scripts no ar. Salas: '+rooms.size));
new WebSocketServer({server:web,maxPayload:2e6}).on('connection',ws=>{
 let room,key,id,joining=false,count=0,gid,tok;const load=async()=>{try{const list=await sales(gid,tok);if(rooms.get(key)===room&&room.players.get(id)?.ws===ws)room.send({who:id,purchases:list})}catch(e){}};const reset=setInterval(()=>count=0,1000);
 ws.on('message',async raw=>{if(++count>120)return;
  try{const m=JSON.parse(raw);
   if(m.join&&!joining){joining=true;const{game,server,token,init}=m.join;
    const user=await api('/auth/v1/user',token);let g=await api('/rest/v1/rpc/get_game',token,{gid:game});if(Array.isArray(g))g=g[0];
    if(!g?.data?.objs)throw Error('Jogo não encontrado');if(ws.readyState!==1)return;
    id=user.id;key=game+':'+(Number(server)||0);
    /* os scripts vêm sempre do banco, nunca do celular */
    const code=new Map(g.data.objs.map(o=>[String(o.id),o.scripts||(o.script?[{name:'Script 1',code:o.script}]:[])]));
    room=rooms.get(key);const first=!room;if(first){if(rooms.size>=20)throw Error('Servidor cheio');room=createRoom(key)}
    room.players.get(id)?.ws.close();const name=String(init.myName||'Jogador').slice(0,24),c={ws,name,inbox:[]};room.players.set(id,c);
    for(const x of room.log)tx(c,x);if(room.state.size)tx(c,{ch:[...room.state.values()]});
    const me={id,name,save:init.save||{},pos:init.pos||{x:0,y:1,z:0},player:init.player||{}};
    if(first)room.send({...init,myId:id,myName:name,meta:{...init.meta,region:process.env.REGION||'não informado'},join:me,objs:init.objs.map(o=>({...o,scripts:code.get(String(o.id))||[]}))});else room.send({join:me});
    gid=game;tok=token;load();return}
   if(!room||room.players.get(id)?.ws!==ws)return;
   if(m.bought){if(m.token)tok=m.token;load();return}
   const d={who:id};for(const k of['pos','touch','click','use','btn','key','input','inb','mouse'])if(m[k]!==undefined)d[k]=m[k];room.send(d)
  }catch(e){tx({ws},{err:e.message});ws.close()}});
 ws.on('close',()=>{clearInterval(reset);if(!room||room.players.get(id)?.ws!==ws)return;room.players.delete(id);if(!room.players.size)close(key,room);else if(rooms.get(key)===room)room.send({leave:id})})});
web.listen(process.env.PORT||8080);
