'use strict';
// Local simulator drive authority. An input cannot become active merely because a latch clears.
(function(g){
const zero=()=>({v:0,w:0,z:0}),clip=(x,l,h)=>Math.max(l,Math.min(h,x));
class Drive{
 constructor(){this.active=false;this.latched=false;this.inputs=new Map();this.level=1;this.out=zero();this.reason='idle';this.lastBeat=null}
 clear(reason='idle'){this.inputs.clear();this.out=zero();this.reason=reason}
 take(){this.active=true;this.latched=false;this.lastBeat=null;this.clear()}
 release(){if(this.latched)return false;this.active=false;this.clear();return true}
 stop(){this.latched=true;this.clear('estop')}
 unlock(){this.latched=false;this.clear()}
 press(source,act){if(this.active&&!this.latched)this.inputs.set(source,act)}
 up(source){this.inputs.delete(source);if(!this.inputs.size)this.out=zero()}
 beat(now){if(this.active&&this.lastBeat!==null&&now-this.lastBeat>1500)this.clear('link');this.lastBeat=now}
 command(dt,s={}){if(!this.active||this.latched||s.block){this.clear(this.latched?'estop':s.block||'idle');return this.out}
 let a=new Set(this.inputs.values()),axis=(p,n)=>Number(a.has(p))-Number(a.has(n)),f=axis('fwd','back'),w=axis('left','right'),z=s.vertical?axis('rise','sink'):0;
 if(!f&&!w&&!z){this.out=zero();if(!['link','boundary','obstacle'].includes(this.reason))this.reason='idle';return this.out}
 if(f>0&&(!Number.isFinite(s.front)||s.front<1.35)){this.clear(Number.isFinite(s.front)?'obstacle':'fault');return this.out}
 let lim=Math.min(s.cap??2.4,[.55,1.25,2.25][this.level]),goal=f<0?-Math.min(.45,lim):f>0?Math.min(lim,Math.sqrt(2.5*Math.max(0,s.front-1.35))):0;
 let v=f?this.out.v+clip(goal-this.out.v,-1.9*dt,1.9*dt):0;if(f*this.out.v<0)v=0;
 this.reason='driving';return this.out={v,w:w*[.62,.88,1.1][this.level],z:z*.75}}
}
const labels={open:['تولّي القيادة','Take control'],fold:['طيّ اللوحة مع بقاء القيادة يدوية','Fold deck; keep manual authority'],show:['إظهار لوحة القيادة اليدوية','Show manual drive deck'],title:['لوحة قيادة الروبوت','Remote drive deck'],manual:['قيادة يدوية','Manual control'],idle:['جاهز · بانتظار أمر','Ready · awaiting input'],driving:['تنفيذ أمر المشغّل','Operator command active'],paused:['المحاكاة متوقفة','Simulation paused'],fault:['توقف: قياس أساسي مفقود','Hold: required sensor unavailable'],obstacle:['توقف: عائق أمامي','Hold: obstacle ahead'],boundary:['حدّ مجال الحركة','Travel boundary reached'],impact:['توقف: تماس','Hold: contact'],signal:['توقف: إشارة مرور','Hold: traffic signal'],crossing:['إفساح لعبور','Yielding to crossing'],link:['توقف: انقطاع الإدخال','Hold: input interrupted'],estop:['إيقاف الطوارئ مثبّت','Emergency stop latched'],trip:['مسافة التدخل','Manual trip'],speed:['السرعة','Speed'],heading:['الاتجاه','Heading'],range:['المدى الأمامي','Front range'],height:['الارتفاع','Altitude'],depth:['العمق','Depth'],limit:['حدّ السرعة','Speed limit'],fine:['دقيق','Precision'],normal:['عادي','Normal'],transit:['انتقال','Transit'],fwd:['تقدّم','Forward'],back:['رجوع','Reverse'],left:['يسار','Left'],right:['يمين','Right'],rise:['صعود','Rise'],sink:['نزول','Descend'],brake:['فرملة','Brake'],estopBtn:['إيقاف طوارئ','Emergency stop'],unlock:['فكّ قفل الطوارئ','Reset stop latch'],handover:['تسليم للقيادة الذاتية','Return to autonomy'],help:['اضغط مطوّلًا للقيادة. الأسهم أو WASD للحركة، والمسافة للفرملة.','Hold to drive. Arrows or WASD to move; Space to brake.'],extra:[' E للصعود وQ للنزول.',' E to rise, Q to descend.']};
const label=k=>(labels[k]||[k,k])[document.documentElement.lang==='en'?1:0];
class Deck{
 constructor({host,launcher,take,hand,halt,info}){this.d=new Drive();this.info=info;this.halt=halt;this.hand=hand;this.openButton=launcher;if(launcher.parentElement.classList.contains('strip'))launcher.parentElement.prepend(launcher);let p=this.el=document.createElement('section');p.id='pilotDeck';p.tabIndex=-1;p.hidden=true;p.setAttribute('aria-labelledby','pdTitle');p.innerHTML='<header class="pd-head"><div><small>MARSAD　/　PILOT 01</small><h2 id="pdTitle" data-pd="title"></h2></div><b class="pd-light" data-pd="manual"></b></header><div class="pd-body"><div class="pd-gauges"></div><div class="pd-state" role="status" id="pdState"></div><div class="pd-settings"><label for="pdGain" data-pd="limit"></label><select id="pdGain"><option value="0" data-pd="fine"></option><option value="1" data-pd="normal"></option><option value="2" data-pd="transit"></option></select></div><div class="pd-pad" dir="ltr"></div><div class="pd-vertical"></div><div class="pd-actions"><button id="pdStop"></button><button id="pdAuto" data-pd="handover"></button></div><small class="pd-help"></small></div>';host.append(p);
 let get=s=>p.querySelector(s);this.gauges=get('.pd-gauges');for(let id of ['speed','heading','range','trip','vertical']){let e=document.createElement('div');e.dataset.gauge=id;e.innerHTML='<small></small><output dir="ltr"></output>';this.gauges.append(e)}
 for(let [k,icon] of Object.entries({fwd:'▲',left:'↶',brake:'■',right:'↷',back:'▼',rise:'＋',sink:'−'})){let b=document.createElement('button');b.type='button';b.dataset.move=k;b.innerHTML='<strong>'+icon+'</strong> <span data-pd="'+k+'"></span>';get(['rise','sink'].includes(k)?'.pd-vertical':'.pd-pad').append(b);
 b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();p.focus({preventScroll:true});b.setPointerCapture(e.pointerId);if(k==='brake')this.neutral();else if(!info().paused)this.d.press('p'+e.pointerId,k);this.refresh()};
 let up=e=>{this.d.up('p'+e.pointerId);if(!this.d.inputs.size)this.halt();this.refresh()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(k==='brake')this.neutral()}}
 launcher.setAttribute('aria-controls',p.id);launcher.onclick=()=>{if(!this.d.active){this.d.take();take();p.hidden=false}else{this.neutral();p.hidden=!p.hidden}if(!p.hidden)p.focus({preventScroll:true});this.refresh()};
 get('#pdAuto').onclick=()=>{if(!this.d.release())return;halt();p.hidden=true;hand();launcher.focus();this.refresh()};
 get('#pdStop').onclick=()=>{this.d.latched?this.d.unlock():this.d.stop();halt();this.refresh()};get('#pdGain').value='1';get('#pdGain').onchange=e=>{this.neutral();this.d.level=+e.target.value};
 const key={ArrowUp:'fwd',KeyW:'fwd',ArrowDown:'back',KeyS:'back',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'rise',KeyQ:'sink'};
 document.addEventListener('keydown',e=>{if(!this.d.active||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('dialog[open],input,select,textarea,[contenteditable="true"]'))return;
 if(e.code==='Escape'||(e.code==='Space'&&!(e.target.closest?.('button')&&e.target.closest('button').id==='pdStop'))){e.preventDefault();this.neutral();return}
 if(!key[e.code]||!p.contains(document.activeElement)||e.repeat||info().paused)return;e.preventDefault();this.d.press('k'+e.code,key[e.code]);this.refresh()});
 document.addEventListener('keyup',e=>{if(this.d.active&&this.d.inputs.has('k'+e.code)){this.d.up('k'+e.code);if(!this.d.inputs.size)halt();this.refresh()}});
 const loss=()=>{if(this.d.active)this.neutral('link')};window.addEventListener('blur',loss);window.addEventListener('pagehide',loss);document.addEventListener('visibilitychange',()=>{if(document.hidden)loss()});document.addEventListener('focusin',e=>{if(this.d.active&&!p.contains(e.target))loss()});p.addEventListener('pointerdown',e=>{if(e.target===p||e.target.closest('.pd-gauges,.pd-state,.pd-head,.pd-help'))p.focus()});
 this.textLang='';this.refresh()}
 neutral(reason){this.d.clear(reason);this.halt();this.refresh()}
 reset(){this.d.latched=false;this.d.release();this.el.hidden=true;this.refresh()}
 refresh(){let p=this.el,d=this.d,lang=document.documentElement.lang;this.openButton.textContent=label(d.active?'manual':'open');this.openButton.setAttribute('aria-expanded',d.active&&!p.hidden);this.openButton.title=label(!d.active?'open':p.hidden?'show':'fold');
 if(!d.active)return;let v=this.info(),t=p.querySelector('#pdState');if(lang!==this.textLang){this.textLang=lang;p.querySelectorAll('[data-pd]').forEach(e=>e.textContent=label(e.dataset.pd))}
 let code=d.latched?'estop':v.paused?'paused':d.reason;t.textContent=label(code);t.dataset.code=code;p.dataset.latched=d.latched;p.querySelector('#pdStop').textContent=label(d.latched?'unlock':'estopBtn');p.querySelector('#pdAuto').disabled=d.latched;
 p.querySelector('.pd-vertical').hidden=!v.vertical;p.querySelector('.pd-help').textContent=label('help')+(v.vertical?label('extra'):'');
 for(let [k,u] of [['speed','m/s'],['heading','°'],['range','m'],['trip','m'],['vertical','m']]){let e=this.gauges.querySelector('[data-gauge="'+k+'"]'),val=v[k==='vertical'?'height':k];e.hidden=k==='vertical'&&!v.vertical;e.firstChild.textContent=label(k==='vertical'?v.vertical:k);e.lastChild.textContent=Number.isFinite(val)?val.toFixed(k==='heading'?0:k==='speed'?2:1)+' '+u:'—'}
 for(let b of p.querySelectorAll('[data-move]')){b.classList.toggle('pd-on',[...d.inputs.values()].includes(b.dataset.move));b.disabled=d.latched}}
}
g.Teleop={Drive,Deck,label};if(typeof module!=='undefined')module.exports=g.Teleop
})(globalThis);
