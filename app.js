import { db, onUser, signIn, signOut, resetPassword, onWriteError } from './store.js';

const ICON={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',bolt:'M13 3L5 14h6l-1 7 8-11h-6z',drop:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',flame:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3 0-6 1-9z',tool:'M14 7a4 4 0 0 1 5-3l-2.500 2.500 1 2 2 1L22 7a4 4 0 0 1-5.500 5L8 20.500a2 2 0 0 1-3-3L13.500 9z',spark:'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3',lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',basket:'M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6',fork:'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21V3c-2 1-3 4-3 7 0 2 1 3 3 3',cup:'M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M9 3v2M13 3v2',glass:'M5 4h14l-7 8zM12 12v8M8 20h8',car:'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3',bus:'M5 5h14v12H5zM5 11h14M8 17v3M16 17v3',park:'M9 20V5h5a4 4 0 0 1 0 8H9',bag:'M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2',plus:'M12 5v14M5 12h14',med:'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',plane:'M3 13l18-8-6 16-3-6z',ball:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM4 8c4 1 7 4 7 12M20 8c-4 1-7 5-7 12',note:'M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',gift:'M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-5 0-5-4-2-4 2 0 2 4 2 4s0-4 2-4c3 0 3 4-2 4z',wifi:'M3 9c5-5 13-5 18 0M6 13c3-3 9-3 12 0M9.500 16.500c1.500-1.200 3.500-1.200 5 0M12 20v.01',star:'M12 3l2.700 6 6.300.600-4.800 4.200 1.500 6.200L12 16.700 6.300 20l1.500-6.200L3 9.600 9.300 9z',swap:'M4 8h15l-4-4M20 16H5l4 4',list:'M4 6h16M4 12h16M4 18h10',chart:'M5 20V11M12 20V4M19 20v-6',repeat:'M4 12a7 7 0 0 1 12-5l3 3M19 5v5h-5M20 12a7 7 0 0 1-12 5l-3-3M5 19v-5h5',gear:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',x:'M6 6l12 12M18 6L6 18'};
const icon=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const KIND=[[/electric/i,'bolt'],[/heating/i,'flame'],[/water/i,'drop'],[/repair|building/i,'tool'],[/clean/i,'spark'],[/security/i,'lock'],[/phone|internet|sim|tv/i,'wifi'],[/grocer|suppl/i,'basket'],[/dining|food/i,'fork'],[/coffee/i,'cup'],[/drink/i,'glass'],[/bus|train/i,'bus'],[/park/i,'park'],[/car\b/i,'car'],[/shop|cloth/i,'bag'],[/medic|pharm/i,'med'],[/vacation|travel|flight/i,'plane'],[/sport/i,'ball'],[/music/i,'note'],[/gift/i,'gift'],[/rent|house/i,'home']];
const catIcon=c=>(KIND.find(([r])=>r.test(c))||[,{home:'home',food:'fork',move:'car',other:'star'}[groupOf(c)]])[1];
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const GROUPS=[['home','Home','--s1'],['food','Food and drink','--s2'],['move','Getting around','--s3'],['other','Everything else','--s4']];
const eur=c=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(c/100);
const eur0=c=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(c/100);
const pad=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const ymAdd=(m,n)=>{let t=+m.slice(0,4)*12+ +m.slice(5,7)-1+n;return Math.floor(t/12)+'-'+pad(t%12+1)};
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
const mName=m=>ML[+m.slice(5)-1]+' '+m.slice(0,4),dName=d=>+d.slice(8)+' '+MN[+d.slice(5,7)-1]+' '+d.slice(0,4);
const mk=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
/* "12,50", "1.234,50" and "1,234.50" all work; returns cents or NaN */
const cents=s=>{s=String(s).replace(/[€\s]/g,'');if(!/^\d[\d.,]*$/.test(s))return NaN;const i=Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));if(i>=0&&s.length-i-1<=2)s=s.slice(0,i).replace(/[.,]/g,'')+'.'+s.slice(i+1);else s=s.replace(/[.,]/g,'');return Math.round(parseFloat(s)*100)};
const num=c=>(c/100).toFixed(2);

let user=null,setup=null,cfg={a:'',b:'',cats:[]},all=[],byId={},reps=[],ready={m:0,r:0},me=null,edit=null,shown=60,paydir=null,focusM=null,allCats=false,csvRows=null,touchedCat=false;
const name=p=>p==='both'?'Each paid their own':cfg[p],other=p=>p==='a'?'b':'a';
const net=e=>e.p==='a'?e.a-e.sa:e.p==='b'?-e.sa:0; /* what the second person owes the first for this entry */
const groupOf=c=>cfg.cats.find(x=>x.n===c)?.g||'other';
const live=()=>all.filter(e=>!e.del),spend=()=>live().filter(e=>e.k!=='pay');
const catOpts=()=>{const known=new Set(cfg.cats.map(c=>c.n)),extra=[...new Set(spend().map(e=>e.c))].filter(c=>!known.has(c)).sort();return GROUPS.map(([g,l])=>{const cs=cfg.cats.filter(c=>c.g===g).map(c=>c.n).concat(g==='other'?extra:[]);return cs.length?`<optgroup label="${l}">`+cs.map(c=>`<option>${esc(c)}</option>`).join('')+'</optgroup>':''}).join('')};
const fill=(id,html)=>{const s=$(id),v=s.value;if(s._h===html)return;s._h=html;s.innerHTML=html;if([...s.options].some(o=>o.value===v))s.value=v};
let tt;const toast=(msg,undo,label='Undo')=>{const t=$('toast');t.hidden=false;t.firstChild.textContent=msg;const b=t.lastChild;b.hidden=!undo;b.textContent=label;b.onclick=()=>{t.hidden=true;undo()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,undo?(label==='Undo'?9000:60000):5000)};
const sleep=n=>new Promise(r=>setTimeout(r,n));

/* Storage: one document per month, months/2026-12 = {items:{id:entry}}. Writes merge field by field, so two phones can
   add to the same month offline and both entries survive. For the same entry, the last one to sync wins.
   Entry: d date, t title, c category, a cents, p payer (a|b|both), sa first person's share in cents, m split mode,
   v split value, k exp|pay, del 0|1, u updated */
