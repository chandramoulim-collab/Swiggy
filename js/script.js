/* ---------- Data ---------- */
const S = {
  hostel:'boys',
  hostels:{
    boys:{name:"Boys' hostel",gate:'Gate B pickup point',slotOn:true,slot:'Dinner slot',time:'8:00 pm',cutoff:'7:30 pm',orders:17,cap:40},
    girls:{name:"Girls' hostel",gate:'Warden office pickup point',slotOn:false,slot:'Dinner slot',time:'7:30 pm',cutoff:'7:00 pm',orders:0,cap:30}
  },
  examVeg:false, lunch:true,
  view:'home', rest:null, cart:{}, filter:'All',
  order:null, buddy:false, buddyMsgs:[],
  wardenIn:false, pin:'', counterHostel:'boys',
  closesIn: 23*60+14,
  riderFee:60, normalFee:45,
};
const R = [
  {id:'r1',name:"Anna's Biryani House",cuisine:'Biryani · South Indian',rating:4.3,eta:'8:00 pm drop',cost:'₹150 for one',img:'biryani',bg:'#FFE3CC',veg:false,
   items:[{id:'i1',img:'biryani',n:'Chicken dum biryani',p:189,v:false,d:'Slow-cooked, with raita and salan'},{id:'i2',img:'veg-biryani',n:'Veg biryani',p:139,v:true,d:'Seasonal veg, mint, fried onions'},{id:'i3',img:'egg-biryani',n:'Egg biryani',p:149,v:false,d:'Two boiled eggs, masala rice'},{id:'i4',img:'curd-rice',n:'Curd rice',p:79,v:true,d:'Light and cooling — good before exams'}]},
  {id:'r2',name:'Kovai Tiffin Centre',cuisine:'Dosa · Idli · Meals',rating:4.5,eta:'8:00 pm drop',cost:'₹90 for one',img:'dosa',bg:'#E6F7F0',veg:true,
   items:[{id:'i5',img:'dosa',n:'Masala dosa',p:70,v:true,d:'Crisp dosa, potato masala, chutneys'},{id:'i6',img:'idli',n:'Idli (4) with sambar',p:55,v:true,d:'Soft idlis, hot sambar'},{id:'i7',img:'meals',n:'Mini meals',p:99,v:true,d:'Rice, sambar, rasam, poriyal, curd'},{id:'i8',img:'pongal',n:'Pongal',p:65,v:true,d:'Ghee pongal with coconut chutney'}]},
  {id:'r3',name:'Night Owl Rolls',cuisine:'Rolls · Burgers · Shakes',rating:4.1,eta:'8:00 pm drop',cost:'₹120 for one',img:'roll',bg:'#E5F2FF',veg:false,
   items:[{id:'i9',img:'paneer-roll',n:'Paneer tikka roll',p:110,v:true,d:'Smoky paneer, onions, mint mayo'},{id:'i10',img:'roll',n:'Chicken kathi roll',p:125,v:false,d:'Egg-coated paratha, spiced chicken'},{id:'i11',img:'burger',n:'Veg burger',p:89,v:true,d:'Crispy patty, lettuce, sauce'},{id:'i12',img:'coffee',n:'Cold coffee',p:79,v:true,d:'Thick, less sugar on request'}]}
];
const E = [
  {id:'e1',n:'Instant noodles, 2 pack',p:28,img:'noodles'},{id:'e2',n:'Milk 500 ml',p:30,img:'milk'},
  {id:'e3',n:'Bananas, 6 pcs',p:45,img:'bananas'},{id:'e4',n:'Brown bread loaf',p:50,img:'bread'},
  {id:'e5',n:'Biscuits family pack',p:40,img:'biscuits'},{id:'e6',n:'Long notebook',p:60,img:'notebook'}
];
const ALL = {}; R.forEach(r=>r.items.forEach(i=>ALL[i.id]={...i,rest:r.name})); E.forEach(e=>ALL[e.id]={...e,v:true,ess:true});
const QUEUE = [
  {hostel:'boys',roll:'23ME052',name:'Arjun K',items:3,batch:'B-1408',otp:'5531',status:'Waiting'},
  {hostel:'boys',roll:'22EC118',name:'Rahul S',items:1,batch:'B-1408',otp:'9020',status:'Waiting'},
  {hostel:'boys',roll:'23IT031',name:'Vignesh P',items:2,batch:'B-1408',otp:'4417',status:'Collected'},
  {hostel:'boys',roll:'24CS009',name:'Karthik R',items:2,batch:'B-1408',otp:'7302',status:'Waiting'},
];
const BATCHES = [
  {id:'B-1408',h:'boys',rest:"Anna's Biryani House + 2",orders:17,status:'Collecting orders',eta:'8:00 pm'},
  {id:'B-1407',h:'boys',rest:'Kovai Tiffin Centre',orders:22,status:'Delivered',eta:'1:00 pm'},
  {id:'B-1406',h:'girls',rest:'Night Owl Rolls',orders:0,status:'Slot off',eta:'—'},
];

