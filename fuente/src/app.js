/* ===== Capa de app de pruebas de Nubi (PWA) =====
   Todo se guarda solo en este teléfono. No pide nombre, correo ni ubicación.
   El tester comparte sus resultados a mano con el botón "Enviar resultados". */
(()=>{
const VERSION='__VERSION__';
const GAME_KEY='__GAME_KEY__';
const KEY='nubi-pruebas-v1';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FACES=[['1','Muy mal'],['2','Mal'],['3','Normal'],['4','Bien'],['5','Muy bien']];
const AGES=['12 años','13 a 17 años','18 años o más'];
const SURVEY=[
 {id:'relaja',t:'¿Nubi te ayudó a relajarte?',type:'faces'},
 {id:'facil',t:'¿Fue fácil entender qué hacer?',type:'faces'},
 {id:'gusta',t:'¿Qué tanto te gusta el estilo y el mundo de Nubi?',type:'faces'},
 {id:'serio',t:'¿Cómo te pareció el tono?',type:'opts',o:['Muy infantil','Adecuado','Demasiado oscuro']},
 {id:'recomienda',t:'¿Se lo recomendarías a un amigo?',type:'opts',o:['Sí','Tal vez','No']},
 {id:'favorito',t:'¿Qué fue lo que más te gustó?',type:'opts',o:['Respirar','Minijuegos','Caminar por los mundos','Cuidar a mi compañero','Amigos y visitas','Otra cosa']},
 {id:'reloj',t:'¿Lo usarías en un reloj inteligente?',type:'opts',o:['Sí, tengo reloj','Sí, si tuviera','No']},
 {id:'texto',t:'¿Qué cambiarías o agregarías? (opcional, sin datos personales)',type:'text'}
];

function fresh(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';const r=crypto.getRandomValues(new Uint8Array(5));r.forEach(x=>c+=a[x%a.length]);
 return {code:'__CODE__-'+c,age:null,consent:false,start:null,opens:0,days:{},secs:{},sessions:[],checkins:{},survey:null,lastSurveyAsk:0,installed:false,v:VERSION}}
let T;try{T=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'null')||{})}catch(e){T=fresh()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(T))}catch(e){}};
const game=()=>{try{return JSON.parse(localStorage.getItem(GAME_KEY)||'null')||{}}catch(e){return{}}};
function toast(t){const el=$('toastA');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)}

/* ---------- barra superior y contenedores ---------- */
const sheet=document.createElement('div');sheet.className='sheet';sheet.id='aSheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
sheet.innerHTML='<div id="aBox"></div>';document.body.append(sheet);
const tst=document.createElement('div');tst.id='toastA';tst.setAttribute('role','status');document.body.append(tst);
let onClose=null;
function open(html,bind,closable=true){$('aBox').innerHTML=html;sheet.classList.add('on');sheet.dataset.closable=closable?'1':'';bind&&bind($('aBox'));const f=$('aBox').querySelector('button,input');f&&f.focus({preventScroll:true})}
function close(){sheet.classList.remove('on');const f=onClose;onClose=null;f&&f()}
sheet.addEventListener('click',e=>{if(e.target===sheet&&sheet.dataset.closable)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('on')&&sheet.dataset.closable)close()});
function pick(box,sel,cb){box.querySelectorAll(sel).forEach(b=>b.onclick=()=>{box.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)})}
const facesHtml=(name,val)=>'<div class="faces" data-q="'+name+'">'+FACES.map((f,i)=>'<button data-v="'+(i+1)+'" aria-pressed="'+(val==i+1)+'"><span aria-hidden="true">'+f[0]+'</span>'+f[1]+'</button>').join('')+'</div>';

