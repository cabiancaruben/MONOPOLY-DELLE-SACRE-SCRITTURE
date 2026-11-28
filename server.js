const express=require('express'),http=require('http'),{Server}=require('socket.io'),C=require('./config');
const app=express();app.get('/',(q,s)=>s.sendFile(__dirname+'/index.html'));app.use('/img',express.static(__dirname+'/img'));
const srv=http.createServer(app),io=new Server(srv),rooms={},B=C.board;
const rnd=n=>Math.floor(Math.random()*n),L=n=>n+' λ';
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const COL=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#e67e22'];
const grp=g=>B.flatMap((s,i)=>s.g===g?[i]:[]);
const full=(r,o,g)=>grp(g).every(i=>r.own[i]?.o===o);
const log=(r,t)=>{r.log.push(t);r.log=r.log.slice(-30)};
const cur=r=>r.players[r.turn];

function rent(r,pos,sum){
 const s=B[pos],o=r.own[pos];if(!o||o.m)return 0;
 if(s.k==='prop')return o.h?s.r[o.h]:s.r[0]*(full(r,o.o,s.g)?2:1);
 const n=Object.entries(r.own).filter(([i,w])=>w.o===o.o&&B[i].k===s.k).length;
 return s.k==='station'?25*2**(n-1):sum*(n>1?10:4);
}
function pay(r,pi,amt,to){
 const p=r.players[pi];p.money-=amt;if(to!=null)r.players[to].money+=amt;
 if(p.money<0){r.phase='debt';r.debtTo=to;log(r,p.name+' è in debito: ipoteca o vende, altrimenti bancarotta')}
}
function goTo(r,pi,to,bonus){
 const p=r.players[pi];
 if(to<p.pos){const b=bonus??C.salary;p.money+=b;log(r,`${p.name} passa dall'Eden e ritira ${L(b)}`)}
 p.pos=to;land(r,pi);
}
function jail(r,pi){const p=r.players[pi];p.pos=10;p.jail=3;r.again=false;r.phase='end';log(r,p.name+' va in prigione')}
function land(r,pi){
 const p=r.players[pi],s=B[p.pos];r.phase='end';
 if(['prop','station','util'].includes(s.k)){
  const o=r.own[p.pos];
  if(!o){if(p.money>=s.p)r.phase='buy';else log(r,`${p.name} non può permettersi ${s.n}`)}
  else if(o.o!==pi&&!o.m){const a=rent(r,p.pos,r.dice[0]+r.dice[1]);log(r,`${p.name} paga ${L(a)} a ${r.players[o.o].name} (${s.n})`);pay(r,pi,a,o.o)}
 }else if(s.k==='tax'){log(r,`${p.name} paga ${L(s.amt)}: ${s.n}`);pay(r,pi,s.amt,null)}
 else if(s.k==='gojail')jail(r,pi);
 else if(s.k==='chance'||s.k==='chest')draw(r,pi,s.k);
}
function draw(r,pi,k){
 const d=r.decks[k],i=d.shift(),c=C.cards[k][i],p=r.players[pi];
 r.card={k,t:c.t,who:p.name};log(r,`${p.name} pesca ${k==='chance'?'Imprevisti':'Probabilità'}`);
 if(c.a==='free'){p.fk.push(k);p.free++;return}
 d.push(i);
 if(c.a==='go')return goTo(r,pi,c.to,c.bonus);
 if(c.a==='back'){p.pos=(p.pos+40-c.n)%40;return land(r,pi)}
 if(c.a==='jail')return jail(r,pi);
 if(c.a==='get'){p.money+=c.n;return}
 if(c.a==='pay')return pay(r,pi,c.n,null);
 if(c.a==='each'){let t=0;r.players.forEach((q,j)=>{if(j!==pi&&q.alive){q.money+=c.n;t+=c.n}});return pay(r,pi,t,null)}
 if(c.a==='repair'){let t=0;for(const o of Object.values(r.own))if(o.o===pi)t+=o.h===5?c.H:o.h*c.h;return pay(r,pi,t,null)}
}
function roll(r){
 const p=cur(r),a=1+rnd(6),b=1+rnd(6),dbl=a===b;r.dice=[a,b];r.card=null;
 log(r,`${p.name} tira ${a}+${b}`);
 if(p.jail){
  if(dbl){p.jail=0;r.again=false;log(r,'doppio: esce di prigione')}
  else if(--p.jail>0){r.phase='end';return}
  else{p.jail=0;p.money-=C.jailFine;log(r,'paga la cauzione di '+L(C.jailFine))}
 }else if(dbl){if(++r.dbl===3){log(r,'tre doppi di fila!');return jail(r,r.turn)}r.again=true}
 else{r.again=false;r.dbl=0}
 goTo(r,r.turn,(p.pos+a+b)%40);
 if(p.money<0&&r.phase!=='debt'){r.phase='debt';r.debtTo=null}
}
function next(r){r.again=false;r.dbl=0;do r.turn=(r.turn+1)%r.players.length;while(!cur(r).alive);r.phase='roll';r.card=null}
function bust(r){
 const pi=r.turn,p=cur(r),to=r.debtTo;p.alive=false;log(r,p.name+' è in bancarotta!');
 for(const[i,o]of Object.entries(r.own))if(o.o===pi){if(to!=null){o.o=to;o.h=0}else delete r.own[i]}
 if(to!=null){const q=r.players[to];q.free+=p.free;q.fk.push(...p.fk)}
 p.money=0;p.free=0;r.trade=null;
 const al=r.players.filter(x=>x.alive);
 if(al.length===1){r.winner=al[0].name;r.phase='over';log(r,al[0].name+' ha vinto!');return}
 next(r);
}
function prop(r,pi,a,pos){
 const s=B[pos],o=r.own[pos],p=r.players[pi];if(!o||o.o!==pi)return;
 const G=s.g?grp(s.g):[],hs=G.map(i=>r.own[i]?.h||0);
 if(a==='build'){if(s.k!=='prop'||!full(r,pi,s.g)||G.some(i=>r.own[i].m)||o.h>=5||o.h>Math.min(...hs)||p.money<s.h)return;p.money-=s.h;o.h++}
 else if(a==='sell'){if(!o.h||o.h<Math.max(...hs))return;o.h--;p.money+=s.h/2}
 else if(a==='mort'){if(o.m||hs.some(h=>h>0))return;o.m=true;p.money+=s.p/2}
 else if(a==='unmort'){const c=Math.ceil(s.p/2*1.1);if(!o.m||p.money<c)return;o.m=false;p.money-=c}
}
function trade(r,me,a,m){
 const T=r.trade;
 if(a==='trej'){if(T&&(T.to===me||T.from===me)){log(r,T.from===me?'Offerta annullata':r.players[me].name+' rifiuta lo scambio');r.trade=null}return}
 const ok=(pi,i)=>{const o=r.own[i];return o&&o.o===pi&&!(B[i].g&&grp(B[i].g).some(j=>r.own[j]?.h))};
 const valid=t=>{const X=r.players[t.from],Y=r.players[t.to];return X.alive&&Y.alive&&X.money>=t.gm&&Y.money>=t.rm&&t.gp.every(i=>ok(t.from,i))&&t.rp.every(i=>ok(t.to,i))&&(t.gm||t.rm||t.gp.length||t.rp.length)};
 if(a==='trade'){
  if(T)return;
  const n=x=>Math.max(0,Math.floor(+x)||0),ar=x=>Array.isArray(x)?x.map(Number).filter(Number.isInteger):[];
  const t={from:me,to:+m.to,gm:n(m.gm),rm:n(m.rm),gp:ar(m.gp),rp:ar(m.rp)};
  if(t.to===me||!r.players[t.to]||!valid(t))return;
  r.trade=t;log(r,`${r.players[me].name} propone uno scambio a ${r.players[t.to].name}`);
 }else if(a==='tacc'){
  if(!T||T.to!==me)return;
  if(valid(T)){const X=r.players[T.from],Y=r.players[T.to];X.money+=T.rm-T.gm;Y.money+=T.gm-T.rm;T.gp.forEach(i=>r.own[i].o=T.to);T.rp.forEach(i=>r.own[i].o=T.from);log(r,`Scambio concluso: ${X.name} ⇄ ${Y.name}`)}
  else log(r,'Scambio non più valido');
  r.trade=null;
 }
}
const send=r=>io.to(r.code).emit('state',{...r,players:r.players.map(({token,...q})=>q),decks:undefined,debtTo:undefined});

