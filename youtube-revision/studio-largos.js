// Largos programados por Studio (2026-12-18). Pegar ANTES studio-cortos.js (usa SV, SL, W, D, TXT, GETF, PUT, VID, LIMS).
// Plan: youtube-revision/plan-up.json (mkplan.py: slug, title, desc, tags, fecha, fechaS «19 abr 2027», hora «8:00»).
// Por largo, un browser_batch:
//   LA(N) → LB(N) → type fechaS + Enter → wait 1 s → FT() → type hora + Enter → wait 1-3 s → LC(N)
// LC no programa si la fecha o la hora no coinciden (devuelve «FECHA/HORA MAL»); «aun subiendo» → repetir LC(N).
window.PU=null;window.LR={};
window.CLS=async()=>{const r=await W(()=>{const e=[...document.querySelectorAll('ytcp-button,button')].find(b=>b.offsetParent&&b.innerText.trim()==='Entendido');if(e){e.click();return ''}
 const b2=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&/Publicar de todas formas/.test(b.innerText));if(b2){b2.click();return ''}
 const sd=[...document.querySelectorAll('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog')].find(d=>d.offsetParent);if(sd){const m=sd.innerText.match(/(\d+ de \w+ de \d{4}) a las ([\d:]+)/);const x=sd.querySelector('#close-button')||[...sd.querySelectorAll('ytcp-button,button')].find(b=>b.innerText.trim()==='Cerrar');x&&x.click();return 'cerrado '+(m?m[1]+' '+m[2]:'')}
 if(!(D()&&D().offsetParent))return 'sin-dlg';return ''},20000);return r||'cls-timeout'};
window.OPEN=async()=>{await W(()=>!(D()&&D().offsetParent),8000);
 const cb=[...document.querySelectorAll('ytcp-button,#create-icon')].find(b=>b.innerText.trim()==='Crear'||b.id==='create-icon');cb.click();
 const it=await W(()=>[...document.querySelectorAll('tp-yt-paper-item')].find(i=>/Subir v[ií]deos/.test(i.innerText)&&i.offsetParent),8000);if(!it)return false;it.click();return true};
window.LA=async N=>{if(!PU)window.PU=await (await fetch(SV+'youtube-revision/plan-up.json')).json();const p=PU[N],s=p.slug;
 if(!await OPEN())return N+' no-menu';
 const inp=await W(()=>D()&&D().offsetParent&&D().querySelector('input[type=file]'));if(!inp)return 'no-input';
 const f=await GETF(['salida/'+s+'.mp4'],'video/mp4');if(!f)return 'no-mp4';PUT(inp,f);
 const tt=await W(()=>D().querySelector('#title-textarea #textbox'),30000);if(!tt)return 'no-title';await SL(2500);
 if(LIMS())return 'LIMITE-SUBIDA';
 TXT(tt,p.title);await SL(300);TXT(D().querySelector('#description-textarea #textbox'),p.desc);await SL(300);
 let mini='-';
 if(!window.THLIM){const ti=D().querySelector('input#file-loader');const th=await GETF(['salida/'+s+'.miniatura.png'],'image/png');
  if(ti&&th){await SL(2000);PUT(ti,th);await SL(5000);
   if(/miniaturas personalizadas diarias/i.test(document.body.innerText)){window.THLIM=true;mini='LIM';const x=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&b.innerText.trim()==='Cerrar');x&&x.click();await SL(500)}
   else mini=D().querySelector('.ytcpThumbnailUploaderHostSelected')?'ok':'?'}else mini='nofile'}
 D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').click();await SL(400);
 const tg=D().querySelector('#toggle-button');if(tg&&!D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]')?.offsetParent){tg.click();await SL(1500)}
 D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').click();await SL(300);
 const ti2=D().querySelector('#tags-container input');
 for(const t of p.tags.split(',').map(x=>x.trim()).filter(Boolean)){ti2.focus();document.execCommand('insertText',false,t);ti2.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true}));await SL(150)}
 await SL(500);
 window.CUR={N,s,id:VID(),chips:D().querySelectorAll('ytcp-chip').length,mini,ia:D().querySelector('[name=VIDEO_HAS_ALTERED_CONTENT_YES]').getAttribute('aria-checked'),mk:D().querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').getAttribute('aria-checked')};
 if(LIMS())return 'LIMITE-SUBIDA '+JSON.stringify(CUR);return JSON.stringify(CUR)};
window.FD=async()=>{const tr=D().querySelector('ytcp-date-picker ytcp-dropdown-trigger')||D().querySelector('#datepicker-trigger');tr.click();await SL(1200);const i=[...document.querySelectorAll('ytcp-date-picker input, tp-yt-paper-dialog input')].find(x=>x.offsetParent&&!x.closest('#time-of-day-container'));if(!i)return 'no-date-input';i.focus();i.select();return 'ok-fecha'};
window.FT=()=>{const i=D().querySelector('#time-of-day-container input');i.focus();i.click();i.select();return 'ok-hora'};
window.LV=()=>(D().querySelector('#second-container')?.innerText||'').replace(/\s+/g,' ').slice(0,120)+' | '+D().querySelector('#time-of-day-container input')?.value;
window.LB=async N=>{const c=window.CUR;if(!c||c.N!==N)return 'CUR distinto';if(LIMS())return 'LIMITE-SUBIDA';
 if(c.ia!=='true'||c.mk!=='true'||c.chips<2)return 'REVISAR '+JSON.stringify(c);
 for(let k=0;k<3;k++){D().querySelector('#next-button').click();await SL(1500)}
 const ex=await W(()=>D().querySelector('#second-container-expand-button'),8000);ex.click();await SL(1500);return 'prog '+PU[N].fechaS+' / '+PU[N].hora+' '+await FD()};
window.LC=async N=>{const c=window.CUR,p=PU[N];const t=LV();
 if(!t.includes(p.fechaS)||!t.endsWith('| '+p.hora))return 'FECHA/HORA MAL: '+t;
 const ok=await W(()=>!/Subiendo|Subiéndose/.test(D().querySelector('.left-button-area')?.innerText||'')&&'y',30000);if(!ok)return 'aun subiendo';
 if(!c.id)c.id=VID();D().querySelector('#done-button').click();await SL(2500);const cl=await CLS();
 LR[N]=`${N}=${c.id} ${c.s} chips=${c.chips} mini=${c.mini} ia=${c.ia} mk=${c.mk} ${p.fecha} ${p.hora} ${cl}`;
 await fetch(SV+'save/lr.json',{method:'POST',body:JSON.stringify(LR,null,1)});return LR[N]};
