
(function(){
  var root=document.getElementById('demo-arm');if(!root)return;
  var tabs=[].slice.call(root.querySelectorAll('.dm-tab')),imgs=[].slice.call(root.querySelectorAll('.dm-img img')),desc=document.getElementById('dm-desc');
  var k=0,timer=null,visible=false,manual=false;
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches||new URLSearchParams(location.search).get('movimiento')==='reducido';
  function arranca(){clearTimeout(timer);root.classList.remove('run');void root.offsetWidth;
    if(!quieto&&visible&&!manual){root.classList.add('run');timer=setTimeout(function(){show((k+1)%tabs.length)},7000)}}
  function show(i){k=i;tabs.forEach(function(t,j){var on=j===i;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;imgs[j].classList.toggle('on',on)});
    desc.textContent=tabs[i].getAttribute('data-d');arranca()}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){manual=true;show(i)});
    t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();manual=true;show((k+1)%tabs.length);tabs[k].focus()}
      if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();manual=true;show((k+tabs.length-1)%tabs.length);tabs[k].focus()}})});
  new IntersectionObserver(function(e){visible=e[0].isIntersecting;arranca()},{threshold:.35}).observe(root);
  show(0);
})();
