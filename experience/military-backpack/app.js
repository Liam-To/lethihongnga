(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!window.gsap||!window.ScrollTrigger){root.classList.add('no-motion');return;}
  gsap.registerPlugin(ScrollTrigger);

  var $=function(s){return document.querySelector(s)};
  var exp=$('#exp'),box=$('#bagbox'),bag3d=$('#bag3d'),tilt=$('#tilt');
  var portrait=function(){return window.innerHeight>window.innerWidth};

  /* faux thickness: stacked copies of the cutout behind the front layer */
  var slabs=$('#slabs'),N=10,GAP=4.2;
  for(var i=1;i<=N;i++){
    var im=new Image();im.src='img/bag.webp';im.alt='';im.setAttribute('aria-hidden','true');im.decoding='async';
    im.style.transform='translateZ('+(-i*GAP)+'px)';
    im.style.filter='brightness('+(0.62-i*0.025)+') saturate(.9)';
    slabs.appendChild(im);
  }

  /* floating shards for depth */
  var shardWrap=$('#shards'),cols=['#D8AB26','#14161a','#F6F1E3','#B88F14','#8a8466'];
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
  var shards=[];
  for(var k=0;k<18;k++){
    var d=document.createElement('i');d.className='shard';
    var s=10+rnd()*34;
    d.style.setProperty('--s',s+'px');d.style.setProperty('--c',cols[k%cols.length]);
    d.style.left=(rnd()*96)+'%';d.style.top=(rnd()*100)+'%';
    d.style.transform='rotate('+(rnd()*360)+'deg)';
    d.dataset.speed=(0.4+rnd()*1.8).toFixed(2);d.dataset.rot=(rnd()*260-130).toFixed(0);
    shardWrap.appendChild(d);shards.push(d);
  }

  /* initial states */
  gsap.set('.word',{xPercent:-50,yPercent:-50});
  gsap.set(['.ring'],{opacity:0});
  document.querySelectorAll('.ring').forEach(function(r){r.classList.add('on')});
  gsap.set(bag3d,{transformOrigin:'50% 55%'});

  /* focus helper: move/scale the bag so a point on it (fx,fy in 0..1) lands at a viewport point */
  function focus(fx,fy,s,px,py){
    var W=box.offsetWidth,H=box.offsetHeight,L=box.offsetLeft,T=box.offsetTop;
    return {x:px-L-s*fx*W,y:py-T-s*fy*H,scale:s};
  }
  function vw(){return exp.clientWidth}function vh(){return exp.clientHeight}
  function pose(name){
    var p=portrait(),w=vw(),h=vh();
    switch(name){
      case 'molle': return p?focus(.50,.50,1.55,w*.5,h*.34):focus(.50,.50,1.75,w*.66,h*.5);
      case 'lock':  return p?focus(.64,.12,2.1,w*.5,h*.3):focus(.64,.12,2.5,w*.64,h*.54);
      case 'pocket':return p?focus(.90,.60,2.0,w*.5,h*.34):focus(.90,.60,2.35,w*.62,h*.5);
      case 'seat': {
        var r=$('#seat').getBoundingClientRect();
        var sH=r.height*190/420, s=sH/box.offsetHeight;
        var cx=r.left+r.width*.5, bottom=r.top+r.height*405/420;
        return focus(.5,1,s,cx,bottom);
      }
      case 'end': return p?focus(.5,.5,.5,w*.5,h*.8):focus(.5,.5,.92,w*.3,h*.5);
      default: return {x:0,y:0,scale:1};
    }
  }

  /* intro: bag drops in (time based, independent from scroll) */
  gsap.from('#drop',{y:function(){return -vh()*1.1},rotation:-22,duration:1.6,ease:'power3.out',delay:.15});
  gsap.from('#floor',{scaleX:.2,opacity:0,duration:1.2,ease:'power2.out',delay:.9});
  gsap.from('#w1',{opacity:0,y:60,duration:1.2,ease:'power3.out'});

  /* mouse tilt (fine pointers only) */
  if(window.matchMedia&&window.matchMedia('(pointer:fine)').matches){
    var qy=gsap.quickTo(tilt,'rotationY',{duration:.8,ease:'power3'}),qx=gsap.quickTo(tilt,'rotationX',{duration:.8,ease:'power3'});
    window.addEventListener('pointermove',function(e){
      qy((e.clientX/window.innerWidth-.5)*14);qx(-(e.clientY/window.innerHeight-.5)*10);
    });
  }

  /* master timeline: 100 units, scrubbed by scroll */
  var tl=gsap.timeline({
    defaults:{ease:'none'},
    scrollTrigger:{trigger:exp,start:'top top',end:'+=1150%',pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true,onUpdate:hud}
  });
  var IO='power2.inOut';

  /* hero */
  tl.to(bag3d,{rotationY:-16,rotationX:3,duration:10,ease:'power1.inOut'},0)
    .to('#w1',{scale:1.12,duration:10},0)
    .to('#hint',{opacity:0,duration:2},0)
    .to('#kicker',{opacity:0,duration:3},0)
    .to('#floor',{opacity:.0,duration:5},8);

  /* 01 MOLLE */
  tl.to('#bg',{backgroundColor:'#14161a',duration:6,ease:IO},10)
    .to('#w1',{yPercent:-190,opacity:0,duration:6,ease:IO},10)
    .fromTo('#w2',{opacity:0,yPercent:-10,y:'40vh'},{opacity:1,y:0,duration:6,ease:IO},11)
    .to(box,{x:function(){return pose('molle').x},y:function(){return pose('molle').y},scale:function(){return pose('molle').scale},duration:6,ease:IO},10)
    .to(bag3d,{rotationY:5,rotationX:0,rotationZ:-2,duration:6,ease:IO},10)
    .to('.r-molle',{opacity:1,duration:1},15)
    .fromTo('#card1',{opacity:0,y:30},{opacity:1,y:0,duration:2},15)
    .to('#card1',{opacity:0,y:-30,duration:1.5},25)
    .to('.r-molle',{opacity:0,duration:1},25.5);

  /* 02 lock */
  tl.to('#bg',{backgroundColor:'#D8AB26',duration:6,ease:IO},26)
    .to('#w2',{yPercent:-190,opacity:0,duration:6,ease:IO},26)
    .fromTo('#w3',{opacity:0,y:'40vh'},{opacity:1,y:0,duration:6,ease:IO},27)
    .to(box,{x:function(){return pose('lock').x},y:function(){return pose('lock').y},scale:function(){return pose('lock').scale},duration:6,ease:IO},26)
    .to(bag3d,{rotationY:-6,rotationX:4,rotationZ:2,duration:6,ease:IO},26)
    .to('.r-lock',{opacity:1,duration:1},31)
    .fromTo('#card2',{opacity:0,y:30},{opacity:1,y:0,duration:2},31)
    .to('#card2',{opacity:0,y:-30,duration:1.5},40.5)
    .to('.r-lock',{opacity:0,duration:1},41);

  /* 03 pocket */
  tl.to('#bg',{backgroundColor:'#CFC6B0',duration:6,ease:IO},42)
    .to('#w3',{yPercent:-190,opacity:0,duration:6,ease:IO},42)
    .fromTo('#w4',{opacity:0,y:'40vh'},{opacity:1,y:0,duration:6,ease:IO},43)
    .to(box,{x:function(){return pose('pocket').x},y:function(){return pose('pocket').y},scale:function(){return pose('pocket').scale},duration:6,ease:IO},42)
    .to(bag3d,{rotationY:-14,rotationX:0,rotationZ:0,duration:6,ease:IO},42)
    .to('.r-pocket',{opacity:1,duration:1},47)
    .fromTo('#card3',{opacity:0,y:30},{opacity:1,y:0,duration:2},47)
    .to('#card3',{opacity:0,y:-30,duration:1.5},56.5)
    .to('.r-pocket',{opacity:0,duration:1},57);

  /* 04 under the seat */
  tl.to('#bg',{backgroundColor:'#1a2230',duration:6,ease:IO},58)
    .to('#w4',{yPercent:-190,opacity:0,duration:6,ease:IO},58)
    .fromTo('#w5',{opacity:0,y:'30vh'},{opacity:1,y:0,duration:6,ease:IO},59)
    .fromTo('#seat',{opacity:0,y:80},{opacity:1,y:0,duration:5,ease:IO},60)
    .set('#seat',{zIndex:5},60)
    .to(box,{x:function(){return pose('seat').x},y:function(){return pose('seat').y},scale:function(){return pose('seat').scale},duration:7,ease:IO},58)
    .to(bag3d,{rotationY:0,rotationX:0,rotationZ:0,duration:6,ease:IO},58)
    .fromTo('#card4',{opacity:0,y:30},{opacity:1,y:0,duration:2},63)
    .to('#card4',{opacity:0,y:-30,duration:1.5},72.5);

  /* 05 lifestyle photo opens like an iris */
  tl.fromTo('#photo',{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(150% at 50% 50%)',duration:8,ease:'power2.in'},73)
    .fromTo('#photo img',{scale:1.18},{scale:1.04,duration:16},73)
    .to(box,{x:function(){return pose('end').x},y:function(){return pose('end').y},scale:function(){return pose('end').scale},duration:8,ease:IO},73)
    .to('#bg',{backgroundColor:'#EDE6D6',duration:4},78)
    .to(['#w5','#seat'],{opacity:0,duration:3},73)
    .fromTo('#photoLine',{opacity:0,y:30},{opacity:1,y:0,duration:3},80)
    .to('#photoLine',{opacity:0,y:-20,duration:2},88);

  /* 06 finale: hang tag */
  tl.to('#photo',{opacity:0,duration:4},90)
    .fromTo('#finale',{opacity:0,y:-60},{opacity:1,y:0,duration:5,ease:'power2.out'},91)
    .to(bag3d,{rotationY:-10,rotationX:2,duration:8,ease:IO},90)
    .to('#floor',{opacity:.9,duration:4},93)
    .to('#hint',{opacity:0,duration:.1},99);
  tl.to({},{duration:.01},99.99);

  /* orientation / layout refresh */
  ScrollTrigger.addEventListener('refreshInit',function(){
    gsap.set('#finale',{x:portrait()?0:function(){return vw()*.2}});
  });
  gsap.set('#finale',{x:portrait()?0:function(){return vw()*.2}});

  /* shards: parallax drift across the whole story */
  shards.forEach(function(el){
    var sp=parseFloat(el.dataset.speed),rot=parseFloat(el.dataset.rot);
    tl.to(el,{y:function(){return -sp*vh()*1.4},rotation:'+='+rot,duration:100},0);
  });

  /* HUD */
  var chapters=[[0,'01','Military'],[13,'02','MOLLE'],[29,'03','Lock'],[45,'04','Pocket'],[60,'05','28L'],[76,'06','On the move'],[91,'07','Ready']];
  var num=$('#chapNum'),name=$('#chapName'),fill=$('#barFill'),cur=-1;
  function hud(self){
    var t=self.progress*100;
    fill.style.width=(self.progress*100).toFixed(1)+'%';
    var idx=0;for(var i=0;i<chapters.length;i++){if(t>=chapters[i][0])idx=i;}
    if(idx!==cur){cur=idx;num.textContent=chapters[idx][1];name.textContent=chapters[idx][2];}
  }
  hud({progress:0});

  window.addEventListener('load',function(){ScrollTrigger.refresh()});
  /* debugging hook for tests */
  window.__tl=tl;
})();
