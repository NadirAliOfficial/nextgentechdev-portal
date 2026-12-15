// A perspective projection of two inclined particle rings around the summit.
// The back of each orbit disappears behind the mountain silhouette.
(() => {
  const host = document.querySelector('.summit');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const control = host.querySelector('.motion');
  if (!ctx || !window.ResizeObserver) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, visible = true, raf = 0, width, height, last = 0, phase = 0;
  let targetX=0, targetY=0, yaw=0, pitch=0;
  const ridge = [[0,.82],[.27,.65],[.37,.64],[.48,.55],[.52,.55],[.56,.46],[.61,.425],[.643,.37],[.662,.388],[.692,.32],[.722,.39],[.764,.41],[.781,.455],[.82,.445],[.842,.49],[.9,.42],[1,.49]];
  function surface(x) {
    for(let i=1;i<ridge.length;i++){
      const [r,b]=ridge[i], [l,a]=ridge[i-1];
      if(x<=r) return a+(x-l)*(b-a)/(r-l);
    }
    return 1;
  }
  function draw(now) {
    raf=0;
    if (!playing || !visible || document.hidden) return;
    raf=requestAnimationFrame(draw);
    if(now-last<32 || !width) return;
    phase+=Math.min(60,now-last)*.00016;
    last=now;
    yaw+=(targetX-yaw)*.085;
    pitch+=(targetY-pitch)*.085;
    ctx.clearRect(0,0,width,height);
    const dark=document.documentElement.dataset.mode==='dark';
    for(let j=0;j<2;j++){
      const angle=-.42 + .48*j + yaw*.26;
      const ca=Math.cos(angle), sa=Math.sin(angle);
      const incl=.32 + pitch*.26 + j*.08;
      const n = width < 600 ? 134 : 210;
      for(let k=0;k<n;k++){
        const theta=Math.PI*2*k/n + phase*(j?-.63:1);
        const radius=.248+j*.042;
        const dx=Math.cos(theta)*radius, dz=Math.sin(theta)*radius;
        const dy=dz*Math.sin(incl);
        const depth=dz*Math.cos(incl);
        const scale=1/(1-depth*.77);
        const x=.662+(dx*ca-dy*sa)*scale;
        const y=.414+(dx*sa+dy*ca)*scale*1.5;
        if(depth<0 && y>surface(x)) continue;
        const node=k%Math.ceil(n/3)===0;
        const overRock=y>surface(x);
        const hot=overRock||dark;
        ctx.fillStyle=node ? (hot?'#ff7238':'#d03c00') : (hot?'#ffbd94':'#5d341e');
        ctx.globalAlpha=node?.95:.26+depth*.52;
        const size=(node?3.4:.86)*scale*Math.min(1.15,Math.max(.7,width/970));
        ctx.beginPath();ctx.arc(x*width,y*height,size,0,Math.PI*2);ctx.fill();
        if(node){
          ctx.strokeStyle=ctx.fillStyle;ctx.globalAlpha=.48;
          ctx.beginPath();ctx.arc(x*width,y*height,size*2.3,0,Math.PI*2);ctx.stroke();
        }
      }
    }
  }
  function resume(){
    if(raf) cancelAnimationFrame(raf);
    raf=0;
    if(playing && visible && !document.hidden) raf=requestAnimationFrame(draw);
  }
  function setMotion(active){
    playing=active;
    control.setAttribute('aria-label',playing?'Pause animation':'Play animation');
    control.querySelector('path').setAttribute('d', playing?'M6 4v12M14 4v12':'M6 4l9 6-9 6Z');
    if(!active) ctx.clearRect(0,0,width||0,height||0);
    resume();
  }
  new ResizeObserver(([entry])=>{
    width=entry.contentRect.width;
    height=entry.contentRect.height;
    const ratio=Math.min(devicePixelRatio,1.75);
    canvas.width=width*ratio;
    canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }).observe(canvas);
  host.addEventListener('pointermove', e=>{
    if(!playing||e.pointerType==='touch')return;
    const box=host.getBoundingClientRect();
    targetX=(e.clientX-box.left)/box.width-.5;
    targetY=(e.clientY-box.top)/box.height-.5;
  },{passive:true});
  host.addEventListener('pointerleave',()=>{targetX=targetY=0});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(host);
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',()=>setMotion(!motion.matches));
  control.addEventListener('click',()=>setMotion(!playing));
  control.hidden=false;
  setMotion(playing);
})();
