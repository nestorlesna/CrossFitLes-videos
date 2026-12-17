// Funciones para pegar con javascript_tool en una página de studio.youtube.com (canal FitLesUY).
// Studio no permite eval (CSP/Trusted Types): pegar el bloque entero en cada pestaña/página nueva.
// Necesita el servidor local con CORS (127.0.0.1:8767, GET /sleep/<ms>, POST /save/<x>.json → youtube-revision/).
// Ver SUBIR-A-YOUTUBE.md § 6 duodecies.
//
//   await A(N)  → abre Crear → Subir vídeos, carga salida/<slug>.corto.mp4, título, descripción, (miniatura si !THLIM),
//                 lista «Videos cortos de ejercicios», no para niños, IA = Sí, etiquetas. Devuelve CUR (JSON) o
//                 «LIMITE-SUBIDA …» (cerrar el diálogo con CLOSEDLG() o la X: no queda borrador).
//   await B(N)  → Siguiente ×3, Público, Publicar (+ «Publicar de todas formas»), guarda en rc2.json / rcm2.json.
//   FILL(N) + PUBL() → terminar un BORRADOR (en /video/<ID>/edit → «Editar borrador»).
//   CHK1([slug,id,largo]) → auditoría de solo lectura por iframe (IA, no niños, lista, etiquetas, link al largo).
// N = índice en youtube-revision/plan-cortos.json. 2 cortos (A,B,A,B) por browser_batch.

window.SV='http://127.0.0.1:8767/';
window.SL=ms=>fetch(SV+'sleep/'+ms); // setTimeout se congela en pestañas no visibles
window.W=async(f,t=20000)=>{const e=Date.now()+t;while(Date.now()<e){let v;try{v=f()}catch(x){}if(v)return v;await SL(400);}return null};
window.D=()=>document.querySelector('ytcp-uploads-dialog');
window.TXT=(el,t)=>{el.focus();document.execCommand('selectAll');document.execCommand('insertText',false,t)};
window.GETF=async(paths,type)=>{for(const p of paths){const r=await fetch(SV+p);if(r.ok){const b=await r.blob();return new File([b],p.split('/').pop(),{type})}}return null};
window.PUT=(inp,f)=>{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}))};
window.VID=()=>{for(const a of (D()?D().querySelectorAll('a'):[])){const m=(a.href||'').match(/(?:shorts\/|youtu\.be\/|video\/)([\w-]{11})/);if(m)return m[1]}return ''};
window.LIMS=()=>/L[ií]mite diario de subida/.test(D()?.innerText||'');
window.RES={};window.RCM={};
window.SAVE=async()=>{await fetch(SV+'save/rc2.json',{method:'POST',body:JSON.stringify(RES,null,1)});await fetch(SV+'save/rcm2.json',{method:'POST',body:JSON.stringify(RCM,null,1)})};
window.THLIM=false; // true = no intentar miniatura (tope diario de miniaturas)

// Lista: el checkbox se identifica por test-id = id de la lista (PLaxjIdaCJSz8); el texto del label no sirve.
window.PLSET=async()=>{let pl=D().querySelector('ytcp-video-metadata-playlists').innerText;for(let k=0;k<3&&!/Videos cortos/.test(pl);k++){D().querySelector('ytcp-video-metadata-playlists ytcp-dropdown-trigger').click();
 const cb=await W(()=>{const c=document.querySelector('ytcp-playlist-dialog ytcp-checkbox-lit[test-id^="PLaxjIdaCJSz8"]');return c&&c.offsetParent&&c},10000);
 if(cb){if(cb.querySelector('[role=checkbox]')?.getAttribute('aria-checked')!=='true')cb.click();await SL(600);document.querySelector('ytcp-playlist-dialog ytcp-button.done-button').click();await SL(1500)}
 pl=D().querySelector('ytcp-video-metadata-playlists').innerText}return /Videos cortos/.test(pl)};

