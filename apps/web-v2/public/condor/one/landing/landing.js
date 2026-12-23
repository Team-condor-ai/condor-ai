
const reducido=new URLSearchParams(location.search).get('movimiento')==='reducido';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];

/* ---------- contenido real ---------- */
const REELS=[
  {t:'img',src:'/condor/one/landing/f/97d9395276.jpg',cuenta:'Neisstech'},
  {t:'vid',src:'/condor/one/landing/f/1b58285e3d.mp4',poster:'/condor/one/landing/f/c29a0b2b31.jpg',cuenta:'Howden'},
  {t:'img',src:'/condor/one/landing/f/be2ec397a2.jpg',cuenta:'Tecnobox'},
  {t:'img',src:'/condor/one/landing/f/a2267cea5f.jpg',cuenta:'Neisstech'},
  {t:'img',src:'/condor/one/landing/f/b1fc3a7c52.jpg',cuenta:'Neisstech'},
  {t:'img',src:'/condor/one/landing/f/4073578957.jpg',cuenta:'Tecnobox'}
];
const ICO={cam:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="4"/><circle cx="12" cy="13" r="3.4"/><path d="M8 6l1.2-2h5.6L16 6"/></svg>',
  cor:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  com:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  env:'<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'};
function slideReel(r,conVideo){
  const media=(r.t==='vid'&&conVideo)?`<video src="${r.src}" poster="${r.poster}" muted loop playsinline preload="metadata"></video>`:`<img src="${r.poster||r.src}" alt="">`;
  return `<div class="reel">${media}<div class="ui-top"><span>Reels</span>${ICO.cam}</div><div class="ui-der">${ICO.cor}${ICO.com}${ICO.env}</div><div class="ui-bajo"><i><img src="/condor/one/landing/f/29676cbfee.svg" alt=""></i>${r.cuenta}<em>Seguir</em></div></div>`;
}
function montarReels(cont,conVideo){
  const n=REELS.length;
  cont.innerHTML=`<div class="pista">${REELS.map(r=>slideReel(r,conVideo)).join('')}${slideReel(REELS[0],false)}</div><div class="puntos">${REELS.map((_,i)=>'<b'+(i?'':' class="on"')+'></b>').join('')}</div>`;
  const pista=$('.pista',cont),pts=$$('.puntos b',cont),vids=$$('video',cont),reels=$$('.reel',cont);
  let i=0;
  const ver=()=>vids.forEach(v=>{if(v.closest('.reel')===reels[i]){v.currentTime=0;v.play().catch(()=>{})}else v.pause()});
  const ir=()=>{
    i++;
    gsap.to(pista,{yPercent:-i*100/(n+1),duration:.95,ease:'power3.inOut',onComplete:()=>{if(i===n){i=0;gsap.set(pista,{yPercent:0})}}});
    pts.forEach((p,k)=>p.classList.toggle('on',k===(i%n)));
    setTimeout(ver,450);
  };
  const dur=()=>(REELS[i%n].t==='vid'&&conVideo)?6500:2800;
  const ciclo=()=>setTimeout(()=>{if(!document.hidden&&!cont.dataset.pausa)ir();ciclo()},dur());
  if(!reducido)ciclo();
  cont._pausar=v=>{cont.dataset.pausa=v?'1':'';if(v)vids.forEach(x=>x.pause());else ver()};
  return cont;
}
if(typeof gsap!=='undefined'){var reelsMain=montarReels($('#reels-main'),true)}

/* feed de anuncios (fase 2 del escenario) */
$('#pista-feed').innerHTML=[
 {src:'/condor/one/landing/f/be2ec397a2.jpg',q:'Tecnobox'},{src:'/condor/one/landing/f/97d9395276.jpg',q:'Neisstech'},{src:'/condor/one/landing/f/4073578957.jpg',q:'Tecnobox'}
].map(p=>`<div class="post"><div class="quien"><i></i>${p.q}<small>Publicidad</small></div><img src="${p.src}" alt=""><div class="btnp">Más información</div></div>`).join('');

