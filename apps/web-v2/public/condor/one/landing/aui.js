
(function(){
 var root=document.getElementById('aui'); if(!root||!window.gsap) return;
 var cols=root.querySelectorAll('.col'),tc=document.getElementById('aui-tc'),box=document.getElementById('aui-cols'),ag=document.getElementById('aui-ag');
 var tT=document.getElementById('tc-t'),tN=document.getElementById('tc-n'),tL=document.getElementById('tc-l');
 var K=[1,2,3,4].map(function(i){return document.getElementById('k'+i)});
 var data=[['Casa Sur','Anuncio Meta',4200000],['Óptica Vega','Reel',950000],['Gym Cima','Anuncio Meta',2400000],['Colegio Alba','WhatsApp',3100000]];
 var n=[18,7,6,5600000],idx=0,tl,running=false;
 var fm=function(v){return '$'+Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
 function pos(i){var e=cols[i].querySelector('.slot');return {x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth}}
 function bump(el){gsap.fromTo(el,{scale:1.18,color:'#014CFD'},{scale:1,duration:.5,ease:'back.out(3)',clearProps:'color,transform'})}
 function cycle(){
  var d=data[idx%data.length];idx++;
  tT.textContent=d[1];tN.textContent=d[0];tL.innerHTML='Recién llegó';
  var p0=pos(0);
  gsap.set(tc,{x:p0.x,y:p0.y,width:p0.w,opacity:0,scale:.94});
  tl=gsap.timeline({onComplete:function(){gsap.delayedCall(1.6,function(){gsap.to(tc,{opacity:0,duration:.5,onComplete:function(){if(running)cycle()}})})}});
  tl.to(tc,{opacity:1,scale:1,duration:.5,ease:'expo.out'})
   .add(function(){n[0]++;K[0].textContent=n[0];bump(K[0])})
   .to({}, {duration:1.1})
   .to(tc,{x:pos(1).x,duration:.8,ease:'power3.inOut'})
   .add(function(){tL.innerHTML='<span class="pt"><i></i><i></i><i></i></span> Agente';n[1]++;K[1].textContent=n[1];bump(K[1])})
   .to({}, {duration:1.5})
   .add(function(){gsap.to(ag,{opacity:1,y:0,duration:.4});})
   .to(tc,{x:pos(2).x,duration:.8,ease:'power3.inOut'})
   .add(function(){tL.textContent='Jue 10:00';n[2]++;K[2].textContent=n[2];bump(K[2])})
   .to({}, {duration:1.4})
   .add(function(){gsap.to(ag,{opacity:0,y:'1cqw',duration:.4})})
   .to(tc,{x:pos(3).x,duration:.8,ease:'power3.inOut'})
   .add(function(){tL.textContent=fm(d[2]);var o={v:n[3]},t=n[3]+d[2];n[3]=t;gsap.to(o,{v:t,duration:.9,ease:'power2.out',onUpdate:function(){K[3].textContent=fm(o.v)}});bump(K[3])});
 }
 function start(){if(running)return;running=true;cycle()}
 function stop(){running=false;if(tl)tl.kill();gsap.killTweensOf(tc);gsap.set(tc,{opacity:0});gsap.set(ag,{opacity:0})}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){tT.textContent='Anuncio Meta';tL.textContent='$4.200.000';var q=pos(3);gsap.set(tc,{x:q.x,y:q.y,width:q.w,opacity:1});return}
 new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?start():stop()})},{threshold:.25}).observe(root);
})();