const queue=async f=>f(),again=f=>f();
const put=async(month,items)=>db.doc('months/'+month).update({items});
const saveEntry=e=>{e.u=Date.now();return put(e.d.slice(0,7),{[e.id]:e})};
const fail=e=>{console.error(e);toast(e?.code==='permission-denied'?'Not saved: this login isn’t allowed to change the expenses.':e?.code==='resource-exhausted'?'Not saved: today’s free limit is used up. Try again tomorrow.':'Not saved. Please try again.')};
onWriteError(fail);

/* ---------- Form ---------- */
const shares=(a,p,m,v)=>{ /* first person's share */
 if(m==='allA')return a;if(m==='allB')return 0;
 if(m==='pct'){const x=parseFloat(String(v).replace(',','.'));return x>=0&&x<=100?Math.round(a*x/100):NaN}
 if(m==='amt'){const x=cents(v);return x>=0&&x<=a?x:NaN}
 const h=Math.floor(a/2);return p==='b'?h:a-h};
const readForm=()=>{const a=cents($('f-amt').value),p=$('f-payer').value,m=$('f-mode').value,v=$('f-val').value;return{a,p,m,v,sa:shares(a,p,m,v)}};
const splitLine=()=>{const f=readForm(),m=f.m,ok=f.a>0&&!Number.isNaN(f.sa);$('valwrap').hidden=m!=='pct'&&m!=='amt';$('vallabel').textContent=cfg.a+(m==='pct'?"'s share (%)":"'s share (€)");
 $('splitline').innerHTML=ok?duo(f.sa,f.a-f.sa,eur):f.a>0?`<small>${m==='pct'?'Enter a percentage from 0 to 100.':'Enter an amount up to the total.'}</small>`:'';segs()};
/* A bar shared between the two people, with both amounts under it */
const duo=(x,z,f)=>`<div class="duo"><i class="${x?'':'z'}" style="flex-grow:${x||0}"></i><i class="${z?'':'z'}" style="flex-grow:${z||0}"></i></div><div class="pp"><span>${esc(cfg.a)} <b>${f(x)}</b></span><span>${esc(cfg.b)} <b>${f(z)}</b></span></div>`;
const press=(id,v)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===v)};
const segs=()=>{press('s-payer',$('f-payer').value);press('s-mode',$('f-mode').value);press('quick',$('f-cat').value)};
for(const[box,sel]of[['s-payer','f-payer'],['s-mode','f-mode'],['quick','f-cat']])$(box).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(sel).value=b.dataset.v;$(sel).dispatchEvent(new Event('input',{bubbles:true}));if(sel==='f-mode'&&!$('valwrap').hidden)$('f-val').focus()};
const segFrom=(box,sel,short)=>{const h=[...$(sel).options].map(o=>`<button type="button" data-v="${esc(o.value)}">${esc(short[o.value]||o.text)}</button>`).join('');if($(box)._h!==h)$(box).innerHTML=$(box)._h=h};
const resetForm=()=>{edit=null;touchedCat=false;$('f-title').value=$('f-amt').value=$('f-val').value=$('f-cat').value='';$('f-date').value=today();$('f-mode').value='eq';$('f-payer').value=me||'a';$('f-rep').checked=false;$('ferr').textContent='';formMode();splitLine()};
const openSheet=()=>{if(!$('sheet').open)$('sheet').showModal();if(!edit)$('f-amt').focus()};
const closeSheet=()=>$('sheet').close();
const formMode=()=>{const r=edit?.rep;$('formtitle').textContent=!edit?'Add an expense':r?'Edit repeating expense':'Edit '+(edit.k==='pay'?'payment':'expense');$('save').textContent=edit?'Save changes':'Add expense';$('del').hidden=!edit;$('again').hidden=!!edit;$('repwrap').hidden=!!edit};
const openEdit=(e,rep)=>{edit={id:e.id,rep:!!rep,k:e.k};if(![...$('f-cat').options].some(o=>o.value===e.c))$('f-cat').add(new Option(e.c));$('f-title').value=e.t;$('f-amt').value=num(e.a);$('f-cat').value=e.c;$('f-payer').value=e.p;$('f-date').value=rep?ymAdd(e.last,1)+'-'+pad(Math.min(e.day,dim(ymAdd(e.last,1)))):e.d;$('f-mode').value=e.m;$('f-val').value=e.v||'';$('ferr').textContent='';formMode();splitLine();openSheet();$('sheet').scrollTop=0};
const dim=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
$('form').addEventListener('input',ev=>{$('ferr').textContent='';if(ev.target.id==='f-cat')touchedCat=true;if(ev.target.id==='f-title'&&!edit&&!touchedCat){const t=ev.target.value.trim().toLowerCase(),h=t&&spend().find(e=>e.t.toLowerCase()===t);if(h)$('f-cat').value=h.c}splitLine()});
$('form').addEventListener('submit',async ev=>{ev.preventDefault();if(!me)return;
 const f=readForm(),t=$('f-title').value.trim(),c=$('f-cat').value,d=$('f-date').value;
 const bad=(id,m)=>{$('ferr').textContent=m;$(id).focus()},more=ev.submitter?.value==='again';
 if(!(f.a>0))return bad('f-amt','Enter an amount above zero.');
 if(!t)return bad('f-title','Say what the expense was for.');
 if(!c)return bad('f-cat','Choose a category.');
 if(Number.isNaN(f.sa))return bad('f-val','The split doesn’t add up yet.');
 if(!/^\d{4}-\d\d-\d\d$/.test(d))return bad('f-date','Pick a date.');
 const core={t,c,a:f.a,p:f.p,sa:f.sa,m:f.m,v:f.m==='pct'||f.m==='amt'?f.v:''};$('save').disabled=true;
 try{
  if(edit?.rep){const r=reps.find(x=>x.id===edit.id),day=+d.slice(8);await queue(()=>again(()=>db.doc('recurring/'+edit.id).update({...core,day,last:ymAdd(d.slice(0,7),-1)})));toast('Repeating expense updated');closeSheet()}
  else if(edit){const old=byId[edit.id],e={...old,...core,d};await saveEntry(e);if(old.d.slice(0,7)!==d.slice(0,7))await put(old.d.slice(0,7),{[old.id]:{del:1,u:old.u||1}});toast('Changes saved',()=>restore(old,e));closeSheet()}
  else{const e={id:mk(),k:'exp',del:0,d,...core};await saveEntry(e);
   if($('f-rep').checked){const prev=ymAdd(today().slice(0,7),-1),dm=d.slice(0,7);const id=mk();await queue(()=>again(()=>db.doc('recurring/'+id).set({...core,day:+d.slice(8),last:dm>prev?dm:prev,on:true})))}
   if(more){const keep=d;resetForm();$('f-date').value=keep;$('ferr').textContent=`${t} added, ${eur(e.a)}. Next one:`;$('sheet').scrollTop=0;$('f-amt').focus()}else{closeSheet();toast(`${t} added`,()=>remove(e,true))}}
 }catch(e){fail(e)}$('save').disabled=false});