/* edificio: pilares dibujados en su posición final; la animación los junta */
(()=>{
  const sv=$('#edif-svg');if(!sv)return;
  const T='#151517',A='#014CFD',W=110,BASE=640;
  const pil=(x0,top,flancos)=>{
    const x1=x0+W,paso=46;let s=`<rect x="${x0}" y="${top}" width="${W}" height="${BASE-top}" fill="#EEF3FF" opacity=".7"/>`;
    let k=0;for(let y=BASE;y-paso>=top;y-=paso,k++){
      s+=`<line x1="${x0+6}" x2="${x1-6}" y1="${y}" y2="${y}" stroke="${A}" stroke-width="1.6"/>`;
      s+=k%2?`<line x1="${x1-6}" y1="${y}" x2="${x0+6}" y2="${y-paso}" stroke="${A}" stroke-width="1.2"/>`:`<line x1="${x0+6}" y1="${y}" x2="${x1-6}" y2="${y-paso}" stroke="${A}" stroke-width="1.2"/>`;
    }
    s+=`<line x1="${x0+6}" x2="${x0+6}" y1="${top}" y2="${BASE}" stroke="${T}" stroke-width="3.4"/><line x1="${x1-6}" x2="${x1-6}" y1="${top}" y2="${BASE}" stroke="${T}" stroke-width="3.4"/>`;
    s+=`<line x1="${x0}" x2="${x1}" y1="${top}" y2="${top}" stroke="${T}" stroke-width="4"/>`;
    for(const lado of flancos){const ex=lado<0?x0+6:x1-6;
      [top+34,top+34+92,top+34+184].forEach(y=>{if(y<BASE-40)s+=`<line x1="${ex}" x2="${ex+lado*20}" y1="${y}" y2="${y}" stroke="${T}" stroke-width="3"/><rect x="${ex+lado*20-3}" y="${y}" width="6" height="15" rx="3" fill="#fff" stroke="${T}" stroke-width="1.8"/>`});}
    return s;
  };
  $('#pilares').innerHTML=
    `<g class="pil" id="pil-a">${pil(135,250,[-1])}</g><g class="pil" id="pil-b">${pil(245,130,[])}</g><g class="pil" id="pil-c">${pil(355,200,[1])}</g>`;
  $('#fusion').innerHTML=
    `<polyline points="135,250 245,250 245,130 355,130 355,200 465,200" fill="none" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
     <g id="spire"><line x1="300" x2="300" y1="130" y2="64" stroke="${T}" stroke-width="3.4"/><circle cx="300" cy="58" r="6" fill="${A}"/></g>`;
})();

