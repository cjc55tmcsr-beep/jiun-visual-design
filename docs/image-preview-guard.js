(()=>{'use strict';
// A UI deterrent for preview images. This cannot prevent screenshots or network retrieval.
const isPreview=target=>target instanceof Element&&!!target.closest('img,.image-button,#hover-preview'),stop=e=>{if(isPreview(e.target))e.preventDefault()};
for(const name of ['contextmenu','dragstart','copy'])document.addEventListener(name,stop,true);
document.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href')||'';if(/\.(?:avif|webp|png|jpe?g|gif|svg)(?:[?#]|$)/i.test(href))e.preventDefault()},true);
const protect=root=>{if(root instanceof Element&&root.matches('img'))root.setAttribute('draggable','false');root.querySelectorAll?.('img').forEach(img=>img.setAttribute('draggable','false'))};protect(document);
new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{if(n instanceof Element)protect(n)}))).observe(document.documentElement,{childList:true,subtree:true});
})();