const restore=async(old,cur)=>{try{await saveEntry({...old});if(cur.d.slice(0,7)!==old.d.slice(0,7))await put(cur.d.slice(0,7),{[old.id]:{del:1,u:1}})}catch(e){fail(e)}};
const remove=async(e,quiet)=>{try{await saveEntry({...e,del:1});if(!quiet)toast(`${e.t} deleted`,()=>saveEntry({...e,del:0}).catch(fail))}catch(x){fail(x)}};
$('cancel').onclick=closeSheet;$('sheet').addEventListener('close',resetForm);$('new').onclick=()=>{resetForm();openSheet()};
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')&&!$('f-amt').value&&!$('f-title').value)closeSheet()});
$('del').onclick=async()=>{const x=edit;closeSheet();if(!x.rep)return remove(byId[x.id]);const r=reps.find(z=>z.id===x.id);dropRep(r)};
const dropRep=async r=>{const{id,...body}=r;try{await queue(()=>db.doc('recurring/'+id).delete());toast(`${r.t} no longer repeats`,()=>queue(()=>db.doc('recurring/'+id).set(body)).catch(fail))}catch(e){fail(e)}};

/* ---------- Settle up ---------- */
const total=()=>live().reduce((s,e)=>s+net(e),0);
const payText=()=>$('paywho').textContent=`${cfg[paydir]} pays ${cfg[other(paydir)]}`;
$('paybtn').onclick=()=>{const b=total();paydir=b>=0?'b':'a';$('payamt').value=b?num(Math.abs(b)):'';$('paydate').value=today();payText();$('pay').hidden=false;$('paybtn').hidden=$('sides').hidden=true;$('payamt').focus()};
const payClose=()=>{$('pay').hidden=true;$('paybtn').hidden=$('sides').hidden=false};
$('paycancel').onclick=payClose;$('payswap').onclick=()=>{paydir=other(paydir);payText()};
$('pay').addEventListener('submit',async ev=>{ev.preventDefault();const a=cents($('payamt').value),d=$('paydate').value;if(!(a>0)||!d)return toast('Enter an amount and a date.');
 const p=paydir,e={id:mk(),k:'pay',del:0,d,t:`${cfg[p]} paid ${cfg[other(p)]}`,c:'Payment',a,p,sa:p==='a'?0:a,m:p==='a'?'allB':'allA',v:''};
 try{await saveEntry(e);payClose();toast('Payment recorded',()=>remove(e,true))}catch(x){fail(x)}});