/* gráfico de resultados: para publicar cifras reales, completa DATOS y pon real:true */
const DATOS={real:false,empresa:'',unidad:'',conexion:6,ventas:[41,44,39,43,40,44,42,50,47,55,52,59]};
(()=>{
  const d=DATOS,v=d.ventas,c=d.conexion,svg=$('#g-svg'),tip=$('#g-tip');
  const x=i=>24+i*(592/(v.length-1)),y=n=>262-n/(Math.max(...v)*1.12)*230;
  const linea=(a,b)=>v.slice(a,b+1).map((n,i)=>(i?'L':'M')+x(a+i)+' '+y(n)).join(' ');
  const txt=(tx,ty,t,an='middle',cl='g-t')=>`<text class="${cl}" x="${tx}" y="${ty}" text-anchor="${an}">${t}</text>`;
  let s='<defs><symbol id="g-iso" viewBox="-1.25 -0.75 276 252"><path fill-rule="evenodd" d="M8.71 0.24L156.14 92.39A6 6 0 0 1 157.74 93.75C166 104 174 122 174 142C174 170 162 198 146.08 220.74A0.8 0.8 0 0 1 145.9 220.93L114.06 247.02A3.43 3.43 0 0 1 108.8 243.13L119.44 222.41A1.24 1.24 0 0 0 117.52 221.01C103 233 93 246 78 247L38.8 251.15A6.13 6.13 0 0 1 35.06 240.17L119.38 181.35A1.6 1.6 0 0 0 119.24 178.72L37.52 133.04A3.6 3.6 0 0 1 39.87 126.41L117.54 140.31A0.42 0.42 0 0 0 117.75 139.51L40.02 109.13A9 9 0 0 1 36.34 106.4L10.19 79.27A5.21 5.21 0 0 1 15.95 71.09L117.49 110.21A0.41 0.41 0 0 0 117.85 109.47L23.95 49.7A9 9 0 0 1 20.62 45.81L-0.62 8.58A6.57 6.57 0 0 1 8.71 0.24ZM149.64 217.56C165.67 198 177.67 170 177.67 142C177.67 135 176.67 129 174.67 124L195.69 117.07A2 2 0 0 1 196.32 116.97L241 117C247 117 251 118 254 120.5C256.5 122.5 257.5 124.5 259 126C268 130 273.5 137 274.55 146.82A1.4 1.4 0 0 1 272.71 148.21L262.35 144.07A1.5 1.5 0 0 0 261.65 144.01L249.57 145.84A2.5 2.5 0 0 0 248.48 146.29L150.29 218.23A0.47 0.47 0 0 1 149.64 217.56Z"/></symbol></defs>';
  s+=[62,139,216].map(g=>`<line class="g-grid" x1="24" x2="616" y1="${g}" y2="${g}"/>`).join('');
  s+=`<line class="g-base" x1="24" x2="616" y1="262" y2="262"/><line class="g-hito" x1="${x(c-1)}" x2="${x(c-1)}" y1="24" y2="262"/>`;
  s+=txt(x(c-1)+8,36,'Se conecta Cóndor One','start','g-t g-fuerte')+txt((x(0)+x(c-1))/2,y(v[0])-26,'Antes')+txt(x(v.length-1),y(Math.max(...v))-18,'Después','end','g-t g-fuerte');
  s+=`<path class="g-antes" d="${linea(0,c-1)}"/><path class="g-desp" d="${linea(c-1,v.length-1)}"/>`;
  s+=v.map((n,i)=>txt(x(i),282,'M'+(i+1))).join('');
  const bx=x(c-1),by=y(v[c-1]);
  s+=`<g class="g-logo" transform="translate(${bx} ${by})"><circle class="g-halo" r="23"/><circle class="g-chapa" r="15"/><use href="#g-iso" x="-9.5" y="-8.6" width="19" height="17.3" fill="#fff"/></g>`;
  s+=`<circle class="g-punto" r="5" cx="-20" cy="-20"/>`;
  svg.innerHTML=s;
  const pt=$('.g-punto',svg);
  svg.addEventListener('pointermove',e=>{
    const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(v.length-1,Math.round(((e.clientX-r.left)/r.width*640-24)/(592/(v.length-1)))));
    pt.style.opacity=1;pt.setAttribute('cx',x(i));pt.setAttribute('cy',y(v[i]));
    tip.hidden=false;tip.style.left=x(i)/6.4+'%';tip.style.top=y(v[i])/3+'%';
    tip.textContent='Mes '+(i+1)+' · '+(d.real?v[i].toLocaleString('es-CL')+' '+d.unidad:'dato de ejemplo');
  });
  svg.addEventListener('pointerleave',()=>{tip.hidden=true;pt.style.opacity=0});
  if(d.real){
    const media=a=>a.reduce((p,n)=>p+n,0)/a.length,sube=Math.round((media(v.slice(c))/media(v.slice(0,c))-1)*100);
    $('#g-titulo').textContent=d.empresa+': '+(sube>=0?'+':'')+sube+' % en ventas';
    $('#g-sub').textContent='Promedio mensual después vs. antes de conectar · '+d.unidad;
    $('#g-marca').remove();$('#g-tabla').hidden=false;
    $('#g-tabla table').innerHTML='<tr><th>Mes</th><th>Ventas</th></tr>'+v.map((n,i)=>`<tr><td>${i+1}</td><td>${n.toLocaleString('es-CL')}</td></tr>`).join('');
  }else $('#g-sub').textContent='Así se verá el caso de un cliente';
})();

