function act(s,i,a,x){
 const log=(t,p=-1)=>{s.m.push([p,t,Date.now()]);s.m=s.m.slice(-80)}
 if(a==='say'&&typeof x==='string'&&x.trim())log(x.slice(0,500),i)
 if(a==='start'&&[0,1,2].includes(x)&&(!s.g||s.g.end)){
 s.g={k:x,b:Array([9,42,2][x]).fill(null),turn:i};log(s.n[i]+' started '+['Tic Tac Toe','Four in a Row','Rock Paper Scissors'][x])}
 let g=s.g
 if(!g||g.end)return
 if(a==='stop'){s.g=null;log('Game closed');return}
 if(a!=='move'||!Number.isInteger(x)||x<0)return
 let {k,b,turn}=g,w
 if(k===2){
 if(x>2||b[i]!=null)return
 b[i]=x
 if(b.includes(null))return
 w=b[0]===b[1]?-1:(b[0]-b[1]+3)%3===1?0:1
 }else{
 if(turn!==i||x> (k?6:8))return
 if(k)while(x<35&&b[x+7]===null)x+=7
 if(b[x]!==null)return
 b[x]=i;g.turn=1-i
 let d=k?7:3
 for(let [h,v] of [[1,0],[0,1],[1,1],[1,-1]]){
 let count=1
 for(let sign of [-1,1])for(let j=1;j<=3;j++){
 let c=x%d+sign*j*h,r=Math.floor(x/d)+sign*j*v
 if(c<0||c>=d||b[r*d+c]!==i)break
 count++}
 if(count>=3+k)w=i}
 if(w==null&&b.includes(null))return
 w??=-1}
 g.end=w<0?'Draw!':s.n[w]+' wins!'
 log(g.end)
}
export default {async fetch(req,env){
 if(req.method==='GET')return new Response(page,{headers:{'content-type':'text/html;charset=utf-8'}})
 if(req.headers.get('content-type')!=='application/json')return new Response('',{status:400})
 let {id,key,a,x}=await req.json(),db=env.DB
 const err=e=>Response.json({e})
 if(![id,key].every(z=>typeof z==='string'&&/^[a-f0-9-]{36}$/.test(z)))return err('Invalid link')
 for(let j=0;j<5;j++){
 let row=await db.prepare('SELECT * FROM rooms WHERE id=?').bind(id).first()
 if(!row&&a!=='create')return err('Room unavailable')
 let s=row?JSON.parse(row.data):{keys:[key],n:['Player 1'],m:[]},i=s.keys.indexOf(key)
 if(i<0){
 if(s.keys.length===2)return err('Room full')
 if(a!=='join')return err('Join room')
 i=1;s.keys.push(key);s.n.push('Player 2')}
 act(s,i,a,x)
 if(a!=='poll'){
 let data=JSON.stringify(s)
 let result=await (row?db.prepare('UPDATE rooms SET data=?,v=v+1 WHERE id=? AND v=?').bind(data,id,row.v):db.prepare('INSERT OR IGNORE INTO rooms VALUES(?,0,?)').bind(id,data)).run()
 if(!result.meta.changes)continue}
 delete s.keys
 if(s.g?.k===2&&!s.g.end)s.g.b[1-i]=null
 return Response.json({...s,i})}
 return err('Try again')
}}
const page=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"><title>Rally • Chat & Play</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f8f7ef radial-gradient(#dddcd4 .85px,transparent 1px) 0 0/17px 17px;color:#201e27;font:16px Arial,sans-serif}header,main,.row,form,.card,.bar{display:flex;align-items:center;gap:12px}header{background:#fffef9;border-bottom:2px solid;padding:16px max(5%,(100% - 1120px)/2)}strong{font:bold italic 36px Arial;letter-spacing:-2px}button,input{font:inherit;color:inherit}button,.box,.card,.avatar,form,dialog{border:2px solid #201e27;border-radius:17px;background:white}button,.card,.box,dialog{box-shadow:3px 4px #201e27}button{cursor:pointer;font-weight:bold;padding:12px 18px;border-radius:12px}button:hover{transform:translateY(-2px)}button:active{transform:translate(2px,2px);box-shadow:none}.push{margin-left:auto}.lime{background:#cefa71}main{max-width:1160px;margin:5vh auto;padding:0 20px;gap:32px;align-items:stretch}section{flex:1;display:flex;flex-direction:column;height:clamp(520px,73vh,810px);min-width:0}.bar{padding:17px 22px;border-bottom:2px solid}.avatar{background:#beabff;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font:bold 22px Arial}small{display:block;margin-top:5px;font-size:13px;color:#555261}small:before{content:'●';color:#42b77c;margin-right:5px}aside{width:37%;display:flex;flex-direction:column;gap:18px}h2{margin:0;font-size:27px;letter-spacing:-1px}.card{width:100%;flex:1;text-align:left;padding:12px 18px;gap:15px;font-size:21px;letter-spacing:-.6px}.card svg{width:32%;max-height:130px}.card span{margin-left:auto;font-size:26px}.card em{display:block;font:14px Arial;letter-spacing:0;margin-top:7px}.card:nth-child(2){background:#c6b3ff}.card:nth-child(3){background:#ffae88}.card:nth-child(4){background:#ffe481}#feed{overflow:auto;padding:22px;flex:1}.bubble{background:#e5dcff;padding:13px 16px;border-radius:18px 18px 18px 3px;width:fit-content;max-width:82%;overflow-wrap:anywhere;line-height:1.4}.mine{margin-left:auto;background:#d6fb90;border-radius:18px 18px 3px 18px}time{display:block;font-size:11px;color:#706d79;margin:6px 3px 17px}.note{text-align:center;font-size:13px;color:#726f79;margin:12px}form{margin:16px;padding:7px;background:#faf9f6}input{background:none;border:none;min-width:0;flex:1;padding:8px}form button{padding:7px 12px;box-shadow:none;font-size:22px}.plain{border:none;box-shadow:none;background:none;padding:5px}dialog{max-width:min(420px,94vw);padding:26px}dialog::backdrop{background:#201e2766}#board{text-align:center;padding:20px;background:#fffef9}#grid{display:grid;gap:6px;margin:20px auto;max-width:350px}#grid button{aspect-ratio:1;padding:0;font-size:clamp(21px,3vw,40px);box-shadow:none}#grid button:disabled{cursor:default}#emoji{position:absolute;bottom:85px;left:16px;padding:12px}section{position:relative}#emoji button{font-size:23px}
#switchView{display:none}
[hidden]{display:none!important}
button{touch-action:manipulation}
dialog{width:min(410px,94vw);padding:20px}
dialog button{margin:5px 0}
#link{width:100%;border:1px solid #aaa;border-radius:10px;background:#faf9f6}
@media(max-width:900px),(max-height:510px) and (pointer:coarse){
body{margin:0;display:flex;flex-direction:column;height:100vh;height:var(--vh,100dvh);overflow:hidden}
header{gap:7px;padding:calc(7px + env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 7px max(12px,env(safe-area-inset-left))}
header svg{width:32px;height:34px}
strong{font-size:26px}
button{font-size:14px;padding:9px 11px;min-height:44px}
main{flex:1;min-height:0;flex-direction:column;margin:0 auto;width:100%;gap:12px;padding:11px max(13px,env(safe-area-inset-right)) max(15px,env(safe-area-inset-bottom)) max(11px,env(safe-area-inset-left))}
section{height:auto;min-height:0;flex:1}
.bar{padding:8px 11px;gap:8px}
.avatar{width:40px;height:40px;font-size:18px}
#info{width:44px;font-size:20px}
#feed{padding:13px;overscroll-behavior:contain}
.bubble{padding:10px 13px}
time{margin-bottom:10px}
form{gap:3px;padding:4px;margin:8px}
form button{min-width:44px}
input{font-size:16px}
#emoji{bottom:68px;left:5px;padding:3px}
#emoji button{font-size:20px}
aside{width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
aside>h2,.card em,.card span{display:none}
.card{flex-direction:column;font-size:14px;line-height:1.15;text-align:center;padding:8px 3px;gap:4px;justify-content:center}
.card svg{width:100%;height:clamp(38px,8dvh,78px)}
.playing #switchView{display:block;flex:none;width:100%;background:#e5dcff}
.playing:not(.chatting) section,.playing.chatting aside,.typing aside,.typing #switchView,.typing header{display:none}
.playing:not(.chatting) aside{display:block;flex:1;min-height:0;overflow:auto;padding:0 5px 6px 0}
#board{padding:12px}
#board h2{display:block;font-size:22px}
#board p{margin:9px auto}
#grid{margin:13px auto;gap:4px;max-width:min(370px,max(255px,calc(100dvh - 340px)))}
#grid button{min-width:0;width:100%;min-height:0;border-radius:10px;font-size:clamp(20px,6vw,32px)}
#grid.discs{max-width:395px}
#grid.discs button{font-size:18px}
}
@media(max-width:370px){header svg{display:none}header{gap:3px}header button{padding:6px}#friend{font-size:14px}}
@media(max-height:530px) and (max-width:900px){
.card svg{display:none}.bar{padding:3px 10px}header{padding-block:2px}main{gap:7px;padding-block:6px 10px}
}
</style>
<header><svg width="43" height="43" viewBox="0 0 44 44"><path d="M4 18Q4 3 22 3T40 19Q40 35 21 35L9 41L10 31Q4 27 4 18Z" fill="#b69aff" stroke="#201e27" stroke-width="3"/><path d="M14 17v4m8-4v4m8-4v4" stroke="black" stroke-width="4" stroke-linecap="round"/></svg><strong>Rally</strong><button id="home" class="push plain" hidden>Practice</button><button id="invite" class="lime push">＋ Invite friend</button></header>
<main><section class="box"><div class="bar"><div class="avatar">•ᴗ•</div><div><b id="friend"></b><small id="status"></small></div><button id="info" class="plain push" aria-label="Room information">ⓘ</button></div><div id="feed"></div><div hidden id="emoji" class="box"></div><form><button type="button" id="smile" class="plain" aria-label="Emoji">☺</button><input id="msg" placeholder="Type a message..." maxlength="500" autocomplete="off"><button class="lime" aria-label="Send">➤</button></form></section>
<aside id="games"><h2>✦ Quick games</h2></aside><button id="switchView"></button></main><dialog id="modal"><h2 id="title"></h2><p id="detail"></p><input id="link" readonly hidden><p></p><button id="shareRoom" hidden>Share</button> <button id="ok" class="lime"></button> <button onclick="modal.close()">Close</button></dialog>
<script>
${act.toString()}
const names=['Tic Tac Toe','Four in a Row','Rock Paper Scissors'],hands=['✊','✋','✌️']
const art=[
'<g transform="rotate(-10 60 60)" stroke="#211e28" stroke-width="5" stroke-linecap="round"><path d="M42 10v100M78 10v100M10 42h100M10 78h100"/><path stroke-width="10" d="M14 14l17 17m0-17L14 31M50 51l18 18m0-18L50 69M87 88l18 18m0-18l-18 18"/><circle cx="95" cy="24" r="12" fill="#fff"/><circle cx="24" cy="94" r="12" fill="#cefa71"/></g>',
'<g transform="rotate(9 60 60)" stroke="#211e28" stroke-width="3"><rect x="9" y="21" width="105" height="87" rx="10"/><rect x="6" y="16" width="105" height="87" rx="10" fill="#8270fa"/>'+Array.from({length:20},(_,i)=>'<circle cx="'+(19+i%5*20)+'" cy="'+(30+Math.floor(i/5)*20)+'" r="8" fill="'+(i<6||i===9?'#fffbea':i%3?'#ffe477':'#ff794e')+'"/>').join('')+'</g>',
'<g stroke="#201e27" stroke-width="4" stroke-linejoin="round"><path fill="#fffdf7" d="M40 109Q16 91 23 64Q24 55 36 55L20 25Q16 10 31 11Q37 11 55 48L71 12Q79 2 86 14Q89 18 76 51Q96 44 95 62Q111 65 98 89L83 109Z"/><path fill="none" d="M36 55Q77 58 61 74L46 74Q64 83 57 92M76 51Q59 83 82 77L95 62M82 77Q87 88 99 82"/><path fill="#b99aff" d="M36 101H87V116H36Z"/></g>']
let id=location.hash.slice(1),key=localStorage.rallyKey ||= crypto.randomUUID(),s={i:0,n:['You','Pip'],m:[]},busy=false,last='',previous=''
function popup(t,d,label,fn,url=''){
 shareRoom.hidden=!url||!navigator.share
 shareRoom.onclick=async()=>{try{await navigator.share({title:'Rally',text:'Join my game on Rally!',url})}catch(e){if(e.name!=='AbortError')link.select()}}
 title.textContent=t;detail.textContent=d;ok.textContent=label;ok.onclick=fn;link.hidden=!url;link.value=url;modal.showModal()
}
function share(){popup('Invite a friend','Share this link with one friend. They can join without an account.','Copy link',async()=>{try{await navigator.clipboard.writeText(link.value);ok.textContent='Copied!'}catch{link.select()}},location.href)}
invite.onclick=()=>{if(id)return share();location.hash=crypto.randomUUID();sessionStorage.creating=location.hash.slice(1);location.reload()}
home.onclick=()=>{location.href=location.pathname;location.reload()}
info.onclick=()=>popup(id?'Two-player room':'Practice chat',id?'You are '+s.n[s.i]+'. Keep this link to return in this browser. The room stores the latest 80 chat entries.':'Pip is a practice bot with preset replies. Invite a friend to start a separate chat.','Got it',()=>modal.close())
async function run(a,x){
 if(busy&&a==='poll')return
 if(!id){
 act(s,0,a,x)
 if(a==='say')setTimeout(()=>{act(s,1,'say',['I vote for a game 🎮','Best of three? 👀','Haha 😄'][Math.floor(Math.random()*3)]);draw()},650)
 let g=s.g
 if(g&&!g.end&&(g.turn===1||g.k===2&&g.b[0]!=null))setTimeout(()=>{
 if(s.g!==g||g.end)return
 let opts=g.k===2?[0,1,2]:g.b.map((v,i)=>v===null?i:-1).filter(i=>i>=0&&(!g.k||i<7))
 act(s,1,'move',opts[Math.floor(Math.random()*opts.length)]);draw()},450)
 draw();return true}
 busy=true
 try{
 let data=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key,a,x})}).then(r=>r.json())
 if(data.e){if(data.e==='Join room')popup('Join this room?','Play and chat as Player 2.','Join room',()=>{modal.close();run('join')})
 else popup(data.e,'Return to practice to start another room.','Practice',home.onclick)
 return}
 s=data;sessionStorage.removeItem('creating');draw();if(a==='create')share();return true
 }catch{statusEl.textContent='Connection interrupted • retrying'}finally{busy=false}
}
let statusEl=document.getElementById('status')
const body=document.body
function sizeScreen(){
 body.style.setProperty('--vh',(window.visualViewport?.height||innerHeight)+'px')
}
window.visualViewport?.addEventListener('resize',sizeScreen)
window.addEventListener('resize',sizeScreen)
sizeScreen()
msg.onfocus=()=>{if(matchMedia("(max-width:900px),(max-height:510px) and (pointer:coarse)").matches)body.classList.add('typing');feed.scrollTop=feed.scrollHeight}
msg.onblur=()=>setTimeout(()=>{if(document.activeElement!==msg)body.classList.remove('typing')},180)
function viewLabel(){
 switchView.textContent=body.classList.contains('chatting')?'Return to game':'Open chat'
}
switchView.onclick=()=>{
 body.classList.toggle('chatting');viewLabel();feed.scrollTop=feed.scrollHeight
}
function draw(){
 let {i,n,m,g}=s
 if((!g&&window.activeGame!==undefined)||g?.k!==window.activeGame){
 body.classList.remove('chatting','typing')
 if(g)msg.blur()
 window.activeGame=g?.k
 viewLabel()
 }
 body.classList.toggle('playing',!!g)
 friend.textContent=n[1-i]||'Waiting for a friend'
 statusEl.textContent=id?(n.length===2?'Room joined • You are '+n[i]:'Share your invite link'):'Practice bot'
 if(last!==JSON.stringify(m)){
 last=JSON.stringify(m);feed.replaceChildren()
 if(!m.length)feed.textContent='Say hi or start a game!'
 for(let [p,t,date] of m){
 let el=document.createElement('div');el.className=p<0?'note':'bubble'+(p===i?' mine':'');el.textContent=t;feed.append(el)
 if(p>=0){let tm=document.createElement('time');tm.textContent=new Date(date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});if(p===i)tm.style.textAlign='right';feed.append(tm)}}
 feed.scrollTop=feed.scrollHeight}
 let state=JSON.stringify([g,i]);if(previous===state)return;previous=state
 document.querySelector('#board')?.remove()
 if(!g)return
 let panel=document.createElement('div');panel.id='board';panel.className='box'
 panel.innerHTML='<h2>'+names[g.k]+'</h2><p></p><div id="grid"></div><button id="closeGame">Back to games</button>'
 games.append(panel)
 grid.classList.toggle("discs",g.k===1)
 let turn=g.k===2?g.b[i]==null:g.turn===i
 panel.querySelector('p').textContent=g.end||(turn?'Your turn':'Waiting for opponent')+(g.k===2?'':g.k?(i?' • Yellow':' • Purple'):(i?' • O':' • X'))
 grid.style.gridTemplateColumns='repeat('+(g.k===1?7:3)+',1fr)'
 ;(g.k===2?hands:g.b).forEach((v,j)=>{
 let btn=document.createElement('button')
 if(g.k===2)btn.textContent=v
 else if(v!=null){btn.style.background=v?'#ffe481':'#bca4ff';btn.textContent=g.k?'●':v?'O':'X'}
 btn.disabled=!!g.end||!turn||(g.k===0&&v!=null)||(g.k===1&&g.b[j%7]!=null)
 btn.onclick=()=>run('move',g.k===1?j%7:j);grid.append(btn)})
 if(g.k===2&&g.b[i]!=null)panel.querySelector('p').textContent+=' • You '+hands[g.b[i]]+(g.end?' vs '+hands[g.b[1-i]]:'')
 closeGame.onclick=()=>run('stop')
 if(g.end){let b=document.createElement('button');b.className='lime';b.textContent='Rematch';b.onclick=()=>run('start',g.k);panel.prepend(b)}
}
names.forEach((name,j)=>{
 let b=document.createElement('button');b.className='card'
 b.innerHTML='<svg viewBox="0 0 120 120">'+art[j]+'</svg><div>'+name+'<em>'+['Three in a line','Drop your discs','Pick your hand'][j]+'</em></div><span>↗</span>'
 b.onclick=()=>run('start',j);games.append(b)})
document.querySelector('form').onsubmit=async e=>{e.preventDefault();let v=msg.value;if(v.trim()){msg.value='';emoji.hidden=true;if(!await run('say',v))msg.value=v}}
smile.onclick=()=>emoji.hidden=!emoji.hidden
for(let v of ['😂','❤️','🔥','👀','🎮','👏']){let b=document.createElement('button');b.className='plain';b.textContent=v;b.onclick=()=>{msg.value+=v;emoji.hidden=true;msg.focus()};emoji.append(b)}
if(id){home.hidden=false;invite.classList.remove('push');statusEl.textContent='Connecting…';run(sessionStorage.creating===id?'create':'poll');setInterval(()=>{if(!modal.open||s.n[1]!=='Pip')run(sessionStorage.creating===id?'create':'poll')},1400)}
else{act(s,1,'say','Hey! I’m Pip 👋');act(s,1,'say','Up for a quick game? I dare you to beat me at Tic Tac Toe 😏');draw()}
</script><style>.playing .card{display:none}#board h2{margin-top:12px}</style>`