/* ---------- Expenses ---------- */
function drawExpenses(){
 const b=total(),d=b>0?'b':'a',o=other(d);
 $('owe').textContent=!b?(all.length?'You’re all square':'Nothing to settle'):me===d?`You owe ${cfg[o]}`:me===o?`${cfg[d]} owes you`:`${cfg[d]} owes ${cfg[o]}`;$('bal').textContent=eur(Math.abs(b));
 const m=today().slice(0,7),mn=ML[+m.slice(5)-1],ms=spend().filter(e=>e.d.startsWith(m)),sum=ms.reduce((s,e)=>s+e.a,0);
 let pa=0,pb=0;for(const e of ms)if(e.p==='a')pa+=e.a;else if(e.p==='b')pb+=e.a;else{pa+=e.sa;pb+=e.a-e.sa}
 $('half').style.width=(sum?Math.min(78,Math.max(22,pb/sum*100)):50)+'%';
 $('sides').innerHTML=`<span>${esc(cfg.a)} paid in ${mn}<b>${eur(pa)}</b></span><span>${esc(cfg.b)} paid in ${mn}<b>${eur(pb)}</b></span>`;
 const gs=GROUPS.map(([g,l,v])=>[l,v,ms.reduce((s,e)=>s+(groupOf(e.c)===g?e.a:0),0)]).filter(x=>x[2]).sort((x,y)=>y[2]-x[2]);
 $('month').innerHTML=sum?`<h2><span>${mn}</span><span>${eur(sum)}</span></h2><div class="stack">${gs.map(([,v,a])=>`<i style="flex:${a} 1 0;background:var(${v})"></i>`).join('')}</div><div class="keys">${gs.map(([l,v,a])=>`<span><i class="dot" style="background:var(${v})"></i>${l}<b>${eur0(a)}</b></span>`).join('')}</div>`:`<h2>${mn}</h2><p class="soft">No expenses yet this month.</p>`;
 const months=[...new Set(live().map(e=>e.d.slice(0,7)))].sort().reverse();
 fill('q-month','<option value="">All</option>'+months.map(x=>`<option value="${x}">${mName(x)}</option>`).join(''));
 const s=$('q').value.trim().toLowerCase(),c=$('q-cat').value,p=$('q-payer').value,qm=$('q-month').value,on=s||c||p||qm;
 const L=live().filter(e=>(!s||(e.t+' '+e.c).toLowerCase().includes(s))&&(!c||e.c===c)&&(!p||e.p===p)&&(!qm||e.d.startsWith(qm)));
 $('found').textContent=on?`${L.length} found, ${eur(L.reduce((x,e)=>x+(e.k==='pay'?0:e.a),0))} in expenses`:'';
 if(!L.length){$('list').innerHTML=!ready.m?'':on?'<p class="empty">Nothing matches these filters.</p>':'<div class="empty"><h3>No expenses yet</h3><p class="soft">Tap the plus button to add one, or <a href="#setup" style="color:inherit">bring in your Splitwise history</a>.</p></div>';$('more').hidden=true;return}
 const sums={};for(const e of L)if(e.k!=='pay')sums[e.d.slice(0,7)]=(sums[e.d.slice(0,7)]||0)+e.a;
 let h='',cur='';for(const e of L.slice(0,shown)){const k=e.d.slice(0,7);if(k!==cur){cur=k;h+=`<div class="mh"><h3>${mName(k)}</h3><span>${eur(sums[k]||0)}</span></div>`}
  const n=net(e),pay=e.k==='pay';const day=+e.d.slice(8)+' '+MN[+e.d.slice(5,7)-1],who=e.p==='both'?'each paid their own':(me===e.p?'you':cfg[e.p])+' paid',gets=n>0?'a':'b';
  h+=`<button class="item" type="button" data-id="${esc(e.id)}"><span class="ic${pay?' pay"':`" style="background:var(${GROUPS.find(g=>g[0]===groupOf(e.c))[2]})"`}>${icon(pay?'swap':catIcon(e.c))}</span><span><b>${esc(e.t)}</b><small>${pay?day+', payment':esc(day+', '+who)}</small></span><span class="n"><b>${eur(e.a)}</b><small>${pay||!n?'':(me===gets?'you get ':'you owe ')+eur(Math.abs(n))}</small></span></button>`}
 $('list').innerHTML=h;$('more').hidden=L.length<=shown}
$('list').onclick=ev=>{const b=ev.target.closest('.item');if(b)openEdit(byId[b.dataset.id])};
$('more').onclick=()=>{shown+=120;drawExpenses()};
for(const i of['q','q-cat','q-payer','q-month'])$(i).addEventListener('input',()=>{shown=60;drawExpenses()});

$('ftoggle').onclick=()=>{const o=$('more-f').hidden;$('more-f').hidden=!o;$('ftoggle').setAttribute('aria-expanded',o);$('ftoggle').textContent=o?'Hide filters':'Filter';if(!o){$('q-cat').value=$('q-payer').value=$('q-month').value='';drawExpenses()}};

/* ---------- Graphs ---------- */
function drawGraphs(){
 const R=$('g-range').value,sc=$('g-scope').value,ct=$('g-cat').value,val=e=>sc==='a'?e.sa:sc==='b'?e.a-e.sa:e.a,yr=R==='all',cur=today().slice(0,7);
 const E=spend().filter(e=>!ct||e.c===ct);let keys=[];
 if(yr){const ys=E.map(e=>+e.d.slice(0,4)),lo=Math.min(...ys,+cur.slice(0,4)),hi=Math.max(...ys,+cur.slice(0,4));for(let y=lo;y<=hi;y++)keys.push(String(y))}
 else for(let i=R-1;i>=0;i--)keys.push(ymAdd(cur,-i));
 const kOf=e=>e.d.slice(0,yr?4:7),lab=k=>yr?k:mName(k),data=Object.fromEntries(keys.map(k=>[k,{t:0,home:0,food:0,move:0,other:0}])),inR=E.filter(e=>data[kOf(e)]);
 for(const e of inR){const x=data[kOf(e)],v=val(e);x.t+=v;x[groupOf(e.c)]+=v}
 if(focusM&&!data[focusM])focusM=null;
 const last=keys.at(-1),prev=keys.at(-2),firstUsed=keys.findIndex(k=>data[k].t),used=firstUsed<0?0:keys.length-firstUsed,sum=keys.reduce((s,k)=>s+data[k].t,0);
 $('fig').innerHTML=`<div class="key"><small>${yr?last:ML[+last.slice(5)-1]} so far</small><b>${eur0(data[last].t)}</b></div><div><small>${prev?(yr?prev:ML[+prev.slice(5)-1]):'Before'}</small><b>${prev?eur0(data[prev].t):'–'}</b></div><div><small>Average per ${yr?'year':'month'}</small><b>${eur0(used?sum/used:0)}</b></div>`;
 $('charttitle').textContent=(ct||'Spending')+(yr?' by year':' by month');
 const act=GROUPS.filter(([g])=>keys.some(k=>data[k][g]>0));
 $('legend').innerHTML=act.map(([g,l,c])=>`<span><i style="background:var(${c})"></i>${l}</span>`).join('')||'<span class="soft">No expenses in this period yet.</span>';
 /* stacked columns */
 const svg=$('chart'),W=svg.clientWidth||600,H=300,L=52,B=26,T=12,mx=Math.max(...keys.map(k=>data[k].t),100),raw=mx/4,pw=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(x=>x*pw).find(x=>x>=raw),top=Math.ceil(mx/st)*st,y=v=>H-B-(H-B-T)*v/top,bw=(W-L)/keys.length,w=Math.min(24,bw*.66);
 let s='';for(let v=0;v<=top+1;v+=st)s+=`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${eur0(v)}</text>`;
 const skip=Math.ceil((yr?44:34)/bw);
 keys.forEach((k,i)=>{const x=L+bw*i+(bw-w)/2;let acc=0;const seg=GROUPS.filter(([g])=>data[k][g]>0);
  seg.forEach(([g,,c],j)=>{const y1=y(acc),y0=y(acc+data[k][g]),h=Math.max(y1-y0-(j?2:0),1),end=j===seg.length-1,r=end?Math.min(4,h,w/2):0;acc+=data[k][g];
   s+=`<path fill="var(${c})" opacity="${focusM&&focusM!==k?.35:1}" d="M${x} ${y0+h}V${y0+r}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}V${y0+h}z"/>`});
  if((keys.length-1-i)%skip===0)s+=`<text x="${x+w/2}" y="${H-6}" text-anchor="middle">${yr?k:MN[+k.slice(5)-1]}</text>`;
  s+=`<rect class="hit${focusM===k?' on':''}" data-k="${k}" tabindex="0" role="button" aria-label="${lab(k)}: ${eur(data[k].t)}" x="${L+bw*i}" y="${T}" width="${bw}" height="${H-B-T}"/>`});
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;
 const tip=$('tip'),show=(r)=>{const k=r.dataset.k,b=r.getBoundingClientRect();tip.innerHTML=`<b>${lab(k)}</b>`+act.filter(([g])=>data[k][g]).reverse().map(([g,l])=>`<div><span>${l}</span><span>${eur(data[k][g])}</span></div>`).join('')+`<div><b>Total</b><b>${eur(data[k].t)}</b></div>`;tip.hidden=false;tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,b.left+b.width/2-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,b.top-tip.offsetHeight-6)+'px'},hide=()=>tip.hidden=true;
 for(const r of svg.querySelectorAll('.hit')){r.onpointerenter=()=>show(r);r.onfocus=()=>show(r);r.onpointerleave=r.onblur=hide;r.onclick=()=>{hide();focusM=focusM===r.dataset.k?null:r.dataset.k;drawGraphs()};r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();r.onclick()}}}
 /* categories and people follow the clicked column */
 const F=focusM?inR.filter(e=>kOf(e)===focusM):inR,C={};for(const e of F)C[e.c]=(C[e.c]||0)+val(e);
 const cs=Object.entries(C).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),cm=cs[0]?.[1]||1;
 $('cattitle').textContent=focusM?`Where ${lab(focusM)} went`:'Where the money went';
 $('cats').innerHTML=(allCats?cs:cs.slice(0,10)).map(([c,v])=>`<div class="bar"><span>${esc(c)}</span><b>${eur0(v)}</b><i style="width:${v/cm*100}%"></i></div>`).join('')||'<p class="soft">Nothing to show yet.</p>';
 $('catmore').hidden=cs.length<=10;$('catmore').textContent=allCats?'Show the top 10':`Show all ${cs.length} categories`;
 let pa=0,pb=0,sa=0,sb=0;for(const e of F){sa+=e.sa;sb+=e.a-e.sa;if(e.p==='a')pa+=e.a;else if(e.p==='b')pb+=e.a;else{pa+=e.sa;pb+=e.a-e.sa}}
 const sp=(l,x,z)=>`<div style="margin-bottom:26px"><h3 style="margin-bottom:8px">${l}</h3>${duo(x,z,eur0)}</div>`;
 $('people').innerHTML=F.length?sp('Paid',pa,pb)+sp('Share of the costs',sa,sb):'<p class="soft">Nothing to show yet.</p>';
 $('gtable').innerHTML=`<table><thead><tr><th>${yr?'Year':'Month'}</th>${GROUPS.map(g=>`<th>${g[1]}</th>`).join('')}<th>Total</th></tr></thead><tbody>${[...keys].reverse().map(k=>`<tr><td>${lab(k)}</td>${GROUPS.map(g=>`<td>${eur(data[k][g[0]])}</td>`).join('')}<td><b>${eur(data[k].t)}</b></td></tr>`).join('')}</tbody></table>`}
