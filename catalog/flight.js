(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function observe(element, render) {
    let visible = false;
    const sync = () => render(visible && !document.hidden && !reduced.matches);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(element);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
  }
  const top = document.createElement('button');
  top.className = 'flight-top';
  top.setAttribute('aria-label','Back to top');
  top.title = 'Back to top';
  top.hidden = true;
  top.innerHTML = `<svg aria-hidden="true" viewBox="0 0 40 62">
    <defs><linearGradient id="skin"><stop stop-color="#fcb6bc"/><stop offset=".4" stop-color="#fff8dd"/><stop offset="1" stop-color="#bd799b"/></linearGradient></defs>
    <g class="jet"><path fill="#ff9666" d="M15 46Q14 54 20 62Q26 54 25 46Z"/><path fill="#fff6a7" d="M17 46L20 56 23 46Z"/></g>
    <path fill="#ac3050" stroke="#ffacbb" d="M12 29L5 40 5 48 15 41H25L35 48 35 40 28 29Z"/>
    <path fill="#ffe08a" d="M16 42H24L26 47H14Z"/>
    <path fill="url(#skin)" d="M20 2Q6 18 14 42H26Q34 18 20 2Z"/>
    <path fill="#ce4165" d="M20 2Q16 7 14 13H26Q24 7 20 2M13 35H27L26 39H14Z"/>
    <circle cx="20" cy="23" r="5" fill="#271a35" stroke="#de985e" stroke-width="2"/><path d="M17 23q0-3 3-3" fill="none" stroke="white"/>
  </svg>`;
  document.body.append(top);
  let pending = false;
  function place() {
    pending = false;
    if (top.classList.contains('blast')) {
      if (scrollY < 2) finishLaunch();
      return;
    }
    if (scrollY < Math.min(480,innerHeight*.72)) { top.hidden=true; return; }
    // Clear the progress ring as well as the rocket, including over readable text.
    const avoid = 'img,video,canvas,iframe,object,embed,a,button,select,input,summary,p,h1,h2,h3,h4,li,td,th,figcaption,[role=button],#journey-story,.original-deck,.media-browser,.pdf-paper,figure,[data-presentation-viewer]';
    const mobile = innerWidth <= 550;
    const xs = mobile ? [11,35,59] : [17,45,73];
    const ys = mobile ? [13,37,61] : [19,47,75];
    top.hidden = xs.some(x => ys.some(y =>
      document.elementsFromPoint(document.documentElement.clientWidth-x,document.documentElement.clientHeight-y).some(e=>!top.contains(e) && e.closest(avoid))));
  }
  function schedule() { if (!pending) {pending=true;requestAnimationFrame(place);} }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('load',schedule);
  document.addEventListener('click',schedule);
  document.addEventListener('toggle',schedule,true);
  addEventListener('focusin',schedule);
  place();
  let launchTimeout;
  function finishLaunch() {
    clearTimeout(launchTimeout);
    top.classList.remove('blast');
    place();
  }
  top.onclick = () => {
    if (top.classList.contains('blast')) {
      if (scrollY < 2) finishLaunch();
      return;
    }
    document.getElementById('top')?.focus({preventScroll:true});
    if (!reduced.matches) top.classList.add('blast');
    scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
    launchTimeout=setTimeout(finishLaunch,reduced.matches?0:900);
  };

  const sky = document.querySelector('.launch-strip');
  if (sky) {
    sky.insertAdjacentHTML('beforeend',`<svg class="sky-detail" viewBox="0 0 240 86" aria-hidden="true">
      <path d="M110 47L139 24L160 40L204 20L223 35" stroke="#ffadd5" fill="none"/>
      <g fill="#ffe8b9"><circle cx="110" cy="47" r="1.5"/><circle cx="139" cy="24" r="2"/><circle cx="160" cy="40" r="1.6"/><circle cx="204" cy="20" r="2"/><circle cx="223" cy="35" r="1.4"/></g>
    </svg><i class="meteor" aria-hidden="true"></i>`);
    const star = sky.querySelector('.meteor');
    let timer,flight;
    observe(sky, active=>{
      clearTimeout(timer);
      flight?.cancel();
      if (!active) return;
      function shoot() {
        if (sky.clientWidth>900) {
          const x=sky.clientWidth*(.015+Math.random()*.04), y=4+14*Math.random();
          flight=star.animate([{transform:`translate(${x}px,${y}px) rotate(14deg)`,opacity:0},
            {opacity:.9,offset:.4},{transform:`translate(${x+117}px,${y+29}px) rotate(14deg)`,opacity:0}],900);
        }
        timer=setTimeout(shoot,26000+Math.random()*38000);
      }
      timer=setTimeout(shoot,9000+Math.random()*13000);
    });
  }
  const error=document.querySelector('.orbit-error');
  if (error) observe(error,on=>error.classList.toggle('in-view',on));

  const canvas=document.querySelector('.chaos canvas');
  if (!canvas) return;
  // Classical RK4, h = 0.01, with a short transient discarded.
  const f=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8*z/3];
  const add=(p,k,h)=>p.map((v,i)=>v+h*k[i]);
  let state=[1,1,1];
  const points=[];
  function integrate() {
    const a=f(state),b=f(add(state,a,.005)),c=f(add(state,b,.005)),d=f(add(state,c,.01));
    state=state.map((v,i)=>v+(a[i]+2*b[i]+2*c[i]+d[i])/600);
    return state;
  }
  for(let n=0;n<500;n++)integrate();
  for(let n=0;n<2201;n++)points.push(integrate());
  let cursor=0;
  function advance(){
    points[cursor]=integrate();
    cursor=(cursor+1)%points.length;
  }
  const ctx=canvas.getContext('2d');
  let yaw=.12, frame, active=false, paused=false, fraction=0, previous=0;
  const toggle=canvas.parentNode.querySelector('button');
  function draw(){
    const w=canvas.width,h=canvas.height,scale=Math.min(w/60,h/51);
    ctx.clearRect(0,0,w,h);
    const cos=Math.cos(yaw),sin=Math.sin(yaw);

    for(let i=0;i<2200;i+=10){
      ctx.beginPath();
      let depth;
      for(let j=0;j<=10;j++){
        const [x,y,z]=points[(cursor+i+j)%points.length];
        depth=y*cos-x*sin;
        ctx.lineTo(w/2+(x*cos+y*sin)*scale,h/2+(26-z+.09*depth)*scale);
      }
      ctx.lineWidth=(i>=2150?2.4:1.1)*h/180;
      ctx.globalAlpha=Math.min(1,(.17+.79*i/2200)*(.92+depth/100));
      ctx.strokeStyle=i>2080?'#ffe08a':depth>0?'#ffadd5':'#ff739e';
      ctx.stroke();
    }
  }
  function trace(t){
    if(previous) fraction+=Math.min(70,t-previous)*.16;
    previous=t;
    while(fraction>=1){advance();fraction--;}
    draw();
    frame=requestAnimationFrame(trace);
  }
  function sync(){
    cancelAnimationFrame(frame);previous=0;
    toggle.hidden=reduced.matches;
    toggle.textContent=paused?'▶':'Ⅱ';
    toggle.setAttribute('aria-label',paused?'Play Lorenz trajectory':'Pause Lorenz trajectory');
    if(active&&!paused) frame=requestAnimationFrame(trace);
  }
  toggle.onclick=()=>{paused=!paused;sync();};
  observe(canvas,on=>{active=on;sync()});
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;draw();
  }).observe(canvas);
  let start;
  canvas.onpointerdown=e=>{start=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(start){yaw=start[1]+(e.clientX-start[0])*.01;draw();}};
  canvas.onlostpointercapture=()=>start=null;
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.12:.12;draw();}
  };
})();