/* ---------- Helpers ---------- */
const $ = s=>document.querySelector(s);
const rs = n=>'₹'+(Math.round(n*100)/100).toLocaleString('en-IN',{maximumFractionDigits:2});
const H = ()=>S.hostels[S.hostel];
const cartCount = ()=>Object.values(S.cart).reduce((a,b)=>a+b,0);
const cartTotal = ()=>Object.entries(S.cart).reduce((a,[id,q])=>a+ALL[id].p*q,0);
const fmtT = s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const pic=(name,cls='',alt='')=>`<img class="${cls}" src="images/${name}.svg" alt="${alt}" loading="lazy" decoding="async">`;
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add('out'),1700);setTimeout(()=>d.remove(),2000)}
function stepper(id){
  const q=S.cart[id]||0;
  return q? `<span class="stepper${S.lastAdded===id?' pop':''}"><button data-dec="${id}" aria-label="Remove one">−</button>${q}<button data-inc="${id}" aria-label="Add one">+</button></span>`
          : `<button class="add" data-inc="${id}">ADD</button>`;
}
function inc(id){ if(!canOrder()){toast(S.order&&S.order.stage<4?'You already have an order in this batch':cutoffPassed()?'Order cutoff has passed for this slot':'No open slot for your hostel right now');return} S.cart[id]=(S.cart[id]||0)+1; S.lastAdded=id; S.bump=true; render() }
function dec(id){ S.lastAdded=null; S.cart[id]--; if(!S.cart[id]) delete S.cart[id]; render() }
function cutoffPassed(){ return S.closesIn<=0 }
function canOrder(){ return H().slotOn && !cutoffPassed() && !(S.order && S.order.stage<4) }
function vegOk(i){ return !S.examVeg || i.v }