/* cintas del trabajo real */
const v9=['/condor/one/landing/f/b1fc3a7c52.jpg','/condor/one/landing/f/f1def97000.jpg','/condor/one/landing/f/5eac3e1a27.jpg','/condor/one/landing/f/4d1e7e5032.jpg','/condor/one/landing/f/ff1309a60a.jpg','/condor/one/landing/f/9b5b277ed6.jpg','/condor/one/landing/f/c29a0b2b31.jpg'];
const l45=['/condor/one/landing/f/87ef7b4aec.jpg','/condor/one/landing/f/640387156e.jpg','/condor/one/landing/f/72eaa51f05.jpg','/condor/one/landing/f/5d1cb5c7d2.jpg','/condor/one/landing/f/b8181c848e.jpg','/condor/one/landing/f/8383c273e2.jpg','/condor/one/landing/f/446cf1ffe2.jpg','/condor/one/landing/f/bdbb96a73d.jpg','/condor/one/landing/f/ce8b42a84a.jpg','/condor/one/landing/f/f75140089b.jpg'];
const llenar=(id,arr,cl)=>{const h=arr.map(s=>`<div class="${cl}"><img src="${s}" alt=""></div>`).join('');$(id).innerHTML=h+h};
llenar('#cinta-a',v9,'p9');llenar('#cinta-b',l45,'p45');

/* frase de la pregunta */
const fr=$('#frase');fr.innerHTML=fr.textContent.split(' ').map(w=>'<span'+(/herramientas|hablan/.test(w)?' class="hl"':'')+'>'+w+'</span>').join(' ');