for(const i of['g-range','g-scope','g-cat'])$(i).addEventListener('input',()=>{focusM=null;drawGraphs()});
$('catmore').onclick=()=>{allCats=!allCats;drawGraphs()};

/* ---------- Repeating ---------- */
function drawReps(){$('reps').innerHTML=reps.map(r=>{const nx=ymAdd(r.last,1),d=nx+'-'+pad(Math.min(r.day,dim(nx)));return`<div class="rep"><span class="ic" style="background:var(${GROUPS.find(g=>g[0]===groupOf(r.c))[2]})">${icon(catIcon(r.c))}</span><div><b>${esc(r.t)}, ${eur(r.a)}</b><br><small>${esc(r.c)}, ${r.p==='both'?'each pays their own':esc(cfg[r.p])+' pays'}. ${r.on===false?'Paused':'Next: '+dName(d)}</small></div><div class="row"><button type="button" data-e="${esc(r.id)}">Edit</button><button type="button" data-p="${esc(r.id)}">${r.on===false?'Resume':'Pause'}</button></div></div>`}).join('')||(ready.r?'<p class="empty" style="padding-top:8px">Nothing repeats yet. Rent and bills are good ones to start with.</p>':'')}
$('reps').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const r=reps.find(x=>x.id===(b.dataset.e||b.dataset.p));if(b.dataset.e)return openEdit(r,true);
 const on=r.on===false,prev=ymAdd(today().slice(0,7),-1);queue(()=>db.doc('recurring/'+r.id).update(on?{on,last:r.last>prev?r.last:prev}:{on})).catch(fail)};
/* Only with confirmed data, so a phone that was offline never overwrites an entry the other one changed */
let gen=false;async function addDue(){if(gen||!me||!ready.m||!ready.r)return;gen=true;try{const t=today();
 for(const r of [...reps]){if(r.on===false)continue;let n=0,last=r.last;for(let m=ymAdd(r.last,1);n++<24;m=ymAdd(m,1)){const d=m+'-'+pad(Math.min(r.day,dim(m)));if(d>t)break;const id='r'+r.id+m.replace('-','');
  if(!byId[id])await saveEntry({id,k:'exp',del:0,d,t:r.t,c:r.c,a:r.a,p:r.p,sa:r.sa,m:r.m,v:r.v||''});last=m}
  if(last!==r.last)await queue(()=>db.doc('recurring/'+r.id).update({last}))}}catch(e){console.error(e)}gen=false}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){addDue();draw()}});