window.A=async N=>{
 if(!window.PL) window.PL=await (await fetch(SV+'youtube-revision/plan-cortos.json')).json();
 const p=PL[N],s=p.slug,L=N+' '+s;
 if(!(D()&&D().offsetParent)){
  const cb=[...document.querySelectorAll('ytcp-button,#create-icon')].find(b=>b.innerText.trim()==='Crear'||b.id==='create-icon');cb.click();
  const it=await W(()=>[...document.querySelectorAll('tp-yt-paper-item')].find(i=>/Subir v[ií]deos/.test(i.innerText)&&i.offsetParent),8000);if(!it)return L+' no-menu';it.click();
 }
 const inp=await W(()=>D()&&D().querySelector('input[type=file]'));if(!inp)return L+' no-input';
 const f=await GETF(['salida/'+s+'.corto.mp4','salida/subidos/EnYoutube/'+s+'.corto.mp4','salida/subidos/EnTikTok/'+s+'.corto.mp4'],'video/mp4');if(!f)return L+' no-mp4';
 PUT(inp,f);
 const tt=await W(()=>D().querySelector('#title-textarea #textbox'),30000);if(!tt)return L+' no-title';
 await SL(2500);
 if(LIMS())return 'LIMITE-SUBIDA '+L;
 TXT(tt,p.title);await SL(300);TXT(D().querySelector('#description-textarea #textbox'),p.desc);await SL(300);
 let mini='-';
 if(!window.THLIM){const ti=D().querySelector('input#file-loader');const th=await GETF(['salida/'+s+'.miniatura.png','salida/subidos/EnYoutube/'+s+'.miniatura.png','salida/subidos/EnTikTok/'+s+'.miniatura.png','salida/subidos/EnTikTok/viejos/'+s+'.miniatura.png'],'image/png');
  if(ti&&th){await SL(2000);PUT(ti,th);await SL(5000);
   // el aviso de tope es un popup FUERA del diálogo de subida
   if(/miniaturas personalizadas diarias/i.test(document.body.innerText)){window.THLIM=true;mini='LIM';const x=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&b.innerText.trim()==='Cerrar');x&&x.click();await SL(500)}
   else mini=D().querySelector('.ytcpThumbnailUploaderHostSelected')?'ok':'?'}else mini='nofile'}
 const plok=await PLSET();
 D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').click();await SL(400);
 const tg=D().querySelector('#toggle-button');if(tg&&!D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]')?.offsetParent){tg.click();await SL(1500)}
 D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').click();await SL(300);
 const ti2=D().querySelector('#tags-container input');
 for(const t of p.tags.split(',').map(x=>x.trim()).filter(Boolean)){ti2.focus();document.execCommand('insertText',false,t);ti2.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true}));await SL(150)}
 await SL(500);
 window.CUR={N,s,id:VID(),chips:D().querySelectorAll('ytcp-chip').length,mini,pl:plok,ia:D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').getAttribute('aria-checked'),mk:D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').getAttribute('aria-checked')};
 if(LIMS())return 'LIMITE-SUBIDA '+JSON.stringify(CUR);
 return JSON.stringify(CUR);
};

window.B=async N=>{
 const c=window.CUR;if(!c||c.N!==N)return 'CUR distinto';
 if(LIMS())return 'LIMITE-SUBIDA (no publico)';
 if(!c.pl||c.ia!=='true'||c.mk!=='true'||c.chips<2)return 'REVISAR '+JSON.stringify(c);
 for(let k=0;k<3;k++){D().querySelector('#next-button').click();await SL(1500)}
 const pub=await W(()=>D().querySelector('[name=PUBLIC]'),8000);pub.click();await SL(800);
 if(!c.id)c.id=VID();
 D().querySelector('#done-button').click();
 const r=await W(()=>{const b=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&/Publicar de todas formas/.test(b.innerText));if(b){b.click();return ''}
  if(/publicado|Procesando|procesando/.test([...document.querySelectorAll('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog, tp-yt-paper-dialog')].filter(d=>d.offsetParent).map(d=>d.innerText).join(' ')))return 'PUB';return ''},30000);
 const st=r||'??';
 const dl=[...document.querySelectorAll('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog')].filter(d=>d.offsetParent);
 for(const d of dl){for(const a of d.querySelectorAll('a')){const m=(a.href||'').match(/(?:shorts\/|youtu\.be\/)([\w-]{11})/);if(m&&!c.id)c.id=m[1]}}
 for(const d of dl){const x=d.querySelector('#close-button');x&&x.click()}
 RES[N]=`${N}=${c.id} ${c.s} chips=${c.chips} mini=${c.mini} pl=${c.pl} ia=${c.ia} mk=${c.mk} ${st}`;
 if(c.mini==='ok')RCM[c.id]={slug:c.s,s:'ok',k:'ok'};
 await SAVE();return RES[N];
};

