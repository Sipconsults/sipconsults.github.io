/* Make 2027 Count · SIPCONSULTS */
(function(){
'use strict';
const Y=2027,SITE='https://sipconsults.github.io/2027/';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K='sip2027.';const get=(k,d)=>{try{const v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v)}catch(e){return d}};const set=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}};
const fmt=n=>Math.round(n).toLocaleString('en');
const shareWA=(t,num)=>'https://wa.me/'+(num?String(num).replace(/\D/g,''):'')+'?text='+encodeURIComponent(t);
function toast(t){const n=document.createElement('div');n.className='toast';n.textContent=t;document.body.appendChild(n);setTimeout(()=>n.remove(),3000)}
const start=new Date(Y,0,1),end=new Date(Y+1,0,1);
const DAYS=Math.round((end-start)/864e5);
/* ---------- week of the year (weeks start Monday; week 1 contains 1 Jan) ---------- */
function weekNo(d){const s=new Date(Y,0,1);const off=(s.getDay()+6)%7;return Math.floor((Math.floor((d-s)/864e5)+off)/7)+1}
let SKEW=0;const now=()=>new Date(Date.now()+SKEW);
/* use the web server's clock, so a phone with a wrong date still shows the right countdown */
try{fetch(location.pathname+'?t='+Date.now(),{method:'HEAD',cache:'no-store'}).then(r=>{const h=r.headers.get('Date');if(h){const s=new Date(h).getTime();if(!isNaN(s)&&Math.abs(s-Date.now())>120000){SKEW=s-Date.now();try{clock()}catch(e){}}}}).catch(()=>{})}catch(e){}
const curWeek=()=>{const d=now();if(d<start)return 1;if(d>=end)return 53;return weekNo(d)};
const TOTALW=weekNo(new Date(Y,11,31));

/* =================== CLOCK =================== */
function clock(){const d=now();let left,used,pre=d<start;
 if(pre){$('#ckK').textContent='2027 begins in';const ms=start-d;const D=Math.floor(ms/864e5);const hh=Math.floor(ms/36e5),mm=Math.floor(ms/6e4)%60;$('#ckBig').innerHTML=D<1?(hh?hh+'h ':'')+mm+'m<small>to 2027</small>':fmt(Math.ceil(ms/864e5))+'<small>days to go</small>';$('#ckBar').style.width='0%';$('#ckLine').textContent='Get your plan ready before the first sunrise of 2027.';left=ms}
 else if(d>=end){$('#ckK').textContent='2027 is complete';$('#ckBig').innerHTML='365<small>days lived</small>';$('#ckBar').style.width='100%';$('#ckLine').textContent='Open your sealed letter below.';left=0}
 else{left=end-d;used=(d-start)/(end-start);const dl=Math.ceil(left/864e5);$('#ckK').textContent='2027 · live';$('#ckBig').innerHTML=fmt(dl)+'<small>'+(dl===1?'day left':'days left')+'</small>';$('#ckBar').style.width=(used*100).toFixed(2)+'%';$('#ckLine').textContent=(used*100).toFixed(1)+'% of 2027 is gone. Week '+curWeek()+' of '+TOTALW+'.'}
 const t=Math.max(0,left);$('#tD').textContent=Math.floor(t/864e5);$('#tH').textContent=Math.floor(t/36e5)%24;$('#tM').textContent=Math.floor(t/6e4)%60;$('#tS').textContent=Math.floor(t/1e3)%60}
function dayGrid(){const d=now();const today=d<start?-1:Math.floor((d-start)/864e5);$('#ckDays').innerHTML=Array.from({length:DAYS},(_,i)=>`<i class="${i<today?'g':i===today?'t':''}"></i>`).join('')}