/* ---------- bienvenida (primera vez) ---------- */
function welcome(){
 let age=T.age;
 const html=()=>'<h2>Bienvenido a la prueba de Nubi</h2><p>Un muñeco de tela cosido a mano te espera en un mundo extraño y silencioso. Te acompaña a respirar y a bajar el ritmo unos minutos al día. Esta es una versión de prueba.</p>'+
  '<h3>¿Cuántos años tienes?</h3><div class="opts">'+AGES.map((a,i)=>'<button data-v="'+i+'" aria-pressed="'+(age==i)+'">'+a+'</button>').join('')+'</div>'+
  '<div id="aKid"></div>'+
  '<p style="margin-top:16px">No te pedimos tu nombre, correo ni ubicación. Lo que haces en Nubi se queda en este teléfono. Al final te pediremos que compartas un resumen anónimo con quien te invitó.</p>'+
  '<label class="chk"><input type="checkbox" id="aOk"> <span id="aOkT">Acepto probar Nubi y compartir mi resumen anónimo.</span></label>'+
  '<div class="acts"><button class="go" id="aGo" disabled>Empezar</button></div>';
 open(html(),box=>{
  const upd=()=>{$('aGo').disabled=!(age!=null&&$('aOk').checked);
   $('aKid').innerHTML=age==0||age==1?'<p style="color:var(--ink)">Como eres menor de edad, pide a tu mamá, papá o tutor que lea esto contigo y marque la casilla.</p>':'';
   $('aOkT').textContent=age==0||age==1?'Soy la madre, el padre o el tutor y acepto que mi hijo o hija pruebe Nubi y comparta su resumen anónimo.':'Acepto probar Nubi y compartir mi resumen anónimo.'};
  pick(box,'.opts button',v=>{age=Number(v);upd()});$('aOk').onchange=upd;upd();
  $('aGo').onclick=()=>{T.age=age;T.consent=true;T.start=T.start||new Date().toISOString();save();close()};
 },false);
}

/* ---------- instalar en pantalla de inicio ---------- */
let deferred=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
addEventListener('appinstalled',()=>{T.installed=true;save();toast('Nubi ya está en tu pantalla de inicio')});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installTip(force){
 if(standalone()){T.installed=true;save();if(force)toast('Ya la tienes instalada');return}
 const how=isIOS?'<p>En iPhone abre esta página en Safari, toca el botón Compartir (el cuadrito con flecha) y luego <b>Agregar a pantalla de inicio</b>.</p>'
  :deferred?'<p>Toca el botón y Nubi quedará como app en tu teléfono, aunque no tengas internet.</p>'
  :'<p>En Android abre el menú de Chrome (los tres puntos) y toca <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</p>';
 open('<h2>Ponla en tu pantalla de inicio</h2>'+how+'<div class="acts">'+(deferred&&!isIOS?'<button class="go" id="aIns">Instalar Nubi</button>':'')+'<button id="aLater">Ahora no</button></div>',()=>{
  $('aLater').onclick=close;
  if($('aIns'))$('aIns').onclick=async()=>{deferred.prompt();const r=await deferred.userChoice;deferred=null;if(r.outcome==='accepted'){T.installed=true;save()}close()};
 });
}

/* ---------- registro de uso ---------- */
function markOpen(){const k=dayKey(new Date());T.days[k]=(T.days[k]||0)+1;T.opens++;save()}
let since=document.visibilityState==='visible'?Date.now():0;
function flush(){if(!since)return;const k=dayKey(new Date());T.secs[k]=(T.secs[k]||0)+Math.min(3600,Math.round((Date.now()-since)/1000));since=document.visibilityState==='visible'?Date.now():0;save()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){since=Date.now();markOpen();setTimeout(checkin,600)}else flush()});
addEventListener('pagehide',flush);setInterval(flush,30000);

/* ---------- antes y después de respirar ---------- */
let pending=null,passing=false;
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#bBreath');
 if(!b||passing||b.disabled)return;
 e.stopImmediatePropagation();e.preventDefault();
 open('<h2>Antes de respirar</h2><p>¿Cómo te sientes ahorita?</p>'+facesHtml('pre')+'<div class="acts"><button id="aSkip">Saltar</button></div>',box=>{
  const go=v=>{pending={at:new Date().toISOString(),pre:v?Number(v):null};close();passing=true;try{b.click()}finally{passing=false}};
  pick(box,'.faces button',v=>setTimeout(()=>go(v),180));$('aSkip').onclick=()=>go(null);
 });
},true);
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#moodBtns button');if(!b)return;
 const s=pending||{at:new Date().toISOString(),pre:null};pending=null;
 const g=game();s.post=b.dataset.m;s.min=g.len||null;T.sessions.push(s);if(T.sessions.length>400)T.sessions.shift();save();
},true);

