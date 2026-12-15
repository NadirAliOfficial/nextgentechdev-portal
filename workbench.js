// No payload or usage values are sent to a server.
(() => {
  const get = id => document.getElementById(id);
  if (get('token-form')) {
    const form=get('token-form');
    const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:6});
    function calculate() {
      if(!form.checkValidity()){
        get('monthly').textContent='—';
        get('breakdown').textContent='Complete each field with a number in range. Use whole numbers for requests, days and tokens.';
        get('per-call').textContent='';
        return;
      }
      const value=id=>get(id).valueAsNumber;
      const count=value('requests')*value('days');
      const input=value('prompt')*value('input-rate')/1e6;
      const output=value('reply')*value('output-rate')/1e6;
      get('monthly').textContent=money.format((input+output)*count);
      get('breakdown').textContent=count.toLocaleString('en-US')+' calls · '+money.format(input*count)+' for input and '+money.format(output*count)+' for output.';
      get('per-call').textContent=money.format(input+output)+' per request on average.';
    }
    form.addEventListener('input',calculate);
    form.addEventListener('reset',()=>requestAnimationFrame(calculate));
    form.addEventListener('submit',event=>event.preventDefault());
    calculate();
  }
  if(get('template')){
    const source=get('template'),status=get('status'),result=get('result');
    const examples={exchange:'DEMO',ticker:'EXAMPLE',open:'123.20',high:'125.10',low:'122.00',close:'124.50',volume:'1500',time:'2026-01-15T10:00:00Z',interval:'15'};
    const initial=source.value;
    function check(){
      const input=source.value.trim();
      result.textContent='';
      if(!input){status.textContent='Paste a JSON object or load the example.';return}
      if(input.length>32000){status.textContent='Shorten this sample to 32,000 characters.';return}
      const filled=input.replace(/\{\{([^{}]+)\}\}/g,(token,name)=>Object.hasOwn(examples,name)?examples[name]:token);
      if(/\{\{[^{}]*\}\}/.test(filled)){
        status.textContent='An unsupported placeholder remains. Replace it with a sample value to test the JSON.';
        return;
      }
      let message;
      try {message=JSON.parse(filled)}
      catch(error){
        status.textContent='Invalid JSON after substitution. '+error.message+' Check commas, double quotes and brackets.';
        return;
      }
      if(!message||typeof message!=='object'||Array.isArray(message)||!Object.keys(message).length){
        status.textContent='Valid JSON, but this checker expects a non-empty object with named fields.';
        return;
      }
      status.textContent='Valid JSON object · '+Object.keys(message).length+' top-level field(s). Check field names and types against your receiver.';
      result.textContent=filled;
    }
    get('validate').onclick=check;
    get('sample').onclick=()=>{source.value=initial;check()};
    get('clear').onclick=()=>{source.value='';check();source.focus()};
    source.oninput=()=>{status.textContent='Edited. Validate to refresh the preview.';result.textContent=''};
    check();
  }
  if(get('scopes')){
    const nav=get('scopes'), blocks=[...document.querySelectorAll('.price-block')];
    nav.hidden=false;
    function choose(id){
      for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.target===id));
      for(const block of blocks)block.hidden=Boolean(id && block.id!==id);
    }
    nav.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      choose(button.dataset.target);
      history.replaceState(null,'',location.pathname+location.search+(button.dataset.target?'#'+button.dataset.target:''));
    };
    function readHash(){choose(blocks.find(b=>b.id===location.hash.slice(1))?.id||'')}
    window.addEventListener('hashchange',readHash);
    readHash();
  }
})();