/* =================== WHEEL =================== */
const AREAS=['Faith and purpose','Health and fitness','Money and wealth','Career or business','Learning and skills','Family and love','Friends and community','Fun and rest'];
function wheel(){const R=get('wheel',AREAS.map(()=>5));
 $('#rate').innerHTML=AREAS.map((a,i)=>`<div class="r"><b>${a}</b><input type="range" min="1" max="10" value="${R[i]}" data-w="${i}" aria-label="${a}"><em id="wv${i}">${R[i]}</em></div>`).join('');
 const draw=()=>{const c=190,r=150,n=AREAS.length;let g='';
  AREAS.forEach((a,i)=>{const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+2*Math.PI/n;const rr=r*R[i]/10;const p=(rad,ang)=>[c+Math.cos(ang)*rad,c+Math.sin(ang)*rad];const [x0,y0]=p(rr,a0),[x1,y1]=p(rr,a1);const [X0,Y0]=p(r,a0),[X1,Y1]=p(r,a1);
   g+=`<path d="M${c},${c} L${X0},${Y0} A${r},${r} 0 0 1 ${X1},${Y1} Z" fill="#F6EEF2" stroke="#fff" stroke-width="2"/>`;
   g+=`<path d="M${c},${c} L${x0},${y0} A${rr},${rr} 0 0 1 ${x1},${y1} Z" fill="hsl(${330-i*9},${60+R[i]*3}%,${62-R[i]*2.5}%)" stroke="#fff" stroke-width="2"/>`;
   const [lx,ly]=p(r+24,(a0+a1)/2);g+=`<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" class="wl">${a.split(' ')[0]}</text>`});
  const avg=R.reduce((a,b)=>a+b,0)/n;g+=`<circle cx="${c}" cy="${c}" r="34" fill="#0E0A12"/><text x="${c}" y="${c-4}" text-anchor="middle" fill="#fff" style="font:600 24px Fraunces,Georgia">${avg.toFixed(1)}</text><text x="${c}" y="${c+14}" text-anchor="middle" fill="#FFC7DE" style="font:700 9px DM Sans,sans-serif">AVERAGE</text>`;
  $('#wheelSvg').innerHTML=`<svg viewBox="0 0 380 380" role="img" aria-label="Your wheel of life">${g}</svg>`};
 $$('[data-w]').forEach(s=>s.oninput=()=>{R[+s.dataset.w]=+s.value;$('#wv'+s.dataset.w).textContent=s.value;set('wheel',R);draw();fillAreas()});draw();
 const L=get('look',{win:'',lesson:''});$('#win').value=L.win;$('#lesson').value=L.lesson;
 ['win','lesson'].forEach(k=>$('#'+k).oninput=e=>{L[k]=e.target.value;set('look',L)})}

/* =================== WORD =================== */
const WORDS=['Discipline','Focus','Breakthrough','Courage','Consistency','Growth','Faith','Excellence','Boldness','Build','Health','Wealth','Peace','Finish','Expand','Rise','Legacy','Impact'];
function words(){const w=get('word','');$('#words').innerHTML=WORDS.map(x=>`<button type="button" class="${x===w?'on':''}">${x}</button>`).join('');$('#ownWord').value=WORDS.includes(w)?'':w;
 $$('#words button').forEach(b=>b.onclick=()=>{set('word',b.textContent);$('#ownWord').value='';$$('#words button').forEach(x=>x.classList.toggle('on',x===b));card();progress()});
 $('#ownWord').oninput=e=>{const v=e.target.value.trim();set('word',v);$$('#words button').forEach(x=>x.classList.remove('on'));card();progress()}}