/* ---------- registro diario (una vez al día, desde el segundo día) ---------- */
function checkin(){
 if(!T.consent||sheet.classList.contains('on'))return;
 const k=dayKey(new Date());if(T.checkins[k]||!T.start||dayKey(new Date(T.start))===k)return;
 open('<h2>¿Cómo estuvo tu día?</h2><p>Del 1 al 5. Una sola pregunta.</p>'+facesHtml('day')+'<div class="acts"><button id="aSkip">Ahora no</button></div>',box=>{
  pick(box,'.faces button',v=>{T.checkins[k]=Number(v);save();setTimeout(()=>{close();maybeSurvey()},200)});
  $('aSkip').onclick=()=>{T.checkins[k]=0;save();close()};
 });
}

/* ---------- encuesta (desde el día 5 de uso) ---------- */
const usedDays=()=>Object.keys(T.days).length;
function surveyDue(){return !T.survey&&usedDays()>=5}
function maybeSurvey(){if(surveyDue()&&Date.now()-T.lastSurveyAsk>864e5){T.lastSurveyAsk=Date.now();save();survey()}}
function survey(){
 const a=Object.assign({},T.survey||{});
 const q=SURVEY.map(s=>'<div class="q"><p>'+esc(s.t)+'</p>'+(s.type==='faces'?facesHtml(s.id,a[s.id]):s.type==='opts'?'<div class="opts" data-q="'+s.id+'">'+s.o.map(o=>'<button data-v="'+esc(o)+'" aria-pressed="'+(a[s.id]===o)+'">'+esc(o)+'</button>').join('')+'</div>':'<textarea id="aTxt" maxlength="400">'+esc(a.texto||'')+'</textarea>')+'</div>').join('');
 open('<h2>Encuesta de la prueba</h2><p>Son 8 preguntas, tardas un minuto.</p>'+q+'<p id="aWarn"></p><div class="acts"><button class="go" id="aSend">Guardar respuestas</button><button id="aLater">Después</button></div>',box=>{
  box.querySelectorAll('[data-q]').forEach(g=>pick(g,'button',v=>{a[g.dataset.q]=g.classList.contains('faces')?Number(v):v}));
  $('aLater').onclick=close;
  $('aSend').onclick=()=>{a.texto=($('aTxt').value||'').trim();const miss=SURVEY.filter(s=>s.type!=='text'&&a[s.id]==null).length;
   if(miss){$('aWarn').textContent='Te faltan '+miss+' preguntas.';return}
   a.at=new Date().toISOString();T.survey=a;save();close();toast('¡Gracias! Ahora toca Enviar resultados');setTimeout(panel,500)};
 });
}

