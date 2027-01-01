(() => {
  'use strict';
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const closeMenu = (returnFocus = false) => {
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label','Menu');
    nav?.classList.remove('is-open');
    document.documentElement.classList.remove('nav-open');
    if (returnFocus) navToggle?.focus();
  };
  navToggle?.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label',open?'Close menu':'Menu');
    nav?.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);
    if (open) requestAnimationFrame(() => nav?.querySelector('a')?.focus());
  });
  nav?.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (!nav?.classList.contains('is-open')) return;
    if (event.key === 'Escape') { closeMenu(true); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...nav.querySelectorAll('a'), navToggle].filter(Boolean);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  document.querySelectorAll('[data-project]').forEach((link) => link.addEventListener('click', () => {
    const select = document.querySelector('#contact-build');
    const option = select ? [...select.options].find((item) => item.text === link.dataset.project) : null;
    if (option) { select.value = option.value; select.dispatchEvent(new Event('change', { bubbles: true })); }
  }));
  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });

  document.addEventListener('pointerdown',event=>{if(!nav.contains(event.target)&&!navToggle.contains(event.target))closeMenu()});
  matchMedia('(max-width:1020px)').addEventListener?.('change',()=>closeMenu());
  document.querySelectorAll('[data-workflow]').forEach(root => {
    const steps=[...root.querySelectorAll('li')];
    const run=root.querySelector('[data-workflow-run]'), approve=root.querySelector('[data-workflow-approve]'), reset=root.querySelector('[data-workflow-reset]');
    const status=root.querySelector('[data-workflow-status]'), label=root.querySelector('[data-workflow-label]');
    let timers=[];
    const cancel=()=>{timers.forEach(clearTimeout);timers=[]};
    const stage=(i,title,copy)=>{steps.forEach((step,j)=>{step.classList.toggle('is-active',j<=i);step.classList.toggle('is-current',j===i)});label.textContent=title;status.textContent=copy};
    const restart=()=>{cancel();stage(0,'Sample request','“I need a website for my small business. Can you help?”');run.hidden=false;run.disabled=false;approve.hidden=true;reset.hidden=true};
    run.addEventListener('click',()=>{
      cancel();run.disabled=true;reset.hidden=false;stage(0,'Processing request','Identifying what the customer needs…');
      const delay=motionQuery.matches?0:550;
      timers.push(setTimeout(()=>stage(1,'Draft prepared','Service: Web design. Suggested reply: Let’s discuss your goals, pages and project timeline.'),delay));
      timers.push(setTimeout(()=>{stage(2,'Awaiting review','Suggested reply: Let’s discuss your goals, pages and project timeline.');run.hidden=true;approve.hidden=false;approve.focus({preventScroll:true})},delay*2));
    });
    approve.addEventListener('click',()=>{stage(3,'Approved for handoff','The example response is ready for a human to send. No message was sent.');approve.hidden=true;reset.focus({preventScroll:true})});
    reset.addEventListener('click',restart);restart();
  });
})();

;
'use strict';
(() => {
 const form=document.querySelector('[data-contact-form]');
 if(!form)return;
 const field=form.querySelector('#contact-description');
 const counter=form.querySelector('[data-description-count]');
 const draft=form.querySelector('[data-email-draft]');
 const status=form.querySelector('[data-form-status]');
 const review=form.querySelector(".review");const resetDraft=()=>{review.hidden=true;draft.hidden=true;draft.removeAttribute('href');status.textContent='';status.removeAttribute('data-state')};
 form.addEventListener('input',()=>{counter.textContent=field.value.length+' / 2000';resetDraft()});
 form.addEventListener('change',resetDraft);
 form.addEventListener('submit',e=>{
  e.preventDefault();
  resetDraft();
  if(!form.querySelector('#contact-build').value){form.querySelector('.planner button').focus();status.textContent='Select a project type above.';return;}if(!form.reportValidity()||field.value.trim().length<20){status.textContent='Please complete the required fields and add at least 20 characters of project details.';return;}
  const value=id=>form.querySelector('#contact-'+id).value.trim();
  const body=['Name: '+value('name'),'Email: '+value('email'),'Business: '+(value('business')||'Not provided'),'Service: '+value('build'),'','Project brief:',value('description')].join('\r\n');
  draft.href='mailto:imran@alemzai.com?subject='+encodeURIComponent('ALEMZAI project inquiry')+'&body='+encodeURIComponent(body);
  review.querySelector("pre").textContent=body;review.hidden=false;draft.hidden=false;
  status.textContent='Draft ready. Open your email app, review it, and send only when you are ready.';
  status.dataset.state='success';
  draft.focus({preventScroll:true});review.scrollIntoView({block:"center"});
 });
})();