/* =================== GOALS =================== */
const blank=()=>({area:'',goal:'',why:'',who:'',obstacle:'',ifthen:'',action:'',q:['','','',''],qd:[false,false,false,false]});
function goals(){return get('goals',[blank(),blank(),blank()])}
function strength(g){let s=0;const t=[];if(g.goal.trim().length>8){s+=20}else t.push('write the goal');if(/\d/.test(g.goal)){s+=15}else t.push('add a number or date');if(g.why.trim().length>5){s+=15}else t.push('add your why');if(g.ifthen.trim().length>8&&/if|when/i.test(g.ifthen)){s+=20}else t.push('add an if-then plan');if(g.action.trim().length>5){s+=20}else t.push('set a weekly action');if(g.q.filter(x=>x.trim()).length>=2){s+=10}else t.push('set quarter milestones');return [s,t]}
function fillAreas(){const R=get('wheel',AREAS.map(()=>5));const low=AREAS.map((a,i)=>[a,R[i]]).sort((a,b)=>a[1]-b[1]);$$('select[data-area]').forEach(sel=>{const v=sel.value;sel.innerHTML='<option value="">Choose a life area</option>'+low.map(([a,r])=>`<option value="${a}">${a} (${r}/10)</option>`).join('');sel.value=v})}
function goalForm(){const G=goals();
 $('#goalBox').innerHTML=G.map((g,i)=>`<div class="card goal"><span class="n">${i+1}</span><h3>Goal ${i+1}</h3><div class="qual"><div class="bar"><i id="gs${i}"></i></div><b id="gt${i}"></b></div>
 <div class="g2"><div>
 <label class="f"><span>Life area</span><select class="in" data-area data-g="${i}" data-k="area"><option value="">Choose a life area</option></select></label>
 <label class="f"><span>My goal for 2027 <i>(specific, with a number and a date)</i></span><textarea class="in" rows="2" data-g="${i}" data-k="goal" placeholder="e.g. Save ₦1,200,000 by 31 December 2027">${esc(g.goal)}</textarea></label>
 <label class="f"><span>Why this matters to me</span><textarea class="in" rows="2" data-g="${i}" data-k="why" placeholder="e.g. So my family never panics over an emergency again">${esc(g.why)}</textarea></label>
 <label class="f"><span>Who I am becoming <i>(I am the kind of person who…)</i></span><input class="in" data-g="${i}" data-k="who" value="${esc(g.who)}" placeholder="e.g. I am someone who pays myself first"></label>
 </div><div>
 <label class="f"><span>The biggest obstacle inside me</span><input class="in" data-g="${i}" data-k="obstacle" value="${esc(g.obstacle)}" placeholder="e.g. I spend when I feel stressed"></label>
 <label class="f"><span>My if-then plan <i>(If [obstacle or moment], then I will…)</i></span><textarea class="in" rows="2" data-g="${i}" data-k="ifthen" placeholder="e.g. If I get paid, then I will move ₦100,000 to savings that same day">${esc(g.ifthen)}</textarea></label>
 <label class="f"><span>My weekly action <i>(what I will do every week)</i></span><input class="in" data-g="${i}" data-k="action" value="${esc(g.action)}" placeholder="e.g. Save ₦25,000 every Friday"></label>
 </div></div>
 <p class="small" style="margin:4px 0 8px"><b>Quarter milestones</b> <span class="muted">· tick them as you reach them</span></p>
 <div class="ms">${['By 31 March','By 30 June','By 30 September','By 31 December'].map((q,k)=>`<label class="f"><span><input type="checkbox" data-qd="${i}-${k}" ${g.qd[k]?'checked':''}> ${q}</span><input class="in" data-g="${i}" data-q="${k}" value="${esc(g.q[k])}" placeholder="${['e.g. ₦300,000 saved','e.g. ₦600,000 saved','e.g. ₦900,000 saved','e.g. ₦1,200,000 saved'][k]}"></label>`).join('')}</div></div>`).join('');
 fillAreas();G.forEach((g,i)=>{const s=$(`select[data-g="${i}"]`);s.value=g.area});
 const save=()=>{set('goals',G);G.forEach((g,i)=>{const [s,t]=strength(g);$('#gs'+i).style.width=s+'%';$('#gt'+i).textContent=s>=100?'Strong goal':s+'% · next: '+t[0]});card();trackDraw();partner();progress()};
 $$('#goalBox [data-k]').forEach(el=>{const f=()=>{G[+el.dataset.g][el.dataset.k]=el.value;save()};if(el.tagName==='SELECT')el.onchange=f;else el.oninput=f});
 $$('#goalBox [data-q]').forEach(el=>el.oninput=()=>{G[+el.dataset.g].q[+el.dataset.q]=el.value;save()});
 $$('#goalBox [data-qd]').forEach(el=>el.onchange=()=>{const [i,k]=el.dataset.qd.split('-').map(Number);G[i].qd[k]=el.checked;save();if(el.checked)toast('Milestone reached. Celebrate it, then keep going.')});
 save()}