io.on('connection',s=>{
 let r,me;
 s.on('join',({code,name,token,create})=>{
  name=String(name||'').trim().slice(0,14)||'Giocatore';
  if(create){code=Math.random().toString(36).slice(2,6).toUpperCase();rooms[code]={code,players:[],own:{},turn:0,phase:'lobby',dice:[0,0],log:[],started:false,dbl:0}}
  r=rooms[String(code).toUpperCase()];if(!r)return s.emit('err','Stanza non trovata');
  me=r.players.findIndex(p=>p.token===token);
  if(me<0){
   if(r.started||r.players.length>=6)return s.emit('err','Partita piena o già iniziata');
   me=r.players.push({token,name,color:COL[r.players.length],pos:0,money:C.startMoney,jail:0,free:0,fk:[],alive:true})-1;
  }
  s.join(r.code);s.emit('joined',{me,code:r.code,cfg:{board:B,colors:C.colors}});send(r);
 });
 s.on('act',({a,pos,m})=>{
  if(!r)return;const p=r.players[me];
  if(a==='start'){
   if(me!==0||r.started||r.players.length<2)return;
   r.started=true;r.phase='roll';
   r.decks={chance:shuf(C.cards.chance.map((_,i)=>i)),chest:shuf(C.cards.chest.map((_,i)=>i))};
   log(r,'Si parte!');
  }else if(['trade','tacc','trej'].includes(a)){if(r.started&&r.phase!=='over')trade(r,me,a,m||{})
  }else if(r.started&&r.turn===me&&r.phase!=='over'){
   const ph=r.phase;
   if(a==='roll'&&ph==='roll')roll(r);
   else if(a==='buy'&&ph==='buy'){const q=B[p.pos];p.money-=q.p;r.own[p.pos]={o:me,h:0,m:false};log(r,`${p.name} compra ${q.n} per ${L(q.p)}`);r.phase='end'}
   else if(a==='skip'&&ph==='buy')r.phase='end';
   else if(a==='end'&&ph==='end'){if(r.again&&!p.jail){r.again=false;r.phase='roll'}else next(r)}
   else if(a==='bail'&&ph==='roll'&&p.jail&&p.money>=C.jailFine){p.money-=C.jailFine;p.jail=0;log(r,p.name+' paga la cauzione')}
   else if(a==='card'&&ph==='roll'&&p.jail&&p.free){p.free--;p.jail=0;const k=p.fk.pop();r.decks[k].push(C.cards[k].findIndex(c=>c.a==='free'));log(r,p.name+' usa la carta "esci di prigione"')}
   else if(a==='bust'&&ph==='debt')bust(r);
   else if(ph!=='buy'&&['build','sell','mort','unmort'].includes(a))prop(r,me,a,pos);
  }
  if(r.started&&r.phase==='debt'&&cur(r).money>=0)r.phase='end';
  send(r);
 });
});
srv.listen(process.env.PORT||3000,()=>console.log('Server avviato'));