/* ---------- Student screens ---------- */
function headHTML(){
  return `<div class="p-head"><div class="p-row">
    <div class="loc"><b>${H().name} ▾</b><span>${H().gate}</span></div>
    <button class="chip" id="swapH">Switch hostel</button></div></div>`;
}
function slotHTML(){
  const h=H();
  if(S.order && S.order.stage<4) return `<button class="slot" style="width:100%;text-align:left" data-go="track">
    <span class="pill" style="background:#1A0B00;color:#fff">Order in batch ${S.order.batch}</span>
    <h2 style="margin-top:8px">Your food arrives at ${h.time}</h2><div class="meta"><span>Tap to see OTP and status →</span></div></button>`;
  if(h.slotOn && cutoffPassed()) return `<div class="slot closed">${pic('gate','slot-img')}<span class="pill pill-err">Cutoff passed</span>
    <h2 style="margin-top:8px">Orders closed for this slot</h2>
    <div class="meta" style="font-weight:500">The ${h.time} batch is locked. The next slot opens when your warden schedules it.</div></div>`;
  if(!h.slotOn) return `<div class="slot closed">${pic('gate','slot-img')}<span class="pill pill-err">Slot closed by warden</span>
    <h2 style="margin-top:8px">No delivery slot right now</h2>
    <div class="meta" style="font-weight:500">Your warden hasn't opened a slot for ${h.name.toLowerCase()} yet. You'll get a notification when one opens.</div></div>`;
  const pct=Math.round(h.orders/h.cap*100);
  return `<div class="slot open"><span class="pill live" style="background:#1A0B00;color:#fff"><i class="live-dot"></i>Open slot</span>
    <h2 style="margin-top:8px">${h.slot} · ${h.time}</h2>
    <div class="meta"><span>Order by ${h.cutoff}</span><span>Closes in <span class="count" id="cd">${fmtT(S.closesIn)}</span></span></div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="meta" style="margin-top:6px;font-weight:500">${h.orders} of ${h.cap} orders in this batch · delivery share now ${rs(S.riderFee/(h.orders+1))}</div></div>`;
}
function homeHTML(){
  const filters=['All','Pure veg','Under ₹100','Exam week'];
  let list=R.filter(r=>S.filter==='Pure veg'?r.veg:S.filter==='Under ₹100'?r.items.some(i=>i.p<100):true);
  return headHTML()+`<div class="p-body">
    ${slotHTML()}
    ${S.examVeg?`<div class="save" style="background:var(--insta-c);color:var(--on-insta-c)">Exam week: your warden has set this slot to veg only.</div>`:''}
    <button class="btn btn-ghost" style="width:100%;justify-content:flex-start;margin-bottom:4px" id="openBuddy">✨ <span>Ask Slot Buddy</span><span style="margin-left:auto;color:var(--on-var);font-weight:500">budget, exam food, splits</span></button>
    <div class="sec"><h3>Hostel essentials</h3><span>Arrive with the same batch</span></div>
    <div class="rail">${E.map(e=>`<div class="ess" style="--i:${E.indexOf(e)}"><div class="img">${pic(e.img,'',e.n)}</div><b>${e.n}</b><div class="p-row"><span>${rs(e.p)}</span>${stepper(e.id)}</div></div>`).join('')}</div>
    <div class="sec"><h3>Restaurants in this slot</h3><span>${list.length} open</span></div>
    <div class="chips" style="margin-bottom:12px">${filters.map(f=>`<button class="chip" data-filter="${f}" style="${S.filter===f?'background:var(--primary);color:#fff;border-color:var(--primary)':''}">${f}</button>`).join('')}</div>
    ${list.map((r,ix)=>`<button class="rest" style="--i:${ix}" data-rest="${r.id}"><div class="thumb">${pic(r.img,'',r.name)}</div>
      <div><b>${r.name}</b><div class="sub">★ ${r.rating} · ${r.cost}</div><div class="sub">${r.cuisine}</div>
      <div class="tags"><span class="pill pill-orange">${r.eta}</span>${r.veg?'<span class="pill pill-veg">Pure veg</span>':''}</div></div></button>`).join('')}
  </div>`+cartBar();
}
function cartBar(){
  const n=cartCount(); if(!n) return '';
  return `<button class="cartbar${S.bump?' bump':''}" data-go="cart"><span>${n} item${n>1?'s':''} · ${rs(cartTotal())}</span><span>View cart →</span></button>`;
}
function menuHTML(){
  const r=R.find(x=>x.id===S.rest);
  return `<div class="p-head menu-head"><div class="hero">${pic(r.img,'',r.name)}</div><button class="back" data-go="home">← Back</button>
    <h2 style="font-size:24px;line-height:30px;margin-top:8px">${r.name}</h2>
    <div class="rest-sub" style="color:var(--on-var)">★ ${r.rating} · ${r.cuisine}</div>
    <div style="margin-top:8px;display:flex;gap:6px"><span class="pill pill-orange">Arrives ${H().time} at ${H().gate.replace(' pickup point','')}</span></div></div>
  <div class="p-body">${r.items.map((i,ix)=>{const off=!vegOk(i);return `<div class="item" style="--i:${ix};${off?'opacity:.45':''}">
    <div><span class="mark ${i.v?'':'nv'}"></span><b>${i.n}</b><div>${rs(i.p)}</div><div class="desc">${off?'Not available — veg-only exam week':i.d}</div></div>
    <div class="pic"><div class="thumb">${pic(i.img,'',i.n)}</div>${off?'':stepper(i.id)}</div></div>`}).join('')}</div>`+cartBar();
}
function cartHTML(){
  const h=H(), n=cartCount();
  if(!n) return `<div class="p-head"><button class="back" data-go="home">← Back</button></div><div class="p-body"><div class="card empty">${pic('bag','empty-img')}<h3 style="font-size:22px">Your cart is empty</h3><p style="color:var(--on-var);margin:8px 0 14px">Add food or essentials from any restaurant in this slot.</p><button class="btn btn-primary" data-go="home">Browse slot</button></div></div>`;
  const share=S.riderFee/(h.orders+1), sub=cartTotal(), pack=Object.keys(S.cart).some(id=>!ALL[id].ess)?10:0, tot=sub+share+pack;
  return `<div class="p-head"><button class="back" data-go="home">← Back</button><h2 style="font-size:24px;line-height:30px;margin-top:8px">Your batch order</h2>
    <div style="color:var(--on-var)">${h.slot} · ${h.time} · ${h.gate}</div></div>
  <div class="p-body">
    <div class="card">${Object.entries(S.cart).map(([id,q])=>{const i=ALL[id];return `<div class="p-row" style="padding:8px 0">
      <div style="display:flex;gap:10px;align-items:center">${pic(i.img,'mini')}<span class="mark ${i.v?'':'nv'}"></span><div><b style="font-weight:600">${i.n}</b><div style="color:var(--on-var);font-size:12px">${i.ess?'Hostel essentials':i.rest}</div></div></div>
      <div style="display:flex;gap:10px;align-items:center">${stepper(id)}<span style="min-width:48px;text-align:right">${rs(i.p*q)}</span></div></div>`}).join('')}</div>
    <div class="save shine">🎉 You save ${rs(S.normalFee-share)} on delivery by joining batch with ${h.orders} others</div>
    <div class="card">
      <div class="line"><span>Item total</span><span>${rs(sub)}</span></div>
      <div class="line"><span>Delivery share<br><small style="color:var(--on-var)">₹${S.riderFee} rider fee ÷ ${h.orders+1} students</small></span><span><span class="strike">${rs(S.normalFee)}</span>${rs(share)}</span></div>
      ${pack?`<div class="line"><span>Packaging</span><span>${rs(pack)}</span></div>`:''}
      <div class="line total"><span>To pay</span><span>${rs(tot)}</span></div>
    </div>
    <div class="card" style="background:var(--c-low)"><b>How pickup works</b><p style="color:var(--on-var);margin-top:4px">The rider drops the whole batch at ${h.gate} at ${h.time}. Show your OTP and roll number at the counter to collect. No riders inside the hostel.</p></div>
    <div class="card" style="background:var(--c-low)"><b>Sent through Swiggy</b><p style="color:var(--on-var);margin-top:4px">At cutoff, each restaurant in your cart becomes its own Swiggy order (₹1000 limit each), delivered to the pickup point with the rest of the batch.</p><button class="mcp-tag" data-mcp="open">See the Swiggy MCP calls</button></div>
  </div>
  <div style="padding:12px;background:var(--c-lowest);border-top:1px solid var(--outline-var)"><button class="btn btn-primary" style="width:100%" id="place">Place batch order · ${rs(tot)}</button></div>`;
}
function trackHTML(){
  const o=S.order, h=S.hostels[o.hostel];
  const st=[['Order placed',`Cart held until the ${h.cutoff} cutoff`],['Batch confirmed',`${h.orders} orders locked and sent to Swiggy`],['Rider at pickup point',`${h.gate}`],['Ready to collect','Show OTP at the counter'],['Collected','Enjoy your meal']];
  return `<div class="p-head"><button class="back" data-go="home">← Home</button><h2 style="font-size:24px;line-height:30px;margin-top:8px">Batch ${o.batch}</h2><div style="color:var(--on-var)">${h.slot} · ${h.time}</div></div>
  <div class="p-body">
    ${o.stage>=4?`<div class="result ok collected" style="margin:0 0 12px">${pic('bag','done-img')}<b>✓ Collected</b>Verified at the counter. Rate your batch to help the next slot.</div>`:
    `<div class="card otp-card" style="text-align:center"><span class="pill pill-orange">Pickup OTP</span><div class="otp">${[...o.otp].map((d,k)=>`<span style="--i:${k}">${d}</span>`).join('')}</div>
      <div style="color:var(--on-var)">Roll no. <span class="mono" style="font-weight:700;color:var(--on-bg)">${o.roll}</span> · ${o.items} item${o.items>1?'s':''}</div></div>`}
    <div class="card"><ul class="steps">${st.map((s,i)=>`<li class="${i<o.stage||o.stage>=4?'done':i===o.stage?'now':''}"><span class="dot">${i<o.stage||o.stage>=4?'✓':''}</span><div><b>${s[0]}</b><small>${s[1]}</small></div></li>`).join('')}</ul>
      ${o.swiggy.length?`<div class="sw-orders"><b>Swiggy orders</b>${o.swiggy.map(x=>`<div class="p-row"><span>${x.restaurantName}</span><span class="mono">${x.orderId}</span></div>`).join('')}<button class="mcp-tag" data-mcp="open">via Swiggy MCP</button></div>`:`<p class="hint" style="margin-bottom:10px">Your carts are held and sent to Swiggy when the batch locks at ${h.cutoff}.</p>`}
      ${o.stage<3?`<button class="btn btn-ghost" style="width:100%" id="nextStep">Demo: move to next step</button>`:''}
      ${o.stage===3?`<p class="hint" style="text-align:center">Now open <b>Pickup counter</b> and enter this OTP.</p>`:''}
    </div>
    ${o.stage>=4?`<button class="btn btn-primary" style="width:100%" id="newOrder">Start a new order</button>`:''}
  </div>`;
}
function buddyHTML(){
  const q=['Dinner under ₹100','Light food for exam week','Split a biryani with roommates','Snacks for a night study session'];
  return `<div class="sheet${S.buddyFresh?'':' still'}" id="sheet"><div class="sheet-in">
    <div class="p-row"><h2 style="font-size:22px">Slot Buddy</h2><button class="chip" id="closeBuddy">Close</button></div>
    <p style="color:var(--on-var);margin-top:4px">Picks from restaurants in your current slot.</p>
    ${S.buddyMsgs.map(m=>m.me?`<div class="bubble me">${m.t}</div>`:`<div class="bubble"><p>${m.t}</p>${m.note?`<p class="b-note">${m.note}</p>`:''}${m.mcp?`<button class="mcp-tag" data-mcp="open">via Swiggy MCP</button>`:''}${m.sug.length?`<div class="sug-list">${m.sug.map(id=>`<div class="sug"><span class="sug-l">${pic(ALL[id].img,'mini')}<span class="mark ${ALL[id].v?'':'nv'}"></span><span>${ALL[id].n}<small>${ALL[id].ess?'Hostel essentials':ALL[id].rest} · ${rs(ALL[id].p)}</small></span></span>${stepper(id)}</div>`).join('')}</div>`:''}</div>`).join('')}
    <div class="chips" style="margin:12px 0 0;padding:0;flex-wrap:wrap">${q.map(x=>`<button class="chip" data-ask="${x}">${x}</button>`).join('')}</div>
  </div></div>`;
}
function ask(t){
  let A;
  if(t==='Dinner under ₹100'){
    const m=CampusMCP.searchMenu(S.hostel,{query:'dinner',maxPrice:100,vegOnly:S.examVeg},'Slot Buddy: dishes under ₹100').map(x=>ALL[x.id]).sort((a,b)=>b.p-a.p);
    A={t:'Filling dinners under ₹100 in this slot:',note:`${m.length} dishes fit your budget. Showing the 3 most filling.`,sug:m.slice(0,3).map(i=>i.id)};
  } else if(t==='Light food for exam week'){
    const veg=CampusMCP.searchMenu(S.hostel,{query:'light',vegOnly:true,maxPrice:80},'Slot Buddy: light veg food').map(x=>x.id);
    const m=['i4','i8','i6','i5'].filter(id=>veg.includes(id)).map(id=>ALL[id]);
    A={t:'Easy on the stomach before a morning paper:',note:'All vegetarian and under ₹80.',sug:m.slice(0,3).map(i=>i.id)};
  } else if(t==='Split a biryani with roommates'){
    CampusMCP.searchMenu(S.hostel,{query:'biryani',vegOnly:S.examVeg},'Slot Buddy: biryani prices');
    const b=S.examVeg?ALL.i2:ALL.i1, two=b.p/2, three=b.p/3;
    A={t:`One ${b.n.toLowerCase()} costs ${rs(b.p)}: ${rs(two)} each for two people, or ${rs(three)} each for three.`,note:'Each person also pays their own delivery share.'+(S.examVeg?' Veg-only during exam week.':''),sug:S.examVeg?['i2']:['i1','i2']};
  } else {
    const p=CampusMCP.searchEssentials(S.hostel,'noodles biscuits bananas').map(x=>x.id);
    A={t:'Snacks that arrive with the same batch, at no extra delivery fee:',note:'',sug:[...p,'i12']};
  }
  A.mcp=true;
  if(!canOrder()) A.note=(A.note?A.note+' ':'')+'Ordering is closed right now, so you can browse but not add.';
  S.buddyMsgs.push({me:true,t},A); render();
  const s=$('.sheet-in'); if(s) s.scrollTop=s.scrollHeight;
}

