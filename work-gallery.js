(() => {
  const dialog = document.querySelector('.study');
  const video = dialog.querySelector('video');
  const gallery = document.querySelector('.studio-projects');
  const panel = document.querySelector('.samples');
  const filters = panel.querySelector('.filters');
  const bridge = panel.querySelector('.bridge');
  const stories = {
    leadrescue:['Sales','A missed inquiry needs a clear owner. Follow the sample lead inbox into the CRM pipeline, review queued follow-ups, then check appointments. Outreach stays in the demo.'],
    invoiceguard:['Operations','An invoice may disagree with the original order. Compare the invoice queue with purchase orders, then inspect the approval queue and audit trail. No payments are processed.'],
    documind:['AI tools','A project team needs to check two versions of a brief. Browse the sample library, open the question workspace, compare the files and inspect search.'],
    voicedesk:['AI tools','A receptionist needs to capture a caller’s request. Visit the call simulator, review appointment requests and inspect the lead inbox. All callers are fictional.'],
    commerce:['Operations','An order can arrive while stock is changing. Check the inventory ledger and order list, then inspect the sync monitor for conflicting events. The store is simulated.'],
    leadflow:['Sales','A sales team needs to follow up consistently. Review the pipeline, check the lead inbox and explore automation rules before returning to the dashboard.']
  };
  const groups = new Set(['All projects']);
  for(const card of gallery.querySelectorAll('.studio-project')){
    const img=card.querySelector('img');
    const id=img.src.split('/').pop().split('.')[0];
    if(!stories[id]) continue;
    const [group,caption]=stories[id];
    card.dataset.group=group;
    groups.add(group);
    const title=card.querySelector('h3').textContent;
    const launch=document.createElement('button');
    launch.type='button';
    launch.className='watch';
    launch.textContent='▶  Watch tour';
    launch.setAttribute('aria-label','Watch '+title+' video and case study');
    launch.addEventListener('click',()=>{
      dialog.querySelector('h2').textContent=title;
      dialog.querySelector('p').textContent=caption;
      dialog.querySelector('a').href=card.querySelector('a').href;
      video.poster=img.src;
      video.src='/assets/studio/'+id+'.mp4';
      dialog.showModal();
      dialog.scrollTop=0;
      video.play().catch(()=>{ /* Native playback controls remain available. */ });
    });
    card.querySelector('.studio-project-links').prepend(launch);
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  groups.add('Trading');
  for(const group of groups){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=group;
    button.setAttribute('aria-pressed',String(group==='All projects'));
    button.addEventListener('click',()=>{
      for(const tab of filters.children) tab.setAttribute('aria-pressed',String(tab===button));
      for(const card of gallery.children) card.hidden=group!=='All projects' && group!==card.dataset.group;
      gallery.hidden=group==='Trading';
      bridge.hidden=group!=='Trading' && group!=='All projects';
    });
    filters.append(button);
  }
  const signal=bridge.querySelector('select');
  function simulate(){
    const fail={pass:3,repeat:0,limit:1}[signal.value];
    bridge.querySelectorAll('li').forEach((step,i)=>{
      step.dataset.state=i<fail?'Passed':i===fail?'Stopped':'Skipped';
    });
    bridge.querySelector('output').textContent={
      pass:'Accepted in the simulator. The new signal passed both checks.',
      repeat:'Blocked. This alert ID was already processed.',
      limit:'Blocked. The sample order exceeds the configured risk limit.'
    }[signal.value];
  }
  signal.onchange=simulate;
  simulate();
  panel.hidden=bridge.hidden=false;
})();
