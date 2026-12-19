(() => {
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const footer=document.querySelector('footer');
  const band=document.createElement('div');
  band.className='night-edge';
  band.innerHTML=`<svg viewBox="0 0 600 58" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs><linearGradient id="rim" x2="0" y2="1"><stop stop-color="#a04369" stop-opacity=".6"/><stop offset="1" stop-color="#2b0a28" stop-opacity="0"/></linearGradient></defs>
    <path d="M0 59Q290 13 600 59" fill="url(#rim)" stroke="#ffadd5" stroke-width=".6"/>
    <path d="M0 27Q280 81 580 5" fill="none" stroke="#ffe08a" stroke-width=".6" opacity=".54" stroke-dasharray="2 4"/>
    <g fill="#ffedbe"><circle cx="110" cy="17" r="1"/><circle cx="251" cy="14" r=".85"/><circle cx="379" cy="24" r="1.3"/><circle cx="421" cy="10" r=".9"/><circle cx="544" cy="32" r="1"/></g>
    <g class="far-probe" transform="translate(472 29) rotate(-12)" stroke="#ffe08a"><path d="M-11-3h8v6h-8zM3-3h8v6H3z" fill="#703355"/><rect x="-2" y="-5" width="4" height="10" fill="#ffe08a"/></g>
    </svg>
    <button type="button" aria-label="Send a signal" aria-expanded="false"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffe08a" d="M16 2Q17 15 28 16Q17 17 16 30Q15 17 4 16Q15 15 16 2Z"/></svg></button>
    <span role="status"></span>`;
  footer.prepend(band);
  const star=band.querySelector('button');
  star.onclick=()=>{
    const show=star.getAttribute('aria-expanded')==='false';
    star.setAttribute('aria-expanded',String(show));
    band.querySelector('span').textContent=show?'Signal received. Thanks for exploring my work!':'';
  };
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) target.classList.toggle('in-view',isIntersecting);
  });
  visible.observe(band);

  // Keep the small accents in heading whitespace, outside figures and navigation.
  const motifs={
    'Research':'<ellipse cx="60" cy="24" rx="52" ry="15" stroke-dasharray="2 5"/><circle cx="60" cy="24" r="10" fill="#653052"/><g class="spark" transform="translate(97 14)"><path d="M-11-4h7v8h-7zM4-4h7v8H4z"/><rect x="-2" y="-6" width="4" height="12" fill="#ffe08a"/></g>',
    'Experience':'<path d="M3 39Q9 13 30 27C50 41 41 7 27 19S55 42 87 16" stroke-dasharray="2 5"/><path class="spark" d="M79 14L115 4 97 34 93 22 108 9 89 20Z" fill="#693055"/>',
    'Selected Accomplishments':'<path d="M8 29L30 12 58 30 77 19 109 25" opacity=".6"/><circle cx="8" cy="29" r="2"/><circle cx="30" cy="12" r="2"/><circle cx="58" cy="30" r="2"/><circle cx="109" cy="25" r="2"/><path class="spark" d="M77 8Q78 18 87 19Q78 20 77 30Q76 20 67 19Q76 18 77 8Z" fill="#ffe08a"/>',
    'Contact':'<g transform="translate(46 27) rotate(-22)"><rect x="-7" y="-10" width="14" height="20" fill="#8d4b62"/><path d="M-32-6h20V6h-20zM12-6h20V6H12zM-32 0h64"/></g><path class="spark" d="M84 10q7 4 5 12M90 6q11 7 7 19M97 2q14 9 9 26" stroke="#ffe08a"/>'
  };
  document.querySelectorAll('main h1, #contact h2').forEach(title=>{
    const name=title.textContent.trim();
    if(!Object.hasOwn(motifs,name))return;
    title.insertAdjacentHTML('beforeend',`<svg class="heading-detail" viewBox="0 0 120 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${motifs[name]}</svg>`);
    const accent=title.querySelector('.heading-detail');
    let animation;
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){animation?.cancel();return;}
      if(animation || still.matches)return;
      const spark=accent.querySelector('.spark');
      const frames = name==='Research' ? [{transform:'translate(15px,31px)'},{transform:'translate(25px,13px)'},{transform:'translate(60px,9px)'},{transform:'translate(97px,14px)'}]
        : name==='Experience' ? [{transform:'translate(-16px,8px)',opacity:.4},{transform:'translate(0,0)',opacity:1}]
        : [{opacity:1},{opacity:.15},{opacity:1},{opacity:.25},{opacity:1}];
      animation=spark.animate(frames,{duration:2100,easing:'ease-in-out'});
    }).observe(title);
    still.addEventListener('change',()=>animation?.cancel());
  });

  const education=document.querySelector('.resume-grid:has(.degree)');
  if(education){
    const path=document.createElement('div');
    path.className='study-route';
    path.innerHTML=`<span>JWCC · 2023–24</span>
    <svg viewBox="0 0 400 42" aria-hidden="true">
      <path d="M9 29Q170 -13 390 29" stroke="currentColor" stroke-width="1.5" fill="none" stroke-dasharray="3 7"/>
      <circle cx="9" cy="29" r="5" fill="#ffadd5"/><circle cx="390" cy="29" r="5" fill="#ffe08a"/>
      <path fill="#ffe08a" d="M12 0L4 -2 -3 -11 -6 -11 -3 -2 -10 -2 -13 -5 -14 0 -13 5 -10 2 -3 2 -6 11 -3 11 4 2Z"/>
    </svg><span>ERAU · Expected May 2027</span>`;
    education.before(path);
    const line=path.querySelector('path'), plane=path.querySelector('path:last-child');
    let frame;
    function fly(){
      frame=0;
      const t=still.matches ? .65:Math.max(.05,Math.min(.95,(innerHeight-path.getBoundingClientRect().top)/innerHeight));
      const distance=line.getTotalLength()*t;
      const p=line.getPointAtLength(distance),q=line.getPointAtLength(distance+1);
      plane.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI})`);
    }
    function update(){if(!frame)frame=requestAnimationFrame(fly)}
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){update();addEventListener('scroll',update,{passive:true})}
      else removeEventListener('scroll',update);
    }).observe(path);
    still.addEventListener('change',update);
    fly();
  }

  const club=document.querySelector('#organizations li strong');
  if(club?.textContent.includes('Volleyball')){
    const ball=document.createElement('button');
    ball.type='button';ball.className='volley-detail';ball.setAttribute('aria-label','Bounce the volleyball');
    ball.innerHTML=`<svg viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#fff0d4" stroke="#ffe08a"/>
      <g fill="#a33860" stroke="#421b3c" stroke-width="1.1">
        ${[0,120,240].map(angle=>`<g transform="rotate(${angle} 22 22)"><path d="M22 22Q29 12 23 3Q29 4 33 7Q36 18 28 25Z"/><path fill="none" d="M28 25Q37 23 41 18"/></g>`).join('')}
      </g></svg>`;
    club.parentElement.prepend(ball);
    let animation;
    function bounce(){
      animation?.cancel();
      if(still.matches)return;
      const frames=[];
      let height=24,time=0;
      for(let i=0;i<4;i++){
        const duration=Math.sqrt(8*height/450);
        for(let j=0;j<18;j++){
          const u=j/18;
          frames.push({time:time+duration*u,y:-4*height*u*(1-u)});
        }
        time+=duration; height*=.38;
      }
      frames.push({time,y:0});
      animation=ball.querySelector('svg').animate(frames.map(f=>({offset:f.time/time,transform:`translateY(${f.y}px) rotate(${f.time*65}deg)`})),time*1000);
    }
    ball.onclick=bounce;
    ball.disabled=still.matches;
    still.addEventListener('change',()=>ball.disabled=still.matches);
    still.addEventListener('change',()=>animation?.cancel());
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)animation?.cancel();
    },{threshold:.8}).observe(ball);
  }
})();