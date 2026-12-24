/* Cinematic motion: decor only, no audio, tracking, or third-party libraries. */
(() => {
  'use strict';
  const root = document.documentElement;
  const q = (sel, from=document) => from.querySelector(sel);
  const all = (sel, from=document) => Array.from(from.querySelectorAll(sel));
  const hero = q('.hero');
  if (!hero) return;
  const paused = () => root.classList.contains('motion-off') || document.hidden;
  const media = window.matchMedia('(pointer:fine) and (hover:hover)');
  all('.hero-content > *').forEach((el,i) => el.style.setProperty('--hero-order', i));
  all('.viewer').forEach((el,i) => el.style.setProperty('--profile-order', i));
  all('.episode-card').forEach(el => {
    const glow = document.createElement('span'); glow.className='card-light'; glow.setAttribute('aria-hidden','true'); el.append(glow);
    el.addEventListener('pointermove', (e) => {
      if (!media.matches || paused()) return;
      const {left,top,width,height} = el.getBoundingClientRect();
      el.style.setProperty('--light-x', ((e.clientX-left)/width*100)+'%');
      el.style.setProperty('--light-y', ((e.clientY-top)/height*100)+'%');
    });
    el.addEventListener('pointerleave',()=>{el.style.removeProperty('--light-x');el.style.removeProperty('--light-y')});
  });

  // Individual elements join the scene after the existing section transition.
  const details = all('.fact,.story-copy p,.skill-tab,.event h3,.event .company,.event ul,.project-copy .chips,.project-copy .actions,.final .actions,.final .final-links');
  const sectionOrders = new Map();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('detail-show'); observer.unobserve(e.target); }
    }, {threshold:.08, rootMargin:'0px 0px -12px 0px'});
    details.forEach(el => {
      const parent = el.closest('section') || el.parentElement;
      const i=sectionOrders.get(parent)||0;sectionOrders.set(parent,i+1);
      el.style.setProperty('--detail-order', Math.min(i%5,4));
      el.classList.add('cinema-detail','detail-wait'); observer.observe(el);
    });
  }
  all('.skill-tab').forEach(tab=>tab.addEventListener('click',()=> {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (!panel || paused()) return;
    panel.classList.remove('panel-animate');
    void panel.offsetWidth;
    panel.classList.add('panel-animate');
  }));

  // Cinematic chapter navigation and a timeline light that follows scrolling.
  const sectionIds=['top','story','skills','projects','journey','contact'];
  const sections=sectionIds.map(id=>document.getElementById(id)).filter(Boolean);
  const navLinks=all('.nav-links a');
  const timeline=q('.line-timeline');
  let scrollFrame=0;
  function scrollUpdate() {
    scrollFrame=0;
    const y = window.scrollY;
    const vh = window.innerHeight;
    let active='top';
    for(const section of sections) {
      if(section.getBoundingClientRect().top < vh*.36) active=section.id;
      if(section.id!=='top' && section.id!=='contact') {
        const rect=section.getBoundingClientRect();
        const center=rect.top+rect.height/2;
        const glow = Math.max(.30,1-Math.abs(center-vh/2)/(vh*1.25));
        section.style.setProperty('--scene-glow',glow.toFixed(2));
      }
    }
    if(y+vh>=document.documentElement.scrollHeight-5)active='contact';
    navLinks.forEach(link=>{if(link.hash==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
    hero.style.setProperty('--portrait-shift', paused() ? '0px' : Math.min(y*.035,20)+'px');
    if(timeline) {
      const rect=timeline.getBoundingClientRect();
      timeline.style.setProperty('--timeline-progress', String(Math.max(0,Math.min(1,(vh*.70-rect.top)/Math.max(1,rect.height)))));
    }
  }
  const scheduleScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollUpdate)};
  addEventListener('scroll',scheduleScroll,{passive:true});
  addEventListener('resize',scheduleScroll,{passive:true});
  scrollUpdate();

  // Low-density star/dust particles: render only while the hero is on screen.
  const canvas=q('#cinemaDust');
  if(!canvas) return;
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  let w=0,h=0,particles=[],last=0,frame=0,visible=true;
  function resize(){
    const rect=hero.getBoundingClientRect();
    w=Math.max(1,rect.width);h=Math.max(1,rect.height);
    const dpr=Math.min(window.devicePixelRatio||1,1.6);
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(66,Math.floor(w/20)+12);
    particles=Array.from({length:n},(_,i)=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.45+.35,vy:.08+Math.random()*.28,vx:(Math.random()-.5)*.12,a:.18+Math.random()*.55,phase:Math.random()*Math.PI*2,warm:i%4===0}));
    render(0,0);
  }
  function render(t,dt){
    ctx.clearRect(0,0,w,h);
    for(const p of particles){
      p.x+=p.vx*dt;p.y-=p.vy*dt;
      if(p.y<-4){p.y=h+4;p.x=Math.random()*w}
      if(p.x<0)p.x=w;if(p.x>w)p.x=0;
      const alpha=p.a*(.70+.30*Math.sin(t*.0012+p.phase));
      ctx.fillStyle=p.warm?'rgba(246,190,142,'+alpha+')':'rgba(255,99,134,'+alpha+')';
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
  }
  function tick(t){
    frame=0;
    if(paused()||!visible){last=0;return}
    const dt=last?Math.min((t-last)/16.67,2):0;last=t;
    render(t,dt);
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(paused()||!visible){if(frame)cancelAnimationFrame(frame);frame=0;last=0;return}
    if(!frame)frame=requestAnimationFrame(tick);
  }
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.01}).observe(hero);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(hero);else addEventListener('resize',resize);
  new MutationObserver(()=>{sync();scheduleScroll()}).observe(root,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  resize();sync();
})();