/* ---------- Setup ---------- */
const saveCfg=async p=>db.doc('setup/main').update(p);
$('names').addEventListener('submit',async ev=>{ev.preventDefault();const a=$('n-a').value.trim(),b=$('n-b').value.trim();if(!a||!b||a===b)return toast('Enter two different names.');await saveCfg({a,b});toast('Names saved')});
$('newcat').addEventListener('submit',ev=>{ev.preventDefault();const n=$('c-name').value.trim();if(!n)return;if(cfg.cats.some(c=>c.n.toLowerCase()===n.toLowerCase()))return toast('That category already exists.');$('c-name').value='';saveCfg({cats:[...cfg.cats,{n,g:$('c-group').value}].sort((x,y)=>x.n.localeCompare(y.n))})});
const gOpts=g=>GROUPS.map(([k,l])=>`<option value="${k}"${k===g?' selected':''}>${l}</option>`).join('');
function drawSetup(){const h=cfg.cats.map((c,i)=>`<div class="cr"><span>${esc(c.n)}</span><select data-i="${i}" aria-label="Group for ${esc(c.n)}">${gOpts(c.g)}</select><button type="button" data-i="${i}" aria-label="Remove ${esc(c.n)}">Remove</button></div>`).join('');if($('catlist')._h!==h)$('catlist').innerHTML=$('catlist')._h=h}
$('catlist').addEventListener('change',e=>saveCfg({cats:cfg.cats.map((c,i)=>i==e.target.dataset.i?{...c,g:e.target.value}:c)}));
$('catlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const old=cfg.cats;saveCfg({cats:old.filter((c,i)=>i!=b.dataset.i)});toast(`${old[b.dataset.i].n} removed`,()=>saveCfg({cats:old}))});
const parseCSV=t=>{const R=[];let r=[],f='',Q=false;t=t.replace(/^\uFEFF/,'');const sep=(t.split('\n').find(l=>/date/i.test(l))||'').includes(';')?';':',';for(let i=0;i<t.length;i++){const c=t[i];if(Q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else Q=false}else f+=c}else if(c==='"')Q=true;else if(c===sep){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);R.push(r);r=[];f=''}else f+=c}if(f||r.length){r.push(f);R.push(r)}return R};
const sgn=s=>{s=String(s||'').trim();const n=s.startsWith('-'),c=cents(s.replace(/^[-+]/,''));return n?-c:c};
const hash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){a=(a*33^s.charCodeAt(i))>>>0;b=(b*31^s.charCodeAt(i))>>>0}return a.toString(36)+b.toString(36)};
/* Splitwise rows give each person's net: positive = is owed, negative = owes */
function convert(rows,ia,ib){const seen={},out=[],skip={cur:0,more:0,bad:0};const H=rows[0].map(x=>x.trim().toLowerCase()),D=H.indexOf('date'),T=H.indexOf('description'),C=H.indexOf('category'),A=H.indexOf('cost'),U=H.indexOf('currency');
 for(const r of rows.slice(1)){let d=(r[D]||'').trim().slice(0,10);if(!d&&!(r[A]||'').trim())continue;if(/total balance/i.test(r[T]||''))continue;const g=d.match(/^(\d\d?)[/.](\d\d?)[/.](\d{4})$/);if(g)d=g[3]+'-'+pad(g[2])+'-'+pad(g[1]);const a=sgn(r[A]);if(!/^\d{4}-\d\d-\d\d$/.test(d)||!(a>0)){skip.bad++;continue}
  if(U>=0&&r[U]&&r[U].trim()!=='EUR'){skip.cur++;continue}const na=sgn(r[ia]),nb=sgn(r[ib]);if(!Number.isFinite(na)||!Number.isFinite(nb)||Math.abs(na+nb)>1||Math.abs(na)>a+1){skip.more++;continue}
  const c=(r[C]||'General').trim(),t=(r[T]||c).trim().slice(0,120),pay=/^payment$/i.test(c),p=na>0?'a':na<0?'b':'both',sa=na>0?Math.max(a-na,0):na<0?Math.min(-na,a):Math.round(a/2),half=Math.abs(sa-(a-sa))<=1;
  const key=[d,t,c,a,na].join('|');seen[key]=(seen[key]||0)+1;out.push({id:'i'+hash(key+'|'+seen[key]),k:pay?'pay':'exp',del:0,d,t,c:pay?'Payment':c,a,p,sa,m:half?'eq':sa===a?'allA':sa===0?'allB':'amt',v:half||sa===a||!sa?'':num(sa),u:1})}
 return{out,skip}}
$('csv').addEventListener('change',async ev=>{const f=ev.target.files[0];if(!f)return;let rows=parseCSV(await f.text());const i=rows.findIndex(r=>{const h=r.map(x=>x.trim().toLowerCase());return h.includes('date')&&h.includes('cost')&&h.includes('description')});if(i<0){csvRows=null;$('preview').innerHTML='<p>This doesn’t look like a Splitwise export. It needs Date, Description and Cost columns.</p>';return}
 csvRows=rows.slice(i);const known=['date','description','category','cost','currency','paid by','type',''],cols=csvRows[0].map((x,j)=>[x.trim(),j]).filter(([x])=>!known.includes(x.toLowerCase()));if(cols.length<2){$('preview').innerHTML='<p>I couldn’t find a column for each person in this file.</p>';return}
 const guess=(n,no)=>(cols.find(([x,j])=>j!==no&&x.toLowerCase().includes(n.toLowerCase().split(' ')[0]))||cols.find(([,j])=>j!==no))[1];
 let ga=cols.find(([x])=>x.toLowerCase().includes(cfg.a.toLowerCase().split(' ')[0]))?.[1],gb=guess(cfg.b,ga??-1);ga??=guess(cfg.a,gb);
 const o=s=>cols.map(([x,j])=>`<option value="${j}"${j===s?' selected':''}>${esc(x)}</option>`).join('');
 $('preview').innerHTML=`<div class="row"><label class="grow">${esc(cfg.a)} in the file<select id="ca">${o(ga)}</select></label><label class="grow">${esc(cfg.b)} in the file<select id="cb">${o(gb)}</select></label></div><p id="pv" style="margin:12px 0"></p><button class="main" type="button" id="doimp">Import</button>`;
 $('ca').onchange=$('cb').onchange=pv;$('doimp').onclick=doImport;pv()});