// Terminar un borrador: en /video/<ID>/edit hacer clic en «Editar borrador» y después FILL(N) y PUBL().
window.FILL=async N=>{
 if(!window.PL) window.PL=await (await fetch(SV+'youtube-revision/plan-cortos.json')).json();
 const p=PL[N];
 TXT(D().querySelector('#title-textarea #textbox'),p.title);await SL(300);TXT(D().querySelector('#description-textarea #textbox'),p.desc);await SL(300);
 const plok=await PLSET();
 D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').click();await SL(400);
 const tg=D().querySelector('#toggle-button');if(tg&&!D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]')?.offsetParent){tg.click();await SL(1500)}
 D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').click();await SL(300);
 const ti2=D().querySelector('#tags-container input');
 if(D().querySelectorAll('ytcp-chip').length<2)for(const t of p.tags.split(',').map(x=>x.trim()).filter(Boolean)){ti2.focus();document.execCommand('insertText',false,t);ti2.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true}));await SL(150)}
 await SL(500);
 return {pl:plok,ia:D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').getAttribute('aria-checked'),mk:D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').getAttribute('aria-checked'),chips:D().querySelectorAll('ytcp-chip').length}};
window.PUBL=async()=>{for(let k=0;k<3;k++){D().querySelector('#next-button').click();await SL(1500)}
 const pub=await W(()=>D().querySelector('[name=PUBLIC]'),8000);pub.click();await SL(800);
 D().querySelector('#done-button').click();
 const r=await W(()=>{const b=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&/Publicar de todas formas/.test(b.innerText));if(b){b.click();return ''}
  const t=[...document.querySelectorAll('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog, tp-yt-paper-dialog')].filter(d=>d.offsetParent).map(d=>d.innerText).join(' ');if(/publicado|Procesando|procesando/.test(t))return 'PUB';return ''},30000);
 for(const d of [...document.querySelectorAll('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog')].filter(d=>d.offsetParent)){const x=d.querySelector('#close-button');x&&x.click()}
 return r||'??'};

// Auditoría de solo lectura (iframe). La pestaña se cuelga tras ~50 iframes: navegar la misma pestaña y volver a pegar.
window.CR={};
window.CHK1=async([slug,id,largo])=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0.01;z-index:-1';f.src='/video/'+id+'/edit';document.body.appendChild(f);
 let r={slug,id,st:'timeout'};
 try{for(let k=0;k<50;k++){await SL(500);const d=f.contentDocument;if(!d)continue;const t=d.querySelector('#title-textarea #textbox');const mk=d.querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]');if(t&&mk&&d.querySelector('ytcp-video-metadata-playlists')){
   let ia=d.querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]');if(!ia){d.querySelector('#toggle-button')?.click();for(let j=0;j<10&&!ia;j++){await SL(500);ia=d.querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]')}}
   await SL(500);
   const desc=d.querySelector('#description-textarea #textbox')?.innerText||'';
   r={slug,id,st:'ok',draft:/en borrador/.test(d.body.innerText),t:t.innerText.includes('🎬'),mk:mk.getAttribute('aria-checked'),ia:ia?.getAttribute('aria-checked'),chips:d.querySelectorAll('ytcp-chip').length,pl:/Videos cortos/.test(d.querySelector('ytcp-video-metadata-playlists').innerText),link:largo?desc.includes(largo):null,app:desc.includes('nestorlesna.github.io'),vis:(d.querySelector('ytcp-video-metadata-visibility')?.innerText||'').replace(/\s+/g,' ').replace('Visibilidad ',''),th:!!d.querySelector('.ytcpThumbnailUploaderHostSelected')};break}}}catch(e){r.st='err '+e}
 f.src='about:blank';f.remove();CR[id]=r;return r};