/* ---------- resumen para compartir ---------- */
function summary(){
 flush();const g=game(),ss=T.sessions,mins=Math.round(Object.values(T.secs).reduce((x,y)=>x+y,0)/60);
 const pairs=ss.filter(s=>s.pre);const avgPre=pairs.length?(pairs.reduce((x,s)=>x+s.pre,0)/pairs.length).toFixed(1):'-';
 const post={};ss.forEach(s=>{post[s.post]=(post[s.post]||0)+1});
 const ck=Object.values(T.checkins).filter(Boolean);const avgCk=ck.length?(ck.reduce((x,y)=>x+y,0)/ck.length).toFixed(1):'-';
 const sv=T.survey;
 const lines=['Nubi prueba · '+T.code,'Edad: '+(AGES[T.age]||'-'),'Desde: '+(T.start?T.start.slice(0,10):'-')+' · días de uso: '+usedDays()+' · minutos en app: '+mins+' · instalada: '+(T.installed||standalone()?'sí':'no'),
  'Respiraciones: '+ss.length+' · ánimo antes (1-5): '+avgPre+' · después: '+(Object.entries(post).map(([k,v])=>k+' '+v).join(', ')||'-'),
  'Ánimo del día (1-5): '+avgCk+' en '+ck.length+' días',
  'Juego: compañero '+(g.type||'-')+' · mundo '+(g.world||'-')+' · gotas '+(g.drops||0)+' · días con calma '+((g.days||[]).length),
  sv?'Encuesta: relaja '+sv.relaja+' · fácil '+sv.facil+' · le gusta '+sv.gusta+' · recomienda '+sv.recomienda+' · favorito '+sv.favorito+' · reloj '+sv.reloj+' · tono '+(sv.serio||'-')+(sv.texto?' · comentario: '+sv.texto.replace(/\s+/g,' '):''):'Encuesta: pendiente',
  'Versión '+VERSION];
 const data={c:T.code,a:T.age,s:T.start,d:usedDays(),m:mins,i:!!(T.installed||standalone()),n:ss.length,pre:avgPre,post,ck:avgCk,ckn:ck.length,pet:g.type,w:g.world,g:g.drops,sv,v:VERSION};
 return lines.join('\n')+'\n#datos '+btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
async function share(){
 const text=summary();
 try{if(navigator.share){await navigator.share({title:'Mis resultados de Nubi',text});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);toast('Copiado. Pégalo en un mensaje a quien te invitó')}catch(e){open('<h2>Copia este texto</h2><textarea readonly style="min-height:220px">'+esc(text)+'</textarea><div class="acts"><button id="aX">Cerrar</button></div>',()=>{$('aX').onclick=close})}
}

/* ---------- recordatorios en el calendario (.ics) ---------- */
function ics(){
 const g=game(),times=(g.times&&g.times.length?g.times:['08:00','16:00','21:00']),names=['Despertar','Después de la escuela o el trabajo','Antes de dormir'];
 const d=new Date(),ds=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate()),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 let s='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Nubi//Pruebas//ES\r\nCALSCALE:GREGORIAN\r\n';
 times.forEach((t,i)=>{const [h,m]=t.split(':');s+='BEGIN:VEVENT\r\nUID:nubi-'+T.code+'-'+i+'@nubi\r\nDTSTAMP:'+stamp+'\r\nDTSTART:'+ds+'T'+pad(h)+pad(m)+'00\r\nDURATION:PT5M\r\nRRULE:FREQ=DAILY\r\nSUMMARY:Momento de calma con Nubi\r\nDESCRIPTION:'+(names[i]||'Momento de calma')+'. Abre Nubi y respira 2 minutos.\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Momento de calma con Nubi\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT\r\n'});
 s+='END:VCALENDAR\r\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/calendar'}));a.download='nubi-momentos-de-calma.ics';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
 toast('Abre el archivo para agregar los recordatorios a tu calendario');
}

/* ---------- aviso mientras la app está abierta ---------- */
let lastNote='';
function tick(){
 const g=game();if(!g.times||!('Notification' in window)||Notification.permission!=='granted')return;
 const d=new Date(),now=pad(d.getHours())+':'+pad(d.getMinutes()),k=dayKey(d)+now;
 if(g.times.includes(now)&&lastNote!==k&&document.visibilityState!=='visible'){lastNote=k;navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.showNotification('Momento de calma',{body:(g.name||'Tu compañero')+' te espera para respirar',icon:'icons/icon-192.png',tag:'nubi-calma'}))}
}
setInterval(tick,20000);