let batch=[];function pv(){const ia=+$('ca').value,ib=+$('cb').value,b=$('doimp');if(ia===ib){$('pv').textContent='Choose a different column for each person.';b.disabled=true;return}
 const{out,skip}=convert(csvRows,ia,ib);batch=out.filter(e=>!byId[e.id]);const n=out.reduce((s,e)=>s+net(e),0),ds=out.map(e=>e.d).sort(),x=[];if(out.length-batch.length)x.push(`${out.length-batch.length} already imported`);if(skip.cur)x.push(`${skip.cur} not in euros`);if(skip.more)x.push(`${skip.more} involving other people`);if(skip.bad)x.push(`${skip.bad} unreadable`);
 $('pv').textContent=(out.length?`${batch.length} new entries, from ${dName(ds[0])} to ${dName(ds.at(-1))}. The file’s balance: ${n?`${n>0?cfg.b:cfg.a} owes ${n>0?cfg.a:cfg.b} ${eur(Math.abs(n))}`:'all square'}. Check that it matches Splitwise.`:'No usable rows found.')+(x.length?` Skipped: ${x.join(', ')}.`:'');b.disabled=!batch.length||!ready.m;if(!ready.m)$('pv').textContent+=' Go online to import.';b.textContent=`Import ${batch.length} entries`}
async function doImport(){const b=$('doimp'),g={};b.disabled=true;for(const e of batch){const k=e.d.slice(0,7);(g[k]??={})[e.id]=e}const ks=Object.keys(g).sort();let i=0;try{for(const k of ks){b.textContent=`Saving ${++i} of ${ks.length} months…`;await put(k,g[k]);await sleep(120)}$('preview').innerHTML='<p>Done. Your history is in <a href="#expenses" style="color:inherit">Expenses</a> and <a href="#graphs" style="color:inherit">Graphs</a>.</p>';$('csv').value=''}catch(e){fail(e);b.textContent='Try again';b.disabled=false;pv()}}
$('export').onclick=async()=>{const c=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s,rows=[['Date','Description','Category','Cost','Currency',cfg.a,cfg.b,'Paid by']].concat([...live()].reverse().map(e=>[e.d,e.t,e.c,num(e.a),'EUR',num(net(e)),num(-net(e)),e.p==='both'?'Both':cfg[e.p]]));
 const text='\uFEFF'+rows.map(r=>r.map(c).join(',')).join('\r\n'),file=new File([text],'shared-expenses-'+today()+'.csv',{type:'text/csv'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')toast('Sharing didn’t work. Try from a computer.')}return}
 const l=document.createElement('a');l.href=URL.createObjectURL(file);l.download=file.name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)};

/* ---------- Shell ---------- */
const VIEWS=['expenses','graphs','repeating','setup'];const view=()=>VIEWS.find(v=>'#'+v===location.hash)||'expenses';
function route(){const v=me?view():'';$('nav').hidden=$('who').hidden=!me;$('hero').hidden=v!=='expenses';$('title').textContent={graphs:'Graphs',repeating:'Repeating',setup:'Setup'}[v]||'Shared expenses';for(const x of VIEWS)$('v-'+x).hidden=x!==v;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$('tip').hidden=true;draw()}
function draw(){if(!me)return;const v=view();if(v==='expenses')drawExpenses();else if(v==='graphs')drawGraphs();else if(v==='repeating')drawReps();else drawSetup()}
function lists(){const P=['a','b'].map(p=>`<option value="${p}">${esc(cfg[p])}</option>`).join('');
 $('who').textContent=(cfg[me]||'').slice(0,1).toUpperCase();$('who').className='av '+(me||'');$('who').title='Signed in as '+(cfg[me]||'');$('account').textContent=user?`${cfg[me]||''}, ${user.email}`:'';
 fill('f-payer',P+'<option value="both">Each paid their own</option>');fill('q-payer','<option value="">Anyone</option>'+P);
 fill('f-mode',`<option value="eq">50 / 50</option><option value="pct">By percentage</option><option value="amt">Exact amounts</option><option value="allA">All ${esc(cfg.a)}’s cost</option><option value="allB">All ${esc(cfg.b)}’s cost</option>`);
 fill('g-scope',`<option value="">Both of us</option><option value="a">${esc(cfg.a)}’s share</option><option value="b">${esc(cfg.b)}’s share</option>`);
 const c=catOpts();fill('f-cat','<option value="">Choose…</option>'+c);fill('q-cat','<option value="">All</option>'+c);fill('g-cat','<option value="">All</option>'+c);
 segFrom('s-payer','f-payer',{both:'Each their own'});segFrom('s-mode','f-mode',{eq:'50/50',pct:'%',amt:'€',allA:'All '+cfg.a,allB:'All '+cfg.b});
 const cc={},since=ymAdd(today().slice(0,7),-5);for(const e of spend())if(e.d>=since)cc[e.c]=(cc[e.c]||0)+1;const top=Object.keys(cc).sort((x,y)=>cc[y]-cc[x]).slice(0,5);const qh=top.map(c=>`<button type="button" data-v="${esc(c)}">${esc(c)}</button>`).join('');if($('quick')._h!==qh)$('quick').innerHTML=$('quick')._h=qh;$('quick').hidden=!top.length;
 const cnt={};for(const e of spend())cnt[e.t]=(cnt[e.t]||0)+1;const t=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([x])=>`<option value="${esc(x)}">`).join('');if($('titles')._h!==t)$('titles').innerHTML=$('titles')._h=t;
 for(const p of['a','b'])if(document.activeElement!==$('n-'+p))$('n-'+p).value=cfg[p];splitLine()}
$('c-group').innerHTML=gOpts('other');for(const x of document.querySelectorAll('[data-i]'))x.insertAdjacentHTML('afterbegin',icon(x.dataset.i));
addEventListener('hashchange',()=>{route();if(!edit)scrollTo(0,0)});let cw=0;const ro=new ResizeObserver(()=>{const w=$('chart').clientWidth;if(w&&w!==cw){cw=w;drawGraphs()}});ro.observe($('chart'));