if(!reducido&&typeof gsap!=='undefined'){
  gsap.registerPlugin(ScrollTrigger);
  /* edificio: tres pilares -> se unen -> edificio de Cóndor One (agregar ?portada=anterior a la dirección para ver la portada sin edificio) */
  if($('#edif-svg')&&matchMedia('(min-width: 961px)').matches&&!document.documentElement.classList.contains('portada-anterior')){
    const e=gsap.timeline({delay:.5,defaults:{ease:'power3.inOut'}});
    gsap.set('#pil-a',{x:-75});gsap.set('#pil-c',{x:75});
    gsap.set('#fusion',{opacity:0});gsap.set('#lbl-one',{opacity:0,y:10});
    e.fromTo('.pil',{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.9,ease:'power3.out',stagger:.15},0)
     .to('.lbl-m',{opacity:1,duration:.5,stagger:.1,ease:'power2.out'},.7)
     .to('#pil-a',{x:0,duration:1.1},1.5).to('#pil-c',{x:0,duration:1.1},1.5)
     .to('.lbl-m',{opacity:0,duration:.3,ease:'none'},2.3)
     .fromTo('#flash',{attr:{r:20},opacity:.4},{attr:{r:270},opacity:0,duration:1,ease:'power2.out'},2.6)
     .to('#fusion',{opacity:1,duration:.5,ease:'none'},2.7)
     .from('#spire',{scaleY:0,transformOrigin:'50% 100%',duration:.5,ease:'back.out(2)'},2.8)
     .to('#lbl-one',{opacity:1,y:0,duration:.6,ease:'power2.out'},3.0);
    const fr=new URLSearchParams(location.search).get('frame');
    if(fr!==null){e.pause();e.progress(parseFloat(fr))}
  }
  
  // hero
  gsap.from('.hero h1 .l > span',{yPercent:112,duration:1.2,ease:'expo.out',stagger:.14,delay:.1});
  gsap.from('.hero .lockup,.hero .bajada,.hero .acciones,.hero .vals,.desliza',{opacity:0,y:22,duration:1.1,ease:'expo.out',stagger:.12,delay:.5});
  // aparición
  $$('.ap').forEach(el=>gsap.to(el,{opacity:1,y:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  // pregunta
  gsap.to('#frase span',{color:'#151517',stagger:.14,ease:'none',scrollTrigger:{trigger:'.pregunta',start:'top 55%',end:'center 40%',scrub:true}});
  // problema
  ScrollTrigger.create({trigger:'#islas',start:'top 70%',once:true,onEnter:()=>{
    gsap.from('.corte',{scale:0,duration:.6,ease:'back.out(2.4)',stagger:.2,delay:.7});
  }});
  // ARM: las capturas rotan
  const ims=$$('#marco-arm img'),dots=$$('#dots-arm b');let k=0;
  if(ims.length)setInterval(()=>{ims[k].classList.remove('on');dots[k].classList.remove('on');k=(k+1)%ims.length;ims[k].classList.add('on');dots[k].classList.add('on');gsap.fromTo(ims[k],{opacity:0,scale:1.04},{opacity:1,scale:1,duration:.9,ease:'expo.out'})},4200);
  // versus
  $$('.lado').forEach(l=>gsap.from($$('li',l),{opacity:0,x:l.classList.contains('trad')?-40:40,duration:.8,stagger:.12,ease:'expo.out',scrollTrigger:{trigger:l,start:'top 75%'}}));
  // ciclo
  const pasos=$$('.paso');
  gsap.to('#linea-c',{scaleX:1,ease:'none',scrollTrigger:{trigger:'#pasos',start:'top 70%',end:'bottom 55%',scrub:.5,onUpdate:s=>pasos.forEach((p,i)=>p.classList.toggle('on',s.progress>=i/3-.02))}});
  // cierre
  gsap.fromTo('.ico-fondo',{rotate:-12,scale:.85},{rotate:0,scale:1,ease:'none',scrollTrigger:{trigger:'#cierre',start:'top bottom',end:'bottom bottom',scrub:true}});

  /* ---------- escenario: el celular cuenta las tres fases ---------- */
  const mm=gsap.matchMedia();
  mm.add('(min-width: 961px)',()=>{
    const p=[$('#p1'),$('#p2'),$('#p3')],barras=$$('.nav-esc i b'),nn=$('#nn');
    gsap.set([p[1],p[2]],{opacity:0,y:50});
    gsap.set('#tablet',{xPercent:30,opacity:0,scale:.9});
    gsap.set('#tel-main',{rotate:-3});
    // la cinemática arranca en "La solución": el título se queda fijo en pantalla y de él nace el escenario
    gsap.set('#une',{display:'none'});
    gsap.set('#sol-ov',{display:'flex'});
    gsap.set('.esc-izq,.esc-der,.nav-esc',{opacity:0,y:40});
    const lim=[0,.40,.73,1];
    const t=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'#esc-in',start:'top top',end:'+=420%',pin:true,scrub:.7,anticipatePin:1,
      onUpdate:s=>{const f=s.progress<lim[1]?0:s.progress<lim[2]?1:2;nn.textContent='0'+(f+1);barras.forEach((b,i)=>gsap.set(b,{scaleX:i<f?1:i===f?Math.max(0,Math.min(1,(s.progress-lim[f])/(lim[f+1]-lim[f]))):0}));reelsMain._pausar(f!==0)}}});
    // intro (0 a 1.5): el título de la solución se sostiene, sube y se apaga; el escenario aparece
    t.to({},{duration:.7},0)
     .to('#sol-ov',{opacity:0,y:-60,duration:.6},.7)
     .to('.esc-izq,.esc-der,.nav-esc',{opacity:1,y:0,duration:.7,ease:'power2.out'},1.0)
    // escenario (desde 2.5)
     .to(p[0],{opacity:0,y:-50,duration:.5},2.5)
     .to('#reels-main',{opacity:0,duration:.4},2.6).to('#feed',{opacity:1,duration:.4},2.6)
     .to('#tel-main',{rotate:3,duration:1},2.5)
     .fromTo(p[1],{opacity:0,y:50},{opacity:1,y:0,duration:.5},2.8)
     .to('#pista-feed',{yPercent:-62,duration:1.6,ease:'none'},2.9)
     .to(p[1],{opacity:0,y:-50,duration:.5},4.5)
     .to('#tel-main',{xPercent:-120,opacity:0,rotate:-10,duration:.9},4.5)
     .to('#tablet',{xPercent:0,opacity:1,scale:1,duration:.9},4.7)
     .fromTo(p[2],{opacity:0,y:50},{opacity:1,y:0,duration:.5},4.9)
     .to({},{duration:.8});
  });
  mm.add('(max-width: 960px)',()=>{$('#feed').style.opacity=1;$('#reels-main').style.display='none'});
  ScrollTrigger.sort();ScrollTrigger.refresh();
}else{
  document.body.classList.add('est');
  $$('.ap').forEach(e=>{e.style.opacity=1;e.style.transform='none'});$$('#frase span').forEach(s=>s.style.color='#151517');$('#feed').style.opacity=1;$('#reels-main').style.display='none';$('#tablet').style.opacity=1;
}
