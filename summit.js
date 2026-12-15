(() => {
  const root=document.documentElement;
  const hero=document.querySelector('.summit');
  const view=hero.querySelector('.vista');
  const bar=hero.querySelector('.view-controls');
  const mode=document.querySelector('.mode');
  const sky=hero.querySelector('.atmosphere').getContext('2d');
  const mist=hero.querySelector('.weather').getContext('2d');
  const pause=hero.querySelector('.motion');
  let scene='day';
  function update(){
    scene=root.dataset.mode==='dark'?'night':root.dataset.sky==='sunset'?'sunset':'day';
    for (const btn of bar.querySelectorAll('[data-sky]'))btn.setAttribute('aria-pressed',String(btn.dataset.sky===scene));
  }
  for(const btn of bar.querySelectorAll('[data-sky]'))btn.onclick=()=>{
    const target=btn.dataset.sky;
    root.dataset.sky=target==='sunset'?'sunset':'day';
    try {localStorage.setItem('ng-sky',root.dataset.sky)} catch {}
    if((target==='night')!==(root.dataset.mode==='dark'))mode.click();
    update();
  };
  mode.addEventListener("click",update);
  bar.hidden=false;
  update();
  if(!sky || !mist || !window.ResizeObserver || !window.IntersectionObserver){
    pause.hidden=true;
    return;
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const tau=Math.PI*2;
  let w=0,h=0,compact=false,visible=false,playing=!reduced.matches,frame=0,last=0,t=0;
  let mx=0,my=0,x=0,y=0;
  let seed=407;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const stars=Array.from({length:158},()=>[random(),random()*.75,.4+random()*.9,random()*tau]);
  const birds=[[0,0,1],[.026,-.039,.8],[.063,-.061,.53],[.046,.014,.7],[.089,.018,.55],[.118,-.012,.42],[.018,.05,.57]];
  // Cache layered value noise once. The cloud particles move in depth at different speeds.
  const lattice=Float32Array.from({length:65536},random);
  function noise(a,b){
    const i=Math.floor(a),j=Math.floor(b);
    const fx=a-i,fy=b-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
    const sample=(xx,yy)=>lattice[(xx&255)+256*(yy&255)];
    return (sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-v)+(sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*v;
  }
  function cloudTexture(){
    const sheet=document.createElement('canvas');
    sheet.width=384;sheet.height=96;
    const pen=sheet.getContext('2d'),pixels=pen.createImageData(384,96);
    for(let j=0;j<96;j++)for(let i=0;i<384;i++){
      const row=j/48-1,col=i/192-1;
      const edge=Math.max(0,1-row*row-col*col);
      let intensity=0;
      for(let f=1;f<=32;f*=2) intensity+=noise(i*f/52,j*f/22)/Math.pow(f,.75);
      const p=(j*384+i)*4;
      pixels.data[p]=pixels.data[p+1]=pixels.data[p+2]=255;
      pixels.data[p+3]=Math.pow(Math.max(0,intensity-.81),1.6)*edge*240;
    }
    pen.putImageData(pixels,0,0);
    return sheet;
  }
  let clouds;
  function haze(pen,dx,dy,width,height,opacity){
    if(!clouds)return;
    pen.globalAlpha=opacity;
    pen.drawImage(clouds,w*(dx-width/2),h*(dy-height/2),w*width,h*height);
  }
  function dot(ctx,cx,cy,r,alpha){
    ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.fill();
  }
  function nightSky(){
    sky.fillStyle='#f8faff';
    for(const [u,v,s,o] of stars){
      const fade=compact?Math.min(1,v*5):Math.min(1,Math.max(0,(u-.29)*3));
      dot(sky,u*w+x*s*6,v*h+y*s*6,s*(compact?.65:1),fade*(.62+.34*Math.sin(t*(s+1)+o)));
    }
    const progress=(t+5)%14;
    if(progress<1.25){
      const a=w*(.86-progress*.23), b=h*(.025+progress*.165);
      const trail=sky.createLinearGradient(a,b,a+w*.09,b-h*.065);
      trail.addColorStop(0,'white');trail.addColorStop(1,'#fff0');
      sky.strokeStyle=trail;sky.globalAlpha=.85*Math.sin(progress*Math.PI/1.25);
      sky.lineWidth=1.3;sky.beginPath();sky.moveTo(a,b);sky.lineTo(a+w*.09,b-h*.065);sky.stroke();
    }
  }
  function flight(){
    // Distance scales the wingspan, wingbeat and angular speed of each bird.
    const offset=compact?.21:.495;
    const center=offset+.095*Math.sin(t*.076)+x*.018;
    const altitude=(compact?.43:.35)-.047*Math.sin(t*.132)+.018*y;
    sky.fillStyle=scene==='sunset'?'#471e22':'#29231e';
    for(const [u,v,z] of birds){
      const size=Math.max(6,Math.min(12,w*.014))*z;
      const beat=Math.sin(t*(4.1+1.8*z)+u*55);
      const wing=.24+.45*beat;
      sky.save();
      sky.translate((center+u+.013*Math.sin(t*.73+u*10))*w,(altitude+v+.012*Math.sin(t*.53+z*21))*h);
      sky.rotate(Math.sin(z*21+t*.58)*.39);
      sky.scale(size,size);sky.globalAlpha=.54+.43*z;
      sky.beginPath();sky.moveTo(-1,-wing);
      sky.quadraticCurveTo(-.32,-wing*.85-.23,0,-.045);
      sky.quadraticCurveTo(.44,-wing*.92-.21,1,-wing);
      sky.quadraticCurveTo(.43,-wing*.64-.04,0,.19);
      sky.quadraticCurveTo(-.42,-wing*.65-.05,-1,-wing);
      sky.fill();sky.restore();
    }
  }
  function render(){
    if(!w||!h)return;
    sky.clearRect(0,0,w,h);mist.clearRect(0,0,w,h);
    const night=scene==='night', dusk=scene==='sunset';
    if(night) nightSky();
    const wind=Math.sin(t*.077);
    haze(sky,.67+.115*wind+x*.016,.49,.84,.092,night?.17:.44);
    haze(sky,.55+.14*Math.sin(.063*t+2),.553,.57,.07,dusk?.64:.32);
    haze(sky,.94-.09*Math.cos(.135*t),.24,.53,.08,night?.09:.4);
    if(!night)flight();
    haze(mist,.6+wind*.18+x*.028,.824+y*.019,.65,.13,night?.18:.46);
    haze(mist,.85-.12*Math.cos(t*.14)+x*.044,.775,.6,.075,night?.12:.28);
    haze(mist,.37+.067*Math.sin(t*.21),.948,.57,.19,night?.2:.5);
    // Project glints along a moving 3D snow plume, limited to the mountain.
    mist.fillStyle=night?'#ccedff':'#fff5ce';
    for(let i=0;i<(compact?24:54);i++){
      const [a,b,z,o]=stars[i];
      const phase=(t*(.033+.02*z)+o)%1;
      const depth=1.85-z*.56-Math.sin(phase*tau)*.12;
      const px=.76+((a-.5)*.45-phase*.18+x*.05)/depth;
      const py=.86+((b-.36)*.43-phase*.26+y*.03)/depth;
      dot(mist,px*w,py*h,(compact?.9:1.35)/depth,Math.sin(phase*Math.PI)*.68);
    }
  }
  function tick(now){
    if(!playing||document.hidden||!visible){frame=0;return}
    frame=requestAnimationFrame(tick);
    if(now-last<(compact?40:33))return;
    t+=Math.min(80,now-last)/1000;
    last=now;
    x+=(mx-x)*.075;y+=(my-y)*.075;
    render();
  }
  function refresh(){
    cancelAnimationFrame(frame);frame=0;
    render();
    if(playing && visible && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function setPlay(value){
    playing=value;
    pause.setAttribute('aria-label',playing?'Pause animation':'Play animation');
    pause.querySelector('path').setAttribute('d',playing?'M6 4v12M14 4v12':'M6 4l9 6-9 6Z');
    hero.classList.toggle('still',!playing);
    refresh();
  }
  new ResizeObserver(([entry])=>{
    w=entry.contentRect.width;h=entry.contentRect.height;compact=innerWidth<=740;
    const ratio=Math.min(devicePixelRatio,compact?1.6:1.25);
    for(const c of [sky,mist]){
      c.canvas.width=w*ratio;c.canvas.height=h*ratio;
      c.setTransform(ratio,0,0,ratio,0,0);
    }
    refresh();
  }).observe(view);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(view);
  new MutationObserver(()=>{update();render()}).observe(root,{attributes:true,attributeFilter:['data-mode','data-sky']});
  hero.addEventListener('pointermove',e=>{
    if(!playing||e.pointerType==='touch')return;
    const rect=view.getBoundingClientRect();
    mx=Math.max(-.5,(e.clientX-rect.left)/rect.width-.5);
    my=(e.clientY-rect.top)/rect.height-.5;
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{mx=my=0});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',()=>setPlay(!reduced.matches));
  pause.onclick=()=>setPlay(!playing);
  setPlay(playing);
  const prepare=()=>{clouds=cloudTexture();render()};
  if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1600});
  else setTimeout(prepare,400);
})();