/* ---------- reporte de errores ---------- */
const ERRS=[];
addEventListener('error',e=>{ERRS.push((e.message||'error')+' @'+((e.filename||'').split('/').pop())+':'+(e.lineno||''));if(ERRS.length>5)ERRS.shift()});
addEventListener('unhandledrejection',e=>{ERRS.push('promesa: '+String(e.reason&&e.reason.message||e.reason).slice(0,120));if(ERRS.length>5)ERRS.shift()});
function bugReport(){
 const kinds=['Se traba o falla','Se ve mal','No se entiende','Otra cosa'];let kind=0;
 open('<h2>Reportar un error</h2><p>Cuéntanos qué pasó. Se agregan solos tu código anónimo, la versión y el tipo de teléfono.</p>'+
  '<div class="opts" id="bKind">'+kinds.map((k,i)=>'<button type="button" data-v="'+i+'"'+(i==0?' aria-pressed="true"':'')+'>'+k+'</button>').join('')+'</div>'+
  '<textarea id="bTxt" maxlength="800" placeholder="¿Qué estabas haciendo y qué pasó?"></textarea>'+
  '<div class="acts"><button class="go" id="bSend">Enviar reporte</button><button id="bX">Cancelar</button></div>',box=>{
  pick(box,'#bKind button',v=>{kind=Number(v)});
  $('bX').onclick=close;
  $('bSend').onclick=async()=>{
   const g=game(),txt=($('bTxt').value||'').trim();
   if(!txt){toast('Escribe qué pasó, aunque sea una línea');return}
   const body=['REPORTE DE ERROR · '+T.code,'Tipo: '+kinds[kind],'Qué pasó: '+txt.replace(/\s+/g,' '),
    'Versión: '+VERSION,'Pantalla: '+innerWidth+'x'+innerHeight+' · '+(standalone()?'instalada':'navegador'),
    'Mundo: '+(g.world||'-')+' · compañero: '+(g.type||'-'),'Errores recientes: '+(ERRS.join(' | ')||'ninguno'),'Teléfono: '+navigator.userAgent].join('\n');
   close();
   try{if(navigator.share){await navigator.share({title:'Reporte de error',text:body});return}}catch(e){if(e&&e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(body);toast('Copiado. Pégalo en un mensaje a quien te invitó')}catch(e){open('<h2>Copia este texto</h2><textarea readonly style="min-height:220px">'+esc(body)+'</textarea><div class="acts"><button id="aX">Cerrar</button></div>',()=>{$('aX').onclick=close})}
  };
 });
}

/* ---------- panel de pruebas ---------- */
function panel(){
 flush();const mins=Math.round(Object.values(T.secs).reduce((x,y)=>x+y,0)/60);
 open('<h2>Prueba de Nubi</h2><p>Tu código de tester (anónimo)</p><div class="code">'+T.code+'</div>'+
  '<h3>Tu avance en la prueba</h3>'+
  '<div class="stat"><span>Días que la usaste</span><span>'+usedDays()+'</span></div>'+
  '<div class="stat"><span>Minutos en Nubi</span><span>'+mins+'</span></div>'+
  '<div class="stat"><span>Veces que respiraste</span><span>'+T.sessions.length+'</span></div>'+
  '<div class="stat"><span>Encuesta</span><span>'+(T.survey?'Contestada':usedDays()>=5?'Lista para contestar':'Se abre en el día 5')+'</span></div>'+
  '<div class="acts"><button class="go" id="aShare">Enviar resultados</button><button id="aBug">Reportar un error</button></div><div class="acts">'+(T.survey||usedDays()>=5?'<button id="aSurv">'+(T.survey?'Cambiar respuestas':'Contestar encuesta')+'</button>':'')+'</div>'+
  '<h3>Recordatorios</h3><p>Agrega tus tres momentos de calma a tu calendario para que te avise aunque Nubi esté cerrada. Las horas se cambian en la pestaña Momentos.</p>'+
  '<div class="acts"><button id="aCal">Agregar a mi calendario</button>'+('Notification' in window&&Notification.permission==='default'?'<button id="aNot">Permitir avisos</button>':'')+'</div>'+
  '<h3>App</h3><div class="acts">'+(standalone()?'':'<button id="aInst">Poner en pantalla de inicio</button>')+'<button id="aX">Cerrar</button></div>'+
  '<p style="margin-top:14px">Versión '+VERSION+'. Tus datos solo están en este teléfono. Si borras Nubi o los datos del navegador, se pierden.</p>',()=>{
  $('aShare').onclick=share;$('aBug').onclick=bugReport;$('aCal').onclick=ics;$('aX').onclick=close;
  if($('aSurv'))$('aSurv').onclick=survey;if($('aInst'))$('aInst').onclick=()=>installTip(true);
  if($('aNot'))$('aNot').onclick=async()=>{const r=await Notification.requestPermission();toast(r==='granted'?'Listo, te avisaremos si Nubi está abierta en segundo plano':'Sin avisos. Puedes usar el calendario');panel()};
 });
 
}
/* En teléfono la barra superior se oculta: "Prueba" vive como una pestaña más */
function addTab(){const t=$('tabs');if(!t||t.querySelector('#aTab'))return;const b=document.createElement('button');b.id='aTab';b.type='button';b.textContent='Prueba';b.setAttribute('aria-label','Prueba: tu código, encuesta y resultados');b.addEventListener('click',e=>{e.stopPropagation();panel()});t.append(b);dot()}
if($('tabs')){new MutationObserver(addTab).observe($('tabs'),{childList:true});addTab()}
function dot(){const b=$('aTab');if(b)b.textContent=surveyDue()?'Prueba •':'Prueba'}

/* ---------- arranque ---------- */
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
markOpen();dot();
if(!T.consent)welcome();else{setTimeout(checkin,800);if(T.opens>=2&&!T.tipShown&&!T.installed)setTimeout(()=>{if(!sheet.classList.contains('on')&&!document.querySelector('.tut.on,#tut')){T.tipShown=true;save();installTip()}},4000)}
})();
