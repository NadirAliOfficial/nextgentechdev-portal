// Small, locally drawn engineering illustrations. Only the active card animates.
(() => {
  if(!window.IntersectionObserver)return;
  const cards=document.querySelectorAll('.studio-service,.studio-tool-grid>a');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const tau=Math.PI*2;
  const diagrams=new Map();
  const visible=new Set();
  function draw(canvas,index,a){
    const ctx=canvas.getContext('2d');
    const night=document.documentElement.dataset.mode==='dark';
    const ink=night?'#e5edf6':'#262624',orange=night?'#ff8051':'#fc520c',paper=night?'#202735':'#fffef9';
    const cos=Math.cos,sin=Math.sin;
    const angle=.69+a*.53;
    const unit=(i,n)=>i*tau/n;
    const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
    function project(x,y,z){
      const u=cos(angle)*x-sin(angle)*z,v=sin(angle)*x+cos(angle)*z;
      return [u,y*.916+v*.40];
    }
    function path(points,color=ink,weight=1,fill='',opacity=1){
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.globalAlpha=opacity;
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();ctx.globalAlpha=1;
    }
    function node(x,y,r=3,color=orange){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    function wave(fn,n=60,color=ink,weight=1,opacity=1){
      path(Array.from({length:n+1},(_,i)=>fn(i/n)),color,weight,'',opacity);
    }
    function block(x,y,z,w,h,d,accent=false){
      const p=(i,j,k)=>project(x+w*i,y+h*j,z+d*k);
      const face=(pts,fill)=>path([...pts,pts[0]],ink,.95,fill);
      face([p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1)],accent?orange:paper);
      face([p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0)],accent?'#ff956b':night?'#535b67':'#d5d4ce');
      face([p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1)],accent?'#ffb28c':paper);
    }
    ctx.setTransform(2,0,0,2,208,112);ctx.clearRect(-104,-56,208,112);
    ctx.lineJoin='round';ctx.lineCap='round';
    switch(index){
      case 0: // knotted network
        repeat(27,i=>{
          const v=unit(i,27);
          wave(f=>{
            const u=f*tau,r=32+11*cos(v+3*u);
            return project(r*cos(u),23*sin(2*u+a)+11*sin(v+3*u),r*sin(u));
          },96,i%7===0?orange:ink,i%7===0?1.6:.85,.85);
        });
        break;
      case 1: // market candles
        [-10,7,-5,10,-9,-18,-11,-25,-33].forEach((y,i)=>{
          const x=i*18-72,top=y+4*sin(a*4+i)*a;
          const h=[19,11,19,23,27,17,19,23,16][i],color=i%3===1?ink:orange;
          path([[x,top-10],[x,top+h+10]],color,1.5);
          path([[x-4,top],[x+4,top],[x+4,top+h],[x-4,top+h],[x-4,top]],color,1,color);
        });
        break;
      case 2: // browser windows
        for(const z of [-26,0,26]){
          const pt=(x,y)=>project(x,y,z*(1+a*.5));
          const col=z===26?orange:ink;
          path([pt(-48,-32),pt(48,-32),pt(48,27),pt(-48,27),pt(-48,-32)],col,1.35,paper);
          path([pt(-48,-21),pt(48,-21)],col);
          repeat(3,i=>node(...pt(-40+i*7,-26),1.3,col));
          if(z>0){
            path([pt(-38,-13),pt(-12,-13),pt(-12,16),pt(-38,16),pt(-38,-13)],orange,1,orange);
            repeat(4,i=>path([pt(-4,i*7-9),pt(38-i*5,i*7-9)],ink,1.1));
          }
        }
        break;
      case 3:
        repeat(3,i=>{
          const z=27-i*27-a*i*4;
          block(-40,z,-35,80,8,70,i===1);
        });
        break;
      case 4:
        repeat(27,i=>{
          const x=i*6-78,k=Math.exp(-x*x/2800),h=3+40*k*(.2+.8*Math.abs(cos(i*.53+a*4)));
          const c=i>9&&i<17?orange:ink;
          path([[x,-h],[x,h]],c,3.45);
        });
        break;
      case 5:
        for(const y of [3,-28])for(const z of [-30,3])for(const x of [-30,3]){
          const hi=y<0&&z>0&&x>0;
          block(x,y-(hi?a*15:0),z,27,27,27,hi);
        }
        break;
      case 6:
        repeat(4,i=>{
          const r=14+i*11+a*6;
          for(const direction of [1,-1])wave(f=>{
            const p=(f-.5)*1.62;return [direction*r*cos(p),r*sin(p)];
          },28,i===1?orange:ink,2.5);
        });
        node(0,0,6);break;
      case 7:
        repeat(16,i=>{
          const v=i*4-29;
          wave(f=>[cos(f*tau)*44,v+sin(f*tau)*14+5*sin(f*tau*3+i*.23+a*4)],74,i===7||i===8?orange:ink,1.2);
        });
        break;
      case 8:
        repeat(5,i=>wave(f=>[cos(f*tau)*i*11,sin(f*tau)*i*11]));
        for(let i=0;i<10;i++){
          const p=unit(i,10);
          path([[0,0],[cos(p)*44,sin(p)*44]],ink,.6,'',.5);
        }
        path([[0,0],[44*cos(a*3-.9),44*sin(a*3-.9)]],orange,2);
        node(24,-12,4);node(-19,24,3);node(-18,-7,2);break;
      case 9:
        repeat(5,i=>path([[-70,i*18-36],[70,i*18-36]],ink,.5,'',.36));
        path([[-70,0],[-45,0],[-38,-9],[-27,9],[-12,0],[-3,0],[7,-37-5*a],[16,34],[28,-9],[42,0],[70,0]],orange,2.8);
        node(70,0,3);break;
      case 10:
        repeat(6,i=>{
          const r=8+i*6;
          wave(f=>project(r*cos(f*tau),r*sin(f*tau),i*6-18),60,i===3?orange:ink,1.5);
        });
        path([[-65,36],[60,-34]],orange,1.7);node(60,-34,4);
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){visible.add(entry.target);diagrams.get(entry.target)()}
      else visible.delete(entry.target);
    }
  },{rootMargin:'100px'});
  cards.forEach((card,i)=>{
    const canvas=document.createElement('canvas');
    canvas.width=416;canvas.height=224;canvas.setAttribute('aria-hidden','true');canvas.className='model';
    if(!canvas.getContext('2d'))return;
    card.insertBefore(canvas,card.querySelector('h3'));
    let a=0,frame;
    const paint=()=>draw(canvas,i,a);
    diagrams.set(card,paint);
    observer.observe(card);
    function glide(target){
      cancelAnimationFrame(frame);
      if(reduced.matches || !visible.has(card))return;
      function move(){
        a+=(target-a)*.12;
        if(Math.abs(target-a)<.005)a=target;
        paint();
        if(a!==target && visible.has(card))frame=requestAnimationFrame(move);
      }
      move();
    }
    card.addEventListener('pointerenter',()=>glide(1));
    card.addEventListener('pointerleave',()=>glide(0));
    card.addEventListener('focus',()=>glide(1));
    card.addEventListener('blur',()=>glide(0));
  });
  new MutationObserver(()=>visible.forEach(card=>diagrams.get(card)())).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
})();
