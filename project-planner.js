// Local nearest-centroid text classifier. Build a small TF-IDF model from
// the public catalogue and short examples. No visitor text leaves the page.
(() => {
  if(typeof ESTIMATOR_DATA==='undefined') return;
  const byId=id=>document.getElementById(id);
  const modal=byId('planner'), link=document.querySelector('.plan-link');
  const area=byId('area'), level=byId('level'), idea=byId('idea');
  const hint=byId('suggestion');
  const training={
    quant:'metatrader mql4 mql5 mt4 mt5 tradingview webhook indicator strategy backtest ea forex expert advisor broker trading scalping gold pine pinescript trade signal',
    ai_agents:'ai agent agents assistant language model llm rag customer support chatbot receptionist answering phone voice calls call appointment booking qualify leads automate tasks question documents chatgpt openai gpt',
    cloud:'integrate integration sync data webhook api backend vps cloud server rest shopify orders inventory python deploy database migration aws stripe pipeline fastapi automate spreadsheets scraper scraping',
    web_mobile:'web website portal app mobile android iphone ios landing page dashboard frontend software saas react login website store ecommerce marketplace platform user interface billing subscription'
  };
  const scopes={trading:'quant','ai-automation':'ai_agents',websites:'web_mobile','software-apis':'cloud'};
  const categories={quant:'quantitative_finance',ai_agents:'ai_agentic_systems',cloud:'cloud_microservices',web_mobile:'web_mobile_dev'};
  const ignored=new Set('the a to and i an on my that for it using use how need want or of this our with we is do me build custom create you new'.split(' '));
  function terms(text){
    return (text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>t.length>1&&!ignored.has(t)).map(t=>t.replace(/([a-z]{4,})s$/,'$1'));
  }
  const corpus=Object.keys(training).map(key=>{
    const services=(window.NEXTGEN_SERVICE_CATALOG?.services||[]).filter(s=>scopes[s.category]===key);
    const words=terms(training[key]+' '+services.map(s=>s.title+' '+s.keywords).join(' '));
    return {key,words:new Set(words)};
  });
  const idf=new Map();
  for(const {words} of corpus) for(const word of words){
    const count=corpus.filter(doc=>doc.words.has(word)).length;
    idf.set(word,Math.log(5/(count+1))+.2);
  }
  const weight=w=>(idf.get(w)||0)**2;
  const norm=words=>Math.sqrt(Array.from(words).reduce((sum,w)=>sum+weight(w),0));
  function predict(text){
    const query=new Set(terms(text));
    return corpus.map(({key,words})=>{
      const common=[...query].filter(w=>words.has(w));
      const score=common.reduce((sum,w)=>sum+weight(w),0)/(norm(words)*norm(query)||1);
      return {key,score};
    }).sort((a,b)=>b.score-a.score);
  }
  function estimate(){
    const data=ESTIMATOR_DATA[area.value][level.value];
    byId('range').textContent=data.price;
    byId('duration').textContent=data.timeline;
    byId('includes').textContent=data.desc;
    return data;
  }
  byId('match-form').onsubmit=e=>{
    e.preventDefault();
    const text=idea.value.trim();
    const [first,next]=predict(text);
    if(first.score<.054 || next.score>first.score*.92){
      hint.textContent='No clear match yet. Add a platform and a task, or choose a service manually.';
      return;
    }
    area.value=first.key;
    level.value=/multi[- ](tenant|account|strategy|region|agent)|enterprise|high volume/i.test(text)?'enterprise':
      /integration|connect|end.to.end|billing|voice|full system|authentication|multiple|rag\b|production/i.test(text)?'advanced':'standard';
    const label=area.selectedOptions[0].textContent;
    hint.textContent='Suggested service: '+label+'. Adjust the scope to refine your estimate.';
    estimate();
  };
  area.onchange=()=>{hint.textContent='Manual selection. Adjust the scope to compare estimates.';estimate()};
  level.onchange=estimate;
  link.onclick=()=>{estimate();modal.showModal()};
  modal.querySelector('.x-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  let lastPlan='';
  byId('apply-plan').onclick=()=>{
    const data=estimate();
    const category=byId('project-category'), summary=byId('project-summary');
    const block=[data.title+' — '+data.price+' (indicative)',data.desc,idea.value.trim()].filter(Boolean).join('\n');
    const previous=lastPlan && summary.value.endsWith(lastPlan)?summary.value.slice(0,-lastPlan.length).trimEnd():summary.value.trimEnd();
    summary.value=[previous,block].filter(Boolean).join('\n\n');
    lastPlan=block;
    category.value=categories[area.value];
    category.dispatchEvent(new Event('change',{bubbles:true}));
    // The selected budget is the visitor's preference. Never change it automatically.
    modal.close();
    byId('contact').scrollIntoView();
    byId('client-name').focus({preventScroll:true});
  };
  link.hidden=false;
})();