/* =================== TRACKER =================== */
function trackDraw(){const G=goals().map((g,i)=>[g,i]).filter(x=>x[0].goal.trim());const T=get('track',{});const w=curWeek();
 if(!G.length){$('#weeks').innerHTML='<p class="muted">Write at least one goal in Step 3 to start tracking.</p>';$('#stats').innerHTML='';return}
 let yes=0,marked=0;G.forEach(([g,i])=>{for(let k=1;k<=TOTALW;k++){const v=T[i+'-'+k];if(v){marked++;if(v==='y')yes++;else if(v==='p')yes+=.5}}});
 const streak=(()=>{let s=0;for(let k=Math.min(w,TOTALW);k>=1;k--){const all=G.every(([g,i])=>T[i+'-'+k]==='y');if(all)s++;else if(k===w)continue;else break}return s})();
 $('#stats').innerHTML=`<div><b>Week ${Math.min(w,TOTALW)}</b><span>of ${TOTALW}</span></div><div><b>${streak}</b><span>Week streak</span></div><div><b>${marked?Math.round(yes/marked*100):0}%</b><span>Weeks on track</span></div><div><b>${goals().reduce((s,g)=>s+g.qd.filter(Boolean).length,0)}/${G.length*4}</b><span>Milestones</span></div>`;
 $('#weeks').innerHTML=G.map(([g,i])=>`<div class="week"><div class="g"><b>${esc(g.goal)}</b><span>This week: ${esc(g.action||'set a weekly action in Step 3')}</span></div><div class="seg">${[['y','Done'],['p','Partly'],['n','Missed']].map(o=>`<button type="button" class="${o[0]}${T[i+'-'+w]===o[0]?' on':''}" data-t="${i}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div><div class="heat" aria-label="52 weeks">${Array.from({length:TOTALW},(_,k)=>`<i class="${T[i+'-'+(k+1)]||''}${k+1===w?' now':''}" title="Week ${k+1}"></i>`).join('')}</div>`).join('')+`<p class="small muted mt">Never miss twice. A missed week is information, not failure.</p>`;
 $$('#weeks [data-t]').forEach(b=>b.onclick=()=>{T[b.dataset.t+'-'+w]=b.dataset.v;set('track',T);trackDraw();partner();if(b.dataset.v==='y')toast('Week won. Send your partner a report on Sunday.')})}

/* =================== PARTNER =================== */
function partner(){const P=get('partner',{name:'',num:''});const G=goals().filter(g=>g.goal.trim());const word=get('word','');const T=get('track',{});const w=curWeek();
 if(!$('#pName').dataset.wired){$('#pName').value=P.name;$('#pNum').value=P.num;['pName','pNum'].forEach(id=>$('#'+id).addEventListener('input',()=>{P.name=$('#pName').value.trim();P.num=$('#pNum').value.trim();set('partner',P);partner()}));$('#pName').dataset.wired=1}
 const nm=P.name||'my friend';
 const goalsMsg=`Hi ${nm}! I am making 2027 count, and I have chosen you as my accountability partner.${word?`\nMy word for 2027: ${word}.`:''}\n\nMy goals:\n${G.length?G.map((g,i)=>`${i+1}. ${g.goal}${g.action?` (weekly: ${g.action})`:''}`).join('\n'):'(still writing them)'}\n\nI will send you a short progress report every Sunday. Please ask me about it if I go quiet!\n\nMake your own plan free: ${SITE}`;
 const all=goals();const rep=`Week ${Math.min(w,TOTALW)} report for ${nm}:\n${all.map((g,i)=>g.goal.trim()?`${i+1}. ${g.goal}: ${({y:'done',p:'partly done',n:'missed'})[T[i+'-'+w]]||'not marked yet'}`:'').filter(Boolean).join('\n')||'(no goals yet)'}\n\nNext week I will keep going. ${SITE}`;
 $('#sendGoals').href=shareWA(goalsMsg,P.num);$('#sendReport').href=shareWA(rep,P.num)}

/* =================== LETTER =================== */
function letter(){const L=get('letter',{text:'',sealed:false,at:null});const open=now()>=new Date(Y,11,31);const box=$('#letterBox');
 if(L.sealed&&!open){const ms=new Date(Y,11,31)-now();box.innerHTML=`<div class="sealed"><div class="wax">27</div><h3 style="color:#fff">Your letter is sealed</h3><p style="color:#E6D6DE;margin:0">Sealed on ${new Date(L.at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}. It opens on 31 December 2027.</p><div class="cd">${fmt(Math.ceil(ms/864e5))} days</div><p class="small" style="color:#C9B3BF">It is saved only on this phone. Keep using this browser.</p></div>`;return}
 if(L.sealed&&open){box.innerHTML=`<div class="card"><p class="eb">Opened 31 December 2027</p><h3>A letter from January you</h3><p style="white-space:pre-wrap;font:500 17px/1.7 var(--serif)">${esc(L.text)}</p></div>`;return}
 box.innerHTML=`<div class="card"><label class="f"><span>Dear me, on 31 December 2027…</span><textarea class="in" id="ltxt" rows="8" placeholder="By the time you read this, I hope you…">${esc(L.text)}</textarea></label><div class="btns"><button class="btn" id="seal" type="button">Seal until 31 December 2027</button><a class="btn line" id="mail" href="#">Email it to myself too</a></div><p class="small muted mt">Once sealed, you cannot read it here until the last day of the year.</p></div>`;
 $('#ltxt').oninput=e=>{L.text=e.target.value;set('letter',L)};
 $('#mail').onclick=e=>{e.preventDefault();location.href='mailto:?subject='+encodeURIComponent('Open on 31 December 2027: a letter from January me')+'&body='+encodeURIComponent($('#ltxt').value)};
 $('#seal').onclick=()=>{if(!L.text.trim())return toast('Write your letter first.');L.sealed=true;L.at=Date.now();set('letter',L);letter();progress();toast('Sealed. See you on 31 December 2027.')}}

/* =================== CARD (canvas) =================== */
function wrapText(ctx,text,x,y,maxW,lh,maxLines){const words=String(text).split(/\s+/);let line='',lines=[];for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]=lines[maxLines-1].replace(/\s*\S*$/,'')+'…'}lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return lines.length}
function card(){const cv=$('#cv');if(!cv)return;const ctx=cv.getContext('2d');const W=1080,H=1920;const word=get('word','')||'Your word';const name=get('cname','');const G=goals().filter(g=>g.goal.trim());
 const bg=ctx.createLinearGradient(0,0,W*.4,H);bg.addColorStop(0,'#3A1236');bg.addColorStop(.55,'#160C18');bg.addColorStop(1,'#0E0A12');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const gl=ctx.createRadialGradient(W*.85,180,20,W*.85,180,700);gl.addColorStop(0,'rgba(225,29,116,.55)');gl.addColorStop(1,'rgba(225,29,116,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(255,255,255,.07)';for(let x=40;x<W;x+=44)for(let y=40;y<H;y+=44){ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()}
 const serif='"Fraunces", Georgia, serif',sans='"DM Sans", Arial, sans-serif';
 ctx.fillStyle='#FFC7DE';ctx.font=`700 34px ${sans}`;ctx.fillText('MY 2027',90,170);
 ctx.fillStyle='#fff';ctx.font=`600 150px ${serif}`;ctx.fillText('Make it',90,330);ctx.fillStyle='#FF7AB3';ctx.font=`italic 600 150px ${serif}`;ctx.fillText('count.',90,480);
 ctx.fillStyle='rgba(255,255,255,.1)';ctx.beginPath();ctx.roundRect?ctx.roundRect(90,560,900,190,36):ctx.rect(90,560,900,190);ctx.fill();
 ctx.fillStyle='#FFC7DE';ctx.font=`700 30px ${sans}`;ctx.fillText('WORD OF THE YEAR',130,625);ctx.fillStyle='#fff';ctx.font=`600 84px ${serif}`;ctx.fillText(word.slice(0,18),130,715);
 let y=860;ctx.fillStyle='#FFC7DE';ctx.font=`700 30px ${sans}`;ctx.fillText('MY THREE GOALS',90,y);y+=40;
 (G.length?G:[{goal:'Write your first goal'},{goal:'Write your second goal'},{goal:'Write your third goal'}]).slice(0,3).forEach((g,i)=>{ctx.fillStyle='#E11D74';ctx.beginPath();ctx.arc(130,y+52,34,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font=`700 36px ${serif}`;ctx.textAlign='center';ctx.fillText(String(i+1),130,y+65);ctx.textAlign='left';ctx.fillStyle=G.length?'#fff':'rgba(255,255,255,.45)';ctx.font=`500 46px ${sans}`;const n=wrapText(ctx,g.goal,195,y+68,800,58,3);y+=Math.max(120,n*58+60)});
 ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(90,1640,900,2);
 ctx.fillStyle='#fff';ctx.font=`600 44px ${serif}`;ctx.fillText(name?name.slice(0,28):'',90,1720);
 ctx.fillStyle='#C9B3BF';ctx.font=`500 32px ${sans}`;ctx.fillText('365 days. 3 goals. Weekly action.',90,1775);
 ctx.fillStyle='#FF7AB3';ctx.font=`700 34px ${sans}`;ctx.fillText('Make yours free: sipconsults.github.io/2027',90,1840)}
function cardWire(){$('#cName').value=get('cname','');$('#cName').oninput=e=>{set('cname',e.target.value);card()};
 const blob=()=>new Promise(r=>$('#cv').toBlob(r,'image/png'));
 $('#dl').onclick=async()=>{const b=await blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-2027-card.png';a.click();toast('Saved. Post it on your Status!');set('carddone',1);progress()};
 $('#shareCard').onclick=async()=>{const b=await blob();const f=new File([b],'my-2027-card.png',{type:'image/png'});const text='My 2027 plan is set. Make yours free: '+SITE;
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text});set('carddone',1);progress()}catch(e){}}else{window.open(shareWA(text),'_blank')}};
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(card)}