;
'use strict';
(() => {
 const header = document.querySelector('.site-header');
 const nav = document.querySelector('[data-nav]');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 let queued = false;
 const sections = [...document.querySelectorAll('main>section[id]')];
 const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
 const headerContext=document.querySelector('.header-context'),progress=document.querySelector('.header-progress');
 const chapters={top:'Home',work:'Work','workflow-demo':'Automation',products:'Products',services:'Services',process:'Process',studio:'Studio',faq:'FAQ',contact:'Contact'};
 const currentSection = () => {
  const y = innerHeight*.31;
  let current = sections[0];
  for (const sec of sections) if(sec.getBoundingClientRect().top<=y) current=sec;
  header.classList.toggle('is-scrolled',scrollY>36);
  header.dataset.chapter=current.id;
  if(headerContext)headerContext.textContent=chapters[current.id]||'Home';
  if(progress)progress.value=Math.max(0,Math.min(100,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100));
  navLinks.forEach(a => {
   const active = a.hash==='#'+current.id || (current.id==='workflow-demo'&&a.hash==='#work');
   if(active) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
  });
  queued=false;
 };
 const requestUpdate=()=>{if(!queued){queued=true;requestAnimationFrame(currentSection)}};
 addEventListener('scroll',requestUpdate,{passive:true});addEventListener('resize',requestUpdate);currentSection();
 const tabs=[...document.querySelectorAll('[data-service-filter]')];
 const cards=[...document.querySelectorAll('[data-service]')];
 function selectService(key){tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.serviceFilter===key)));cards.forEach(c=>c.hidden=c.dataset.service!==key)}
 const showLinkedService=()=>{const key=location.hash.slice(9);if(location.hash.startsWith('#service-')&&cards.some(c=>c.dataset.service===key)){selectService(key);document.getElementById('services').scrollIntoView()}};
 if(tabs.length){selectService('web');showLinkedService();window.addEventListener('hashchange',showLinkedService);tabs.forEach(b=>b.addEventListener('click',()=>selectService(b.dataset.serviceFilter)));document.querySelectorAll('[data-service-target]').forEach(a=>a.addEventListener('click',()=>selectService(a.dataset.serviceTarget)))}
 if('IntersectionObserver' in window&&!reduce.matches){
  document.documentElement.classList.add('motion-enabled');
  const chapterObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('chapter-in');chapterObserver.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('#work,#workflow-demo,#products,#services,#process,#studio,#faq,#contact').forEach(c=>chapterObserver.observe(c));
  const entries=document.querySelectorAll('[data-motion]');
  entries.forEach(c=>{if(c.getBoundingClientRect().top>innerHeight)c.classList.add('before-entry')});
  const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('before-entry');observer.unobserve(e.target)}}),{threshold:.12});
  entries.forEach(c=>observer.observe(c));
 }

})();