/* ---------- Sign in, first setup, sync ---------- */
const CATS='Beauty:other|Bus/train:move|Car - Cleaning:move|Car - Gas:move|Car - Repair:move|Car - Tolls:move|Clothes cleaning:other|Coffee:food|Commission:other|Dining out:food|Drinks:food|Entertainment:other|Gifts:other|Greek:other|Groceries:food|House - Building:home|House - Cleaning:home|House - Electricity:home|House - Heating:home|House - Repair:home|House - Security:home|House - Supplies:home|House - Water:home|Medical expenses:other|Music:other|Parking:move|Rent:home|SIM:other|Shopping:other|Sport:other|TV/Phone/Internet:home|Vacation:other|Water:food'.split('|').map(x=>{const[n,g]=x.split(':');return{n,g}});
const say=t=>{$('state').hidden=!t;$('state').textContent=t||''},gate=id=>{for(const x of['login','first','which'])$(x).hidden=x!==id};
let live2=false,waiting=0,cached=true,since=0,dead='';
function status(){ /* one line about sync, only when there is something to know */
 if(!user)return;if(dead)return say(dead);
 const off=!navigator.onLine||(cached&&Date.now()-since>6000);
 if(!setup)return say(off?'You’re offline, and this device has no copy yet. Connect once to load your expenses.':'Loading your expenses…');
 say(off?`You’re offline. ${waiting?'Your changes are saved on this device and will sync':'You can keep adding expenses. They sync'} when you reconnect.`:waiting?'Syncing…':'')}
setInterval(status,3000);addEventListener('online',status);addEventListener('offline',status);
function enter(){ /* decides which screen to show once the setup document is known */
 if(!setup)return gate('');cfg={...cfg,...setup};me=setup.people?.[user.uid]||null;
 if(!setup.a)gate('first');else if(!me){gate('which');$('choice').innerHTML=['a','b'].map(p=>`<button type="button" data-p="${p}">${esc(cfg[p])}</button>`).join('')}else gate('');
 lists();if(me&&!live2){live2=true;resetForm()}route();addDue()}
const lost=e=>{console.error(e);dead=e?.code==='permission-denied'?'This login isn’t allowed to see the expenses. Check the rules in Firebase, then reopen the app.':'The connection to your expenses stopped. Close and reopen the app.';status()};
function listen(){since=Date.now();const wait={s:0,m:0,r:0},meta=(k,s)=>{wait[k]=s.metadata.hasPendingWrites?1:0;waiting=wait.s+wait.m+wait.r;if(k==='m'){if(s.metadata.fromCache&&!cached)since=Date.now();cached=s.metadata.fromCache}status()};
 db.doc('setup/main').onSnapshot(s=>{if(s.exists)setup=s.data();else if(!s.metadata.fromCache)setup={};enter();meta('s',s)},lost);
 db.collection('months').onSnapshot(s=>{const M={};for(const doc of s.docs)for(const[id,e]of Object.entries(doc.data().items||{})){if(!e.d)continue;const o=M[id],x={...e,id};if(!o||(x.u||0)>(o.u||0))M[id]=x}
  byId=M;all=Object.values(M).sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(y.u||0)-(x.u||0));ready.m=s.metadata.fromCache?0:1;if(me){lists();draw()}meta('m',s);addDue()},lost);
 db.collection('recurring').onSnapshot(s=>{reps=s.docs.map(x=>({...x.data(),id:x.id})).filter(x=>x.t).sort((x,y)=>x.day-y.day);ready.r=s.metadata.fromCache?0:1;if(me&&view()==='repeating')drawReps();meta('r',s);addDue()},lost)}
$('first').addEventListener('submit',e=>{e.preventDefault();const a=$('s-me').value.trim(),b=$('s-other').value.trim();if(!a||!b||a===b)return toast('Enter two different names.');saveCfg({a,b,cats:CATS,people:{[user.uid]:'a'}})});
$('choice').onclick=e=>{const b=e.target.closest('button');if(b)saveCfg({people:{[user.uid]:b.dataset.p}})};
const LERR={'auth/invalid-credential':'The email or password isn’t right.','auth/wrong-password':'The email or password isn’t right.','auth/user-not-found':'The email or password isn’t right.','auth/network-request-failed':'You need a connection to sign in the first time.','auth/too-many-requests':'Too many attempts. Wait a few minutes and try again.','auth/user-disabled':'This login has been turned off in Firebase.'};
$('login').addEventListener('submit',async e=>{e.preventDefault();$('l-err').textContent='';$('l-go').disabled=true;try{await signIn($('l-email').value.trim(),$('l-pass').value);$('l-pass').value=''}catch(x){console.error(x);$('l-err').textContent=LERR[x.code]||'Sign-in didn’t work. Please try again.'}$('l-go').disabled=false});
$('l-forgot').onclick=async()=>{const m=$('l-email').value.trim();if(!m)return $('l-err').textContent='Enter your email first, then tap this again.';try{await resetPassword(m);$('l-err').textContent='If that email has a login, a reset link is on its way.'}catch(x){$('l-err').textContent=LERR[x.code]||'That didn’t work. Check the email and your connection.'}};
$('signout').onclick=async()=>{if(waiting)return toast('Some changes haven’t synced yet. Connect first, then sign out.');await signOut();location.hash='';location.reload()};
onUser(u=>{if(u&&!user){user=u;gate('');status();listen()}else if(!u){if(user)return location.reload();gate('login');say('')}});
route();

/* ---------- Offline copy of the app, and updates ---------- */
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js').then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
  const offer=w=>w.addEventListener('statechange',()=>{if(w.state==='installed'&&had)toast('A new version is ready.',()=>w.postMessage('go'),'Update')});if(r.waiting&&had)toast('A new version is ready.',()=>r.waiting.postMessage('go'),'Update');r.addEventListener('updatefound',()=>r.installing&&offer(r.installing))}).catch(console.error);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload()})}
navigator.storage?.persist?.().catch(()=>{});