/* =================== print + calendar =================== */
function printPlan(){const G=goals().filter(g=>g.goal.trim());const w=get('word','');const p=$('#printArea');
 p.innerHTML=`<h1>My 2027 Plan${get('cname','')?': '+esc(get('cname','')):''}</h1><p>Word of the year: <b>${esc(w||'')}</b></p>${G.map((g,i)=>`<h2>Goal ${i+1}: ${esc(g.goal)}</h2><p><b>Why:</b> ${esc(g.why)}</p><p><b>Who I am becoming:</b> ${esc(g.who)}</p><p><b>If-then plan:</b> ${esc(g.ifthen)}</p><p><b>Weekly action:</b> ${esc(g.action)}</p><p><b>Milestones:</b> Q1 ${esc(g.q[0])} · Q2 ${esc(g.q[1])} · Q3 ${esc(g.q[2])} · Q4 ${esc(g.q[3])}</p>`).join('')}<p style="margin-top:18px">Signed: ______________________ &nbsp; Date: ____________ &nbsp; Partner: ${esc(get('partner',{}).name||'______________________')}</p><p style="font-size:10px;color:#777">Made free at sipconsults.github.io/2027</p>`;
 document.body.classList.add('pr');window.print();setTimeout(()=>{document.body.classList.remove('pr');p.innerHTML=''},700)}