;(() => {
 'use strict';
 const root=document.querySelector('.journey');
 if(!root)return;
 const steps=[...root.querySelectorAll('[data-journey-step]')];
 const links=[...root.querySelectorAll('[data-journey-link]')];
 if(!steps.length)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const mobileProgress=root.querySelector('.journey-mobile-progress');
 const current=root.querySelector('[data-journey-current]');
 const count=root.querySelector('[data-journey-count]');
 const progress=root.querySelector('[data-journey-progress]');
 if(mobileProgress)mobileProgress.hidden=false; 
 const handoffPanel=root.querySelector('.journey-handoff');
 const handoffLabels=[...root.querySelectorAll('[data-journey-handoff]')];
 const stageNames=steps.map(step=>step.querySelector('h3').textContent);
 const payloads=steps.map(step=>step.querySelector('.journey-deliverable strong').textContent);
 if(handoffPanel)handoffPanel.hidden=false;
 let pending=false,previous=-1;
 const reveal=step=>{
  if(!step.classList.contains('journey-waiting'))return;
  step.classList.remove('journey-waiting');
  step.classList.add('journey-revealed');
 };
 let observer;
 if('IntersectionObserver' in window&&!reduce.matches){
  root.classList.add('journey-motion');
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.isIntersecting){reveal(entry.target);observer.unobserve(entry.target);}
   }
  },{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  steps.forEach(step=>{
   // Leave content already on screen, deep links and focused targets readable.
   if(step.getBoundingClientRect().top>innerHeight-40&&location.hash!=='#'+step.id){
    step.classList.add('journey-waiting');
    observer.observe(step);
   }
   step.addEventListener('focusin',()=>{reveal(step);observer.unobserve(step);});
  });
  const revealTarget=()=>{const step=steps.find(s=>'#'+s.id===location.hash);if(step){reveal(step);observer.unobserve(step);}};
  addEventListener('hashchange',revealTarget);
  reduce.addEventListener?.('change',()=>{
   if(reduce.matches){observer.disconnect();root.classList.remove('journey-motion');steps.forEach(step=>step.classList.remove('journey-waiting','journey-revealed'));}
  });
 }
 const update=()=>{
  pending=false;
  const trigger=innerHeight*.54;
  let active=0;
  steps.forEach((step,i)=>{if(step.getBoundingClientRect().top<=trigger)active=i});
  if(active===previous)return;
  const movedForward=previous>=0&&active>previous;
  previous=active;
  links.forEach(link=>link.classList.remove('is-transferring'));
  if(movedForward&&active>0&&!reduce.matches)links[active-1]?.classList.add('is-transferring');
  const transfer=active>0?stageNames[active-1]+' → '+stageNames[active]+' · '+payloads[active-1]:'Discover · Business goals and audience';
  handoffLabels.forEach(label=>label.textContent=transfer);
  steps.forEach((step,i)=>step.classList.toggle('is-active',i===active));
  links.forEach((link,i)=>{link.classList.toggle('is-past',i<active);if(i===active)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current')});
  // If scroll jumps directly to a stage, reveal it immediately.
  const activeStep=steps[active];
  if(activeStep.getBoundingClientRect().top<=trigger&&activeStep.getBoundingClientRect().bottom>0)reveal(activeStep);
  if(current)current.textContent=activeStep.querySelector('h3').textContent;
  if(count)count.textContent=(active+1)+' of '+steps.length;
  if(progress){progress.max=steps.length;progress.value=active+1;}
 };
 const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(update)}};
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 root.addEventListener('toggle',schedule,true);
 update();
})();

;(()=>{document.querySelectorAll('details[name]').forEach(el=>el.addEventListener('toggle',()=>{if(!el.open)return;document.querySelectorAll('details[name]').forEach(other=>{if(other!==el&&other.getAttribute('name')===el.getAttribute('name'))other.open=false})}));})();
;(()=>{
 const filter=document.querySelector('.guide .choices');
 if(!filter)return;
 filter.hidden=false;
 filter.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  filter.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  document.querySelectorAll('[data-topic]').forEach(el=>{el.hidden=b.textContent!=='All'&&el.dataset.topic!==b.textContent;if(el.hidden)el.open=false});
 }));
 const select=document.querySelector('#contact-build'),planner=document.querySelector('.planner'),buttons=[...planner.querySelectorAll('button')];
 const hints=['Choose a project type for a tailored starting point.','From $500 · Which pages or products do you need, and what should visitors do first?','From $750 · Which task repeats, which apps are involved and who approves the result?','From $250 · Tell us about your audience, channels and any brand assets you have.','Fixed projects from $250 · Which devices or apps need setup, and how many people use them?','Who will use the app, what data do they need and what decisions should it support?','Describe the bottleneck in your own words. We’ll help identify a first step.'];
 const update=()=>{buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(select.selectedIndex===i+1)));planner.querySelector('p').textContent=hints[select.selectedIndex]};
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{select.selectedIndex=i+1;select.dispatchEvent(new Event('change',{bubbles:true}))}));
 select.addEventListener('change',update);
 select.addEventListener('invalid',()=>{buttons[0].focus();planner.querySelector('p').textContent='Choose a project type or select Help me decide.'});
 select.closest('.field').hidden=true;planner.hidden=false;update();
})();
