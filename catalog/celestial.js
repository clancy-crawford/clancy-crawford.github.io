(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const footer=document.querySelector('footer');
  const svg=(body,box='0 0 64 64')=>`<svg aria-hidden="true" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  function play(node,frames,duration,delay=0) {
    if(reduce.matches || document.hidden || !node)return;
    node.getAnimations().forEach(a=>a.cancel());
    node.animate(frames,{duration,delay,easing:'ease-out'});
  }
  if(footer){
    const sky=document.createElement('span');
    sky.className='sky-sign';
    const stars='M31 10L21 6 11 10 6 20 9 31 21 36 31 32';
    const cluster=[0,36].map(dx=>`<g transform="translate(${dx} 0)"><path d="${stars}"/>${
      Array.from(stars.matchAll(/(\d+) (\d+)/g),([,x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.1:1.7}"/>`).join('')}</g>`).join('');
    sky.innerHTML=`<button type="button" aria-label="Trace Clancy Crawford’s CC constellation" title="Trace the stars">${svg(cluster,'0 0 74 42')}</button>
      <span role="img">${svg('<circle cx="32" cy="32" r="26" fill="#513552" stroke="#d9b8d5"/><path fill="#ffeac5" stroke="none"/><g fill="#926477" stroke="none" opacity=".26"><circle cx="21" cy="23" r="6"/><circle cx="41" cy="42" r="7"/><circle cx="42" cy="19" r="3"/><circle cx="17" cy="38" r="2"/></g>')}</span>`;
    footer.querySelector('.night-edge')?.after(sky);
    if(!sky.isConnected)footer.prepend(sky);
    const moon=sky.querySelector('[role=img]');
    function illuminate(){
      // Mean synodic month from the new moon of 6 January 2000, 18:14 UT.
      const cycles=(Date.now()-Date.UTC(2000,0,6,18,14))/86400000/29.530588853;
      const age=cycles-Math.floor(cycles);
      const phase=['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'][Math.round(8*age)%8];
      const term=26*Math.cos(age*2*Math.PI);
      const path=moon.querySelector('path');
      path.setAttribute('d',`M32 6 A26 26 0 0 1 32 58 A${Math.abs(term)} 26 0 0 ${term>0?0:1} 32 6`);
      path.setAttribute('transform',age>.5?'translate(64 0) scale(-1 1)':'');
      moon.title=phase+' · approximate lunar phase';
      moon.setAttribute('aria-label',moon.title);
    }
    illuminate();
    setInterval(()=>{if(!document.hidden)illuminate()},1800000);
    document.addEventListener('visibilitychange',illuminate);
    const cc=sky.querySelector('button');
    const reveal=()=>cc.querySelectorAll('path').forEach(p=>play(p,[
      {strokeDashoffset:95,opacity:0},{strokeDashoffset:0,opacity:1,offset:.42},
      {strokeDashoffset:0,opacity:1,offset:.7},{strokeDashoffset:0,opacity:0}],2900));
    ['pointerenter','focus','click'].forEach(event=>cc.addEventListener(event,reveal));
  }
  const email=document.querySelector('#contact a[href^="mailto:"]');
  if(email){
    const waves=document.querySelector('#contact .heading-detail .spark');
    for (const event of ['focus','pointerenter','click']) email.addEventListener(event,()=>{
      play(waves,[{opacity:.15},{opacity:1},{opacity:.15},{opacity:1},{opacity:.15},{opacity:1}],1300);
    });
  }
  for(const link of document.querySelectorAll('a[download][data-resume-notify],a[download][href*="Resume_"]')){
    link.addEventListener('click',()=>{
      if(reduce.matches)return;
      const box=link.getBoundingClientRect();
      const chute=document.createElement('span');
      chute.className='chute';
      chute.style.left=Math.min(innerWidth-46,Math.max(0,box.right-44))+'px';
      chute.style.top=Math.max(0,box.top-49)+'px';
      chute.innerHTML=svg('<g><path fill="#ec88a2" d="M4 29A28 26 0 0 1 60 29Q49 23 42 29Q32 23 22 29Q12 23 4 29Z"/><path d="M22 29Q23 9 32 3Q41 9 42 29M4 29l20 15m36-15L40 44M22 29l5 15m15-15-5 15"/></g><path fill="#ffefd3" stroke="#57234a" d="M23 42h13l5 5v15H23zM27 51h10m-10 5h8"/>');
      document.body.append(chute);
      play(chute.querySelector('g'),[{transform:'scale(.12)'},{transform:'scale(1)'}],280);
      const fall=chute.animate([{transform:'translateY(-15px)',opacity:0},{opacity:1,offset:.2},{transform:'translate(4px,7px) rotate(5deg)',opacity:1,offset:.67},{transform:'translateY(21px)',opacity:0}],1050);
      fall.onfinish=fall.oncancel=()=>chute.remove();
    });
  }
})();
