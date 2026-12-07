/* Progressive enhancement: portfolio switcher. No external data or dependencies. */
(() => {
  "use strict";
  const demos = [
    {title:"LeadRescue AI",description:"Lead capture, qualification and consent-aware CRM workflows.",feature:"Sales workflow engine",image:"leadrescue.webp",url:"https://rajachanna.github.io/AI-Lead-Recovery-Qualification-CRM-Automation/"},
    {title:"InvoiceGuard AI",description:"Invoice-to-PO matching, exception handling and human approvals.",feature:"Accounts payable engine",image:"invoiceguard.webp",url:"https://rajachanna.github.io/InvoiceGuard-AI/"},
    {title:"DocuMind AI",description:"Search, extract and compare information across business documents.",feature:"Document intelligence",image:"documind.webp",url:"https://rajachanna.github.io/DocuMind-AI/"}
  ];
  const root = document.querySelector(".ng-showcase");
  if (root) {
    const buttons = [...root.querySelectorAll("[data-showcase]")];
    const image = document.getElementById("showcase-image");
    function select(index) {
      const demo = demos[index]; if (!demo) return;
      for (const b of buttons) {
        const active = Number(b.dataset.showcase) === index;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      document.getElementById("showcase-title").textContent = demo.title;
      document.getElementById("showcase-description").textContent = demo.description;
      document.getElementById("showcase-feature").textContent = demo.feature;
      document.getElementById("showcase-window-label").textContent = demo.title + " / portfolio preview";
      document.getElementById("showcase-link").href = demo.url;
      image.alt = demo.title + " dashboard preview";
      image.src = "/assets/studio/" + demo.image;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && image.animate)
        image.animate([{opacity:.45, transform:"scale(.985)"},{opacity:1,transform:"scale(1)"}],{duration:290,easing:"ease-out"});
    }
    buttons.forEach(b=>b.addEventListener("click",()=>select(Number(b.dataset.showcase))));
    buttons.forEach((b,i)=>b.addEventListener("keydown",e=>{
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();const j=(i+(e.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;
      buttons[j].focus();select(j);
    }));
  }
  // Native mobile menu closes when a navigation link is selected.
  document.querySelectorAll(".ng-mobile-menu a").forEach(a=>a.addEventListener("click",()=>a.closest("details").removeAttribute("open")));
})();