function ics(){const z=n=>String(n).padStart(2,'0');const first=new Date(Y,0,3);const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const ev=[`BEGIN:VEVENT\r\nUID:sip2027-weekly@sipconsults\r\nDTSTAMP:${stamp}\r\nDTSTART:${Y}${z(first.getMonth()+1)}${z(first.getDate())}T190000\r\nDURATION:PT20M\r\nRRULE:FREQ=WEEKLY;BYDAY=SU;UNTIL:${Y}1231T235959\r\nSUMMARY:Weekly goal review: mark my week and send my partner a report\r\nDESCRIPTION:${SITE}#track\r\nEND:VEVENT`].concat([[2,31],[5,30],[8,30],[11,31]].map(([m,d],i)=>`BEGIN:VEVENT\r\nUID:sip2027-q${i+1}@sipconsults\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${Y}${z(m+1)}${z(d)}\r\nSUMMARY:Quarter ${i+1} checkpoint: review my 2027 milestones\r\nDESCRIPTION:${SITE}#goals\r\nEND:VEVENT`));
 const b=new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SIPCONSULTS//Make 2027 Count//EN\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR`],{type:'text/calendar'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='make-2027-count-reminders.ics';a.click();toast('Open the file to add weekly reviews and quarter checkpoints.')}

/* =================== progress chips =================== */
function progress(){const G=goals();const has=G.some(g=>g.goal.trim());const T=get('track',{});const done={look:!!(get('look',{}).win||'').trim()||JSON.stringify(get('wheel',null))!=='null',word:!!get('word',''),goals:has,track:Object.keys(T).length>0,partner:!!get('partner',{}).name,letter:!!get('letter',{}).sealed,card:!!get('carddone',0)};$$('.steps a').forEach(a=>a.classList.toggle('done',!!done[a.dataset.s]))}

/* =================== boot =================== */
clock();dayGrid();setInterval(clock,1000);setInterval(dayGrid,60000);
wheel();words();goalForm();letter();cardWire();card();progress();
$('#printPlan').onclick=printPlan;$('#ics').onclick=ics;
})();