function renderStudent(){
  if(S.view==='home') CampusMCP.loadHostel(S.hostel);
  let html = S.view==='menu'?menuHTML():S.view==='cart'?cartHTML():S.view==='track'&&S.order?trackHTML():homeHTML();
  if(S.buddy){ html+=buddyHTML(); S.buddyFresh=false; }
  const ph=$('#phone'), body=ph.querySelector('.sheet-in'), keep=body?body.scrollTop:0;
  const pb=ph.querySelector('.p-body'), keepB=pb?pb.scrollTop:0, sameView=ph.dataset.v===S.view;
  ph.innerHTML=html; ph.dataset.v=S.view;
  const nb=ph.querySelector('.p-body'); if(nb&&sameView) nb.scrollTop=keepB;
  if(!sameView) ph.classList.remove('enter'), void ph.offsetWidth, ph.classList.add('enter');
  else ph.classList.remove('enter');
  S.bump=false; S.lastAdded=null;
  const ns=ph.querySelector('.sheet-in'); if(ns) ns.scrollTop=keep;
}

/* ---------- Warden ---------- */
function renderWarden(){
  const w=$('#warden');
  if(!S.wardenIn){
    w.innerHTML=`<div class="pin-wrap"><div class="pin-card" id="pinCard"><img class="logo pin-logo" src="images/favicon.svg" alt="" width="52" height="52">
      <h2>Warden sign-in</h2><p style="color:var(--on-var)">Enter your 4-digit console PIN</p>
      <div class="pin-dots">${[0,1,2,3].map(i=>`<i class="${i<S.pin.length?'on':''}"></i>`).join('')}</div>
      <div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-pin="${k}">${k}</button>`).join('')}</div>
      <p class="hint">Demo PIN: <span class="mono">1234</span></p></div></div>`;
    return;
  }
  const b=S.hostels.boys,g=S.hostels.girls;
  const rule=(id,title,sub,on)=>`<div class="rule"><div><b>${title}</b><small>${sub}</small></div><button class="switch ${on?'on':''}" data-tog="${id}" role="switch" aria-checked="${on}" aria-label="${title}"></button></div>`;
  w.innerHTML=`<div class="c-head"><div><p>Sri Krishna hostels · Today</p><h2>Slot control</h2></div>
    <div style="display:flex;gap:8px"><button class="btn btn-ghost" id="signOut">Sign out</button></div></div>
  <div class="stats">
    <div class="stat"><span>Open slots</span><b>${(b.slotOn?1:0)+(g.slotOn?1:0)} of 2</b></div>
    <div class="stat"><span>Orders in live batches</span><b>${(b.slotOn?b.orders:0)+(g.slotOn?g.orders:0)}</b></div>
    <div class="stat"><span>Pending pickups</span><b>${QUEUE.filter(q=>q.status==='Waiting').length}</b></div>
    <div class="stat"><span>Riders inside hostel</span><b style="color:var(--veg)">0</b></div>
  </div>
  <div class="grid2">
    <div class="panel"><h3>Slot rules</h3><p>Students can only order when a slot is on. Changes apply to the student app immediately.</p>
      ${rule('boys',"Boys' hostel · dinner slot",`${b.time} drop · order by ${b.cutoff} · ${b.gate}`,b.slotOn)}
      ${rule('girls',"Girls' hostel · dinner slot",`${g.time} drop · order by ${g.cutoff} · ${g.gate}, supervised`,g.slotOn)}
      ${rule('lunch','Weekend lunch slot','1:00 pm drop on Saturday and Sunday',S.lunch)}
      ${rule('exam','Exam week: veg only','Limits menus to vegetarian items for all slots',S.examVeg)}
      <div class="rule"><div><b>Max orders per batch</b><small>Keeps the pickup counter manageable</small></div><span class="pill pill-muted mono">${b.cap}</span></div>
    </div>
    <div class="panel"><h3>Live batches</h3><p>Each batch is one rider trip to one pickup point.</p>
      <div class="table-wrap"><table><thead><tr><th>Batch</th><th>Hostel</th><th>Restaurants</th><th>Orders</th><th>Drop</th><th>Status</th></tr></thead><tbody>
      ${BATCHES.map(x=>{const h=S.hostels[x.h];let st=x.status,o=x.orders;
        if(x.id==='B-1408'){o=b.orders;st=b.slotOn?'Collecting orders':'Paused'}
        if(x.id==='B-1406'){o=g.orders;st=g.slotOn?'Collecting orders':'Slot off'}
        const cls=st==='Delivered'?'pill-veg':st==='Collecting orders'?'pill-orange':'pill-err';
        return `<tr class="${S.order&&S.order.batch===x.id?'hl':''}"><td class="mono">${x.id}</td><td>${h.name}</td><td>${x.rest}</td><td>${o}</td><td>${x.eta}</td><td><span class="pill ${cls}">${st}</span></td></tr>`}).join('')}
      </tbody></table></div></div>
  </div>`;
}

/* ---------- Counter ---------- */
let lastResult=null;
function renderCounter(){
  const c=$('#counter');
  const ch=S.counterHostel, h=S.hostels[ch], batch=ch==='boys'?'B-1408':'B-1406';
  const list=QUEUE.filter(q=>q.hostel===ch), pending=list.filter(q=>q.status==='Waiting');
  c.innerHTML=`<div class="c-head"><div><p>${h.name} · ${h.gate.replace(' pickup point','')} · Batch ${batch}</p><h2>Pickup counter</h2></div>
    <div class="c-switch" role="tablist">${['boys','girls'].map(k=>`<button class="chip${k===ch?' on':''}" data-ch="${k}">${S.hostels[k].name}</button>`).join('')}</div></div>
  <div class="grid2">
    <div class="panel"><h3>Verify & hand over</h3><p>Ask the student for their OTP and roll number.</p>
      <label>OTP</label><div class="otp-in">${[0,1,2,3].map(i=>`<input inputmode="numeric" maxlength="1" data-otp="${i}" aria-label="OTP digit ${i+1}">`).join('')}</div>
      <label for="roll">Roll number</label><input class="field" id="roll" placeholder="e.g. 23CS147" autocomplete="off">
      <button class="btn btn-primary" style="width:100%" id="verify">Verify & hand over</button>
      ${lastResult?`<div class="result ${lastResult.ok?'ok pop-in':'bad shake'}"><b>${lastResult.title}</b>${lastResult.msg}</div>`:''}
      <p class="hint">${S.order&&S.order.stage<4&&S.order.hostel!==ch?`Demo: your order is at the ${S.hostels[S.order.hostel].name.toLowerCase()} counter. Switch above.`:S.order&&S.order.stage<4?`Demo: your order's OTP is <span class="mono">${S.order.otp}</span> with roll no. <span class="mono">${S.order.roll}</span>.`:ch==='girls'&&!list.length?'Demo: open the girls\' hostel slot in the warden console, then order from the girls\' hostel in the student app.':ch==='girls'?'Enter the OTP and roll number of a waiting student.':'Demo: try OTP 5531 with roll no. 23ME052, or place an order in the student app first.'}</p>
    </div>
    <div class="panel"><h3>Pickup queue · ${pending.length} waiting</h3><p>Collected orders move to the bottom.</p>
      <div class="table-wrap"><table><thead><tr><th>Roll no.</th><th>Name</th><th>Items</th><th>Status</th></tr></thead><tbody>
      ${list.length?'':`<tr><td colspan="4" class="empty-row">No orders for this pickup point yet.</td></tr>`}${[...pending,...list.filter(q=>q.status!=='Waiting')].map(q=>`<tr class="${q.me?'hl':''}"><td class="mono">${q.roll}</td><td>${q.name}${q.me?' (you)':''}</td><td>${q.items}</td><td><span class="pill ${q.status==='Waiting'?'pill-orange':'pill-veg'}">${q.status}</span></td></tr>`).join('')}
      </tbody></table></div></div>
  </div>`;
}

/* ---------- Swiggy MCP panel ---------- */
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MCP_TITLE={get_addresses:'Find the hostel pickup point',search_restaurants:'Find restaurants',get_restaurant_menu:'Load the menu',search_menu:'Search dishes',search_products:'Search hostel essentials',flush_food_cart:'Clear the previous cart',update_food_cart:'Add items to the Swiggy cart',get_food_cart:'Check the cart total',update_cart:'Add essentials to the cart',get_cart:'Check the essentials bill',place_food_order:'Place the order with Swiggy',checkout:'Place the essentials order',track_food_order:'Check order status',track_order:'Check essentials status'};
const placeName=id=>id&&id.includes('girls')?"Girls' hostel pickup point":"Boys' hostel pickup point";
function askedFor(a){
  const parts=[];
  if(a.restaurantId) parts.push((R.find(r=>r.id===a.restaurantId)||{}).name||'');
  else if(a.restaurantName) parts.push(a.restaurantName);
  if(a.query) parts.push(`“${a.query}”`);
  if(a.maxPrice) parts.push(`under ₹${a.maxPrice}`);
  if(a.vegOnly) parts.push('veg only');
  const items=a.cartItems||a.items; if(items) { const n=items.reduce((t,c)=>t+c.quantity,0); parts.push(`${n} item${n>1?'s':''}`); }
  if(a.orderId) parts.push(`order ${a.orderId}`);
  if(a.addressId) parts.push(`for ${placeName(a.addressId)}`);
  return parts.filter(Boolean).join(', ')||'Saved pickup addresses';
}
function gotBack(r){
  if(!r.success) return 'Could not complete this step';
  const d=r.data, n=(x,w)=>`${x} ${w}${x===1?'':'s'}`;
  if(d.restaurants) return n(d.restaurants.length,'restaurant')+' open';
  if(d.addresses) return placeName(d.resolution.defaultAddressId);
  if(d.categories) return n(d.categories.reduce((t,c)=>t+c.items.length,0),'dish')+' on the menu';
  if(d.products) return n(d.products.length,'product')+' in stock';
  if(d.items) return n(d.items.length,'dish')+' found';
  if(d.pricing) return `Total ₹${d.pricing.to_pay}`;
  if(d.bill) return `Total ₹${d.bill.to_pay}`;
  if(d.orderId) return `Order ID ${d.orderId}`;
  if(d.orders) return d.orders[0].orderStatus;
  if(d.status) return d.status;
  if(d.flushed) return 'Cart cleared';
  if(d.itemCount!==undefined) return n(d.itemCount,'item')+' in cart';
  return 'Done';
}
function renderMCP(){
  const n=SwiggyMCP.log.length; $('#mcpCount').textContent=n;
  const panel=$('#mcpPanel'); if(panel.classList.contains('hidden')) return;
  const food=SwiggyMCP.log.filter(e=>e.server==='food').length, im=n-food;
  $('#mcpBody').innerHTML=`<div class="mcp-mode"><b>Demo mode.</b> These are the Swiggy steps the app runs through Swiggy's Food and Instamart MCP servers. Results use sample data, so nothing is really ordered.</div>
    <div class="mcp-stats"><span class="pill pill-orange">Food · ${food}</span><span class="pill pill-insta">Instamart · ${im}</span></div>
    ${n?SwiggyMCP.log.map(e=>`<div class="mcp-call"><div class="p-row"><b class="mcp-title">${esc(MCP_TITLE[e.tool]||e.tool)}</b><span class="pill ${e.server==='food'?'pill-orange':'pill-insta'}">${e.server==='food'?'Food':'Instamart'}</span></div>
      <div class="mcp-io"><span>Asked for</span><p>${esc(askedFor(e.args))}</p></div>
      <div class="mcp-io"><span>Got back</span><p>${esc(gotBack(e.result))}</p></div>
      <div class="p-row mcp-foot"><span class="mcp-tool">Swiggy tool: ${esc(e.tool)}</span><span>${e.time.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span></div></div>`).join(''):'<p class="hint">Nothing yet. Use the student app and each Swiggy step appears here.</p>'}`;
}
function toggleMCP(open){ const p=$('#mcpPanel'); p.classList.toggle('hidden',!open); $('#mcpBtn').setAttribute('aria-expanded',open); if(open) renderMCP(); }
SwiggyMCP.onCall(()=>{ const b=$('#mcpBtn'); b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); renderMCP(); });

/* ---------- Render + events ---------- */
let current='student';
function render(){ renderStudent(); if(current==='warden')renderWarden(); if(current==='counter')renderCounter(); }
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===t));
  current=t.dataset.view;
  ['student','warden','counter'].forEach(v=>$('#v-'+v).classList.toggle('hidden',v!==current));
  const sec=$('#v-'+current); sec.classList.remove('view-in'); void sec.offsetWidth; sec.classList.add('view-in');
  moveInk(); window.scrollTo({top:0,behavior:'smooth'});
  if(current==='counter') lastResult=null;
  render();
});

document.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t) return;
  const d=t.dataset;
  if(d.mcp){toggleMCP(d.mcp==='open');return}
  if(t.id==='mcpBtn'){toggleMCP($('#mcpPanel').classList.contains('hidden'));return}
  if(d.inc) inc(d.inc);
  else if(d.dec) dec(d.dec);
  else if(d.rest){S.rest=d.rest;CampusMCP.openMenu(S.hostel,d.rest);S.view='menu';render()}
  else if(d.go){S.view=d.go;render()}
  else if(d.filter){S.filter=d.filter;if(d.filter==='Exam week'){S.filter='All';S.buddy=true;S.buddyFresh=true;ask('Light food for exam week');return}render()}
  else if(d.ask) ask(d.ask);
  else if(t.id==='openBuddy'){S.buddy=true;S.buddyFresh=true;render()}
  else if(t.id==='closeBuddy'){S.buddy=false;render()}
  else if(t.id==='swapH'){ if(S.order&&S.order.stage<4){toast('Finish your current order first');return} S.hostel=S.hostel==='boys'?'girls':'boys';S.cart={};toast('Showing '+H().name.toLowerCase());render()}
  else if(t.id==='place'){
    if(!canOrder()){toast('This slot is no longer taking orders');S.cart={};S.view='home';render();return}
    const carts=CampusMCP.prepareCarts(S.hostel,S.cart), over=carts.find(c=>!c.ok);
    if(over){toast(`${over.restaurantName} is over Swiggy's ₹1000 limit per order. Remove an item.`);render();return}
    const h=H(); h.orders++;
    const otp=String(Math.floor(1000+Math.random()*9000));
    S.order={batch:S.hostel==='boys'?'B-1408':'B-1406',otp,roll:'23CS147',items:cartCount(),stage:0,hostel:S.hostel,carts,swiggy:[]};
    QUEUE.unshift({hostel:S.hostel,roll:'23CS147',name:'Chandra M',items:cartCount(),batch:S.order.batch,otp,status:'Waiting',me:true});
    S.cart={};S.view='track';toast('Batch order placed');render();
  }
  else if(t.id==='nextStep'){S.order.stage++;
    if(S.order.stage===1) S.order.swiggy=CampusMCP.placeAtCutoff(S.order.hostel,S.order.carts);
    else CampusMCP.track(S.order.hostel,S.order.swiggy,S.order.stage);
    render()}
  else if(t.id==='newOrder'){S.order=null;S.view='home';render()}
  else if(d.pin!==undefined){
    if(d.pin==='⌫') S.pin=S.pin.slice(0,-1); else if(S.pin.length<4) S.pin+=d.pin;
    if(S.pin.length===4){
      if(S.pin==='1234'){S.wardenIn=true;S.pin='';renderWarden();$('#warden').classList.add('dash-in');return}
      renderWarden(); const c=$('#pinCard'); c.classList.add('shake'); S.pin=''; setTimeout(renderWarden,350); return;
    }
    renderWarden();
  }
  else if(d.ch){S.counterHostel=d.ch;lastResult=null;renderCounter()}
  else if(t.id==='signOut'){S.wardenIn=false;renderWarden()}
  else if(d.tog){
    if(d.tog==='boys'||d.tog==='girls'){const h=S.hostels[d.tog];h.slotOn=!h.slotOn;if(h.slotOn&&d.tog==='girls'&&h.orders===0)h.orders=6;toast(`${h.name} slot ${h.slotOn?'opened':'closed'}`)}
    if(d.tog==='lunch')S.lunch=!S.lunch;
    if(d.tog==='exam'){S.examVeg=!S.examVeg;Object.keys(S.cart).forEach(id=>{if(!ALL[id].v)delete S.cart[id]})}
    if(!H().slotOn && !S.order){S.cart={};}
    render();
  }
  else if(t.id==='verify'){
    const otp=[...document.querySelectorAll('[data-otp]')].map(i=>i.value).join('');
    const roll=$('#roll').value.trim().toUpperCase();
    const q=QUEUE.find(x=>x.roll===roll&&x.hostel===S.counterHostel);
    if(otp.length<4||!roll) lastResult={ok:false,title:'Missing details',msg:'Enter all 4 OTP digits and the roll number.'};
    else if(!q) lastResult={ok:false,title:'Roll number not in this batch',msg:`${roll} has no order at this pickup point. Check the hostel and slot.`};
    else if(q.status!=='Waiting') lastResult={ok:false,title:'Already collected',msg:`${q.name}'s order was handed over earlier. Do not hand over again.`};
    else if(q.otp!==otp) lastResult={ok:false,title:'OTP does not match',msg:'Ask the student to open the app and read the OTP again.'};
    else { q.status='Collected'; if(q.me&&S.order){S.order.stage=4} lastResult={ok:true,title:`✓ Hand over ${q.items} item${q.items>1?'s':''} to ${q.name}`,msg:`Roll no. ${q.roll} verified. Marked collected.`}; }
    render();
  }
});
document.addEventListener('input',e=>{
  const i=e.target; if(i.dataset.otp===undefined) return;
  i.value=i.value.replace(/\D/g,'').slice(0,1);
  if(i.value){const n=document.querySelector(`[data-otp="${+i.dataset.otp+1}"]`); (n||$('#roll')).focus()}
});
document.addEventListener('keydown',e=>{
  const i=e.target; if(i.dataset&&i.dataset.otp!==undefined&&e.key==='Backspace'&&!i.value){const p=document.querySelector(`[data-otp="${+i.dataset.otp-1}"]`);if(p)p.focus()}
});
setInterval(()=>{ if(S.closesIn>0){ S.closesIn--; if(S.closesIn===0){ if(!S.order) S.cart={}; render(); } } const c=$('#cd'); if(c)c.textContent=fmtT(S.closesIn) },1000);
render();

/* ---------- Tab ink, ripple, layout ---------- */
function moveInk(){
  const a=document.querySelector('.tab.active'), ink=document.querySelector('.tab-ink'); if(!a||!ink) return;
  ink.style.width=a.offsetWidth+'px'; ink.style.transform=`translateX(${a.offsetLeft-4}px)`;
}
function setTopbar(){ document.documentElement.style.setProperty('--tb',document.querySelector('.topbar').offsetHeight+'px'); moveInk(); }
window.addEventListener('resize',setTopbar); window.addEventListener('load',setTopbar); setTopbar();
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.btn,.tab,.chip,.pad button'); if(!b) return;
  const r=b.getBoundingClientRect(), d=document.createElement('span'), sz=Math.max(r.width,r.height);
  d.className='ripple'; d.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
  b.appendChild(d); setTimeout(()=>d.remove(),500);
});
