'use strict';
const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const D=window.JIUN_DATA;let mode='characters',category='可愛Q版',preview=null,view='全部';const chosen=new Set();let background='';let toastTimer;
try{const stored=JSON.parse(sessionStorage.getItem('jiun.selection.v1')||'{}');for(const c of stored.selected||[])if(D.items.some(i=>i.code===c))chosen.add(c);if(D.styles.some(i=>i.name===stored.background))background=stored.background}catch{}
function saveSelection(){try{sessionStorage.setItem('jiun.selection.v1',JSON.stringify({selected:[...chosen],background}))}catch{}}
const groups=D.serviceGroups;
const categoryNames={characters:['可愛Q版','原始繪本','高寫實仿真人','商務仿真人','細緻繪本','商業水彩'],templates:['單人DM版型','雙人手帳版型'],styles:['科技俐落','柔雅精品','活力潮流','自然日系']};
const modeNames={characters:'人物角色',templates:'設計版型',styles:'背景風格'};
const descriptions={'全部':'點選上方分類，查看同一類型的圖片。可放大預覽，也能加入靈感清單。','可愛Q版':'Q01～Q03：親切可愛的 Q 版人物，適合輕鬆分享與商品故事。','原始繪本':'B01～B02：原始全身繪本角色，與商務 B 系列分開選擇。','高寫實仿真人':'P01～P05：五位固定人物。H 為半身產品，F 為全身穿搭，相同數字代表同一人。','商務仿真人':'B06～B19：高寫實商務備用人物，依場景與定位挑選。','細緻繪本':'N01～N02：細緻全身繪本男女，可單人或雙人，雙人不預設情侶關係。','商業水彩':'W01～W05：商業水彩五人，與仿真人分屬不同畫風。','單人DM版型':'D01～D05：Q 版單人 DM 的造型與構圖示意。','雙人手帳版型':'CP01～CP10：依旅程總覽、三重點、FAQ、聯絡資訊等版面用途選擇。','科技俐落':'工業科技與霓虹科技背景。','柔雅精品':'柔雅精品背景，霧粉與細緻金色點綴。','活力潮流':'復古活力與潮流亮彩背景。','自然日系':'日系木質、自然植感與日系學院背景。'};
function pool(){return mode==='styles'?D.styles:D.items.filter(i=>i.type===mode)}
function filteredItems(){const query=$('#search').value.trim().toLowerCase();return pool().filter(i=>i.group===category&&(view==='全部'||i.view===view)&&(!query||(i.code||'').toLowerCase().startsWith(query)||`${i.name} ${i.group}`.toLowerCase().includes(query)))}
function chooseCategory(next){category=next;view=next==='高寫實仿真人'?'半身產品':'全部';$('#search').value='';renderFilters();renderGallery()}
function switchMode(next){mode=next;category=categoryNames[next][0];view='全部';$('#search').value='';$$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));renderFilters();renderGallery()}

function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',2800)}
function renderServices(filter='商品社群'){if(!$('#service-grid'))return;$('#service-grid').innerHTML=D.prices.map((p,i)=>groups[i]===filter?`<article class="service-card"><span class="service-num">SERVICE / 0${i+1}</span><h3>${p[0]}</h3><p class="price"><small>NT$</small>${p[1]}</p><p class="unit">${p[2]}</p><button data-need="${i}">我想了解這項服務 <span>↗</span></button></article>`:'').join('');$$('[data-need]').forEach(b=>b.onclick=()=>{saveSelection();location.href='/jiun-visual-design/brief/?service='+encodeURIComponent(D.serviceIds[Number(b.dataset.need)])})}
function renderFilters(){
 $('#filters').innerHTML=categoryNames[mode].map(k=>{const count=pool().filter(i=>i.group===k).length;return `<button data-cat="${k}" aria-pressed="${category===k}" aria-controls="gallery-grid">${k}<span class="filter-count">${count}</span></button>`}).join('');
 $$('[data-cat]').forEach(b=>b.onclick=()=>chooseCategory(b.dataset.cat));
 $('#subfilters').hidden=category!=='高寫實仿真人';$('#subfilters').innerHTML=category==='高寫實仿真人'?['半身產品','全身穿搭'].map(k=>`<button data-view="${k}" aria-pressed="${view===k}">${k}</button>`).join(''):'';
 $$('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;renderFilters();renderGallery()});
}

function renderGallery(){if(!$('#gallery-grid'))return;cancelImagePress();hideHoverPreview();const all=filteredItems();const shown=all;$('#result-count').textContent=`共 ${all.length} 項`;$('#gallery-help').textContent=descriptions[category];$('#category-title').textContent=category+(view==='全部'?'':' / '+view);$('#gallery-grid').innerHTML=shown.length?shown.map(i=>{const key=i.code||i.name;const selected=i.code?chosen.has(key):background===key;return `<article class="gallery-card ${selected?'selected':''}"><button class="image-button" data-preview="${key}" aria-label="放大檢視 ${key} ${i.name}"><img src="${i.src}" alt="${key} ${i.name}" loading="lazy" width="280" height="320"></button><div class="gallery-caption"><span class="code">${i.code||'BACKGROUND'}</span><h3>${i.name}</h3><button class="pick" data-pick="${key}" aria-label="${selected?'移除':'選擇'} ${key} ${i.name}" aria-pressed="${selected}">${selected?'✓ 已選擇・點此移除':i.code?'＋ 加入靈感清單':'＋ 選擇這個背景'}</button></div></article>`}).join(''):'<p class="empty">找不到符合的項目，試試其他代號或清除搜尋文字。</p>';$$('[data-pick]').forEach(b=>b.onclick=()=>pick(b.dataset.pick));$$('[data-preview]').forEach(bindImagePreview)}
let imagePress=null;
function cancelImagePress(){if(imagePress)clearTimeout(imagePress.timer);imagePress=null}
function bindImagePreview(button){
 let suppressClickUntil=0;
 button.onclick=event=>{if(event.detail!==0&&Date.now()<suppressClickUntil){event.preventDefault();return}openPreview(button.dataset.preview)};
 button.onpointerenter=event=>showHoverPreview(event,button.dataset.preview);
 button.onpointerleave=()=>{hideHoverPreview();cancelImagePress()};
 button.onpointerdown=event=>{
  if(event.pointerType!=='touch')return;
  cancelImagePress();if(!event.isPrimary)return;
  const press={pointerId:event.pointerId,x:event.clientX,y:event.clientY,timer:null};
  press.timer=setTimeout(()=>{if(imagePress!==press||!button.isConnected)return;imagePress=null;suppressClickUntil=Date.now()+1000;openPreview(button.dataset.preview)},500);
  imagePress=press;
 };
 button.onpointermove=event=>{if(imagePress&&event.pointerId===imagePress.pointerId&&Math.hypot(event.clientX-imagePress.x,event.clientY-imagePress.y)>12)cancelImagePress()};
 button.onpointerup=cancelImagePress;button.onpointercancel=cancelImagePress;
 button.oncontextmenu=event=>{if(event.pointerType==='touch'||Date.now()<suppressClickUntil||window.matchMedia('(hover: none)').matches)event.preventDefault()};
 button.querySelector('img').draggable=false;
}
function hideHoverPreview(){const box=$('#hover-preview');if(box)box.hidden=true}
function showHoverPreview(event,key){
 if(event.pointerType!=='mouse'||!window.matchMedia('(hover: hover) and (pointer: fine)').matches||$('#lightbox').open)return;
 const box=$('#hover-preview'),item=itemFor(key);if(!box||!item)return;
 const rect=event.currentTarget.getBoundingClientRect();const width=Math.min(420,window.innerWidth-32),height=Math.min(570,window.innerHeight-120);
 const right=rect.right+18,left=rect.left-width-18;const x=right+width<=window.innerWidth-16?right:left>=16?left:Math.max(16,Math.min(rect.left,window.innerWidth-width-16));
 const y=Math.max(90,Math.min(rect.top+(rect.height-height)/2,window.innerHeight-height-16));
 box.style.width=width+'px';box.style.height=height+'px';box.style.left=x+'px';box.style.top=y+'px';
 box.querySelector('img').src=item.src;box.querySelector('span').textContent=(item.code?item.code+'・':'')+item.name;box.hidden=false;
}
window.addEventListener('scroll',()=>{hideHoverPreview();cancelImagePress()},true);window.addEventListener('resize',()=>{hideHoverPreview();cancelImagePress()});window.addEventListener('blur',()=>{hideHoverPreview();cancelImagePress()});
window.addEventListener('pointerdown',event=>{if(event.pointerType==='touch'&&!event.isPrimary)cancelImagePress()},true);
window.addEventListener('pagehide',cancelImagePress);
function itemFor(key){return D.items.find(i=>i.code===key)||D.styles.find(i=>i.name===key)}
function pick(key){const i=itemFor(key);if(i.code){chosen.has(key)?chosen.delete(key):chosen.add(key)}else background=background===key?'':key;renderGallery();updateSummary();if($('#lightbox').open)updatePreviewButton();toast((i.code?chosen.has(key):background===key)?'已加入靈感清單':'已移除選擇')}
function openPreview(key){hideHoverPreview();preview=key;const i=itemFor(key);$('#preview-image').src=i.src;$('#preview-image').alt=`${i.code||''} ${i.name}`;$('#preview-category').textContent=i.group||'背景風格';$('#preview-name').textContent=`${i.code||''} ${i.name}`;updatePreviewButton();$('#lightbox').showModal()}
function updatePreviewButton(){const active=chosen.has(preview)||background===preview;$('#preview-pick').textContent=active?'✓ 已選擇・點此移除':'加入靈感清單 ＋'}
function formChoiceLabel(item){
 if(item.code.startsWith('CP'))return `${item.name}（${item.code}）`;
 if(/^D0[1-5]$/.test(item.code))return `單人 DM 造型 ${Number(item.code.slice(1))}（${item.code}）`;
 return `${item.group}｜${item.name}（${item.code}）`;
}
function formUrl(){
 const u=new URL('https://docs.google.com/forms/d/e/1FAIpQLSeHZr-BkCXscHSn5ssIAI1oax43mQj7tTqXwYjOsgxZ--TGYg/viewform');
 u.searchParams.set('usp','pp_url');
 for(const code of chosen){
  const item=D.items.find(i=>i.code===code);if(!item)continue;
  const field=code.startsWith('CP')?'entry.1801032439':/^D0[1-5]$/.test(code)?'entry.590252626':'entry.251262951';
  u.searchParams.append(field,formChoiceLabel(item));
 }
 if(background)u.searchParams.set('entry.906103220',background);
 return u.href;
}
function updateSummary(){
 saveSelection();if($('#selected-count'))$('#selected-count').textContent=chosen.size+(background?1:0);
 const selections=$('#selections');if(selections){
  selections.replaceChildren();
  const buckets=[['人物角色',[...chosen].filter(c=>!c.startsWith('CP')&&!/^D0/.test(c))],['單人 DM 版型',[...chosen].filter(c=>/^D0/.test(c))],['雙人手帳版型',[...chosen].filter(c=>c.startsWith('CP'))],['背景風格',background?[background]:[]]];
  for(const [title,keys] of buckets){if(!keys.length)continue;const group=document.createElement('div');group.className='selection-group';const heading=document.createElement('h4');heading.textContent=title;group.append(heading);for(const key of keys){const item=itemFor(key);const label=item?.code?`${item.name}（${item.code}）`:key;const button=document.createElement('button');button.textContent=label+' ×';button.setAttribute('aria-label','移除 '+label);button.onclick=()=>pick(key);group.append(button)}selections.append(group)}
  if(!chosen.size&&!background){const p=document.createElement('p');p.className='muted';p.textContent='可到圖庫挑選，也可直接提供自己的圖片或描述想法。';selections.append(p)}
 }
 if($('#line-selected-items'))$('#line-selected-items').textContent=[...[...chosen].map(c=>{const item=itemFor(c);return item?.code?item.name+'（'+c+'）':c}),...(background?['背景：'+background]:[])].join('、');if($('#form-link'))$('#form-link').href=formUrl();if($('#line-selection-note'))$('#line-selection-note').textContent=(chosen.size+(background?1:0))?'已保留您的選圖，按下複製摘要後貼到 LINE。':'尚未選圖也可以直接洽詢，或提供自己的圖片。';
}

function summaryText(){const val=id=>$('#'+id)?.value.trim()||'待討論';return `${window.jiunSubmittedRef?'已送出需求，補充案件 '+window.jiunSubmittedRef+'（請沿用原案件）':'您好，我想詢問視覺設計：'}\n\n【聯絡資料】\n稱呼：${val('customer-name')}\n後續回覆方式：${val('contact-type')}\n聯絡資料：${val('contact')}\n案件編號通知 Email：${$('#receipt-email')?.value.trim()||'尚未提供'}\n契約副本收件 Email：${$('#contract-email')?.value.trim()||'尚未提供，確認委託時補充'}\n\n【設計需求】\n製作用途：${val('need')}\n數量／頁數：${val('quantity')}\n平台與尺寸：${val('platform')}\n主題與內容：${val('content')}\n人物／版型：${[...chosen].map(c=>{const item=itemFor(c);return item?.code?`${item.name}（${c}）`:c}).join('、')||'待討論／可不放人物'}\n背景風格：${background||'待討論'}\n自備素材／參考圖／QR 網址：${val('materials')}\n\n【時程與費用】\n預算範圍：${val('budget')}\n希望完成日期：${val('deadline')}\n付款次數偏好：${$('#payment-count')?.value?$('#payment-count').value+' 次（待雙方確認）':'待討論'}\n\n【報帳與憑證】\n委託對象：${val('payer-type')}\n公司／機關名稱：${$('#payer-name')?.value.trim()||'未提供／不適用'}\n憑證需求：${val('receipt-need')}\n\n【確認事項】\n目前個人接案，不提供統一發票；勞務報酬單或其他憑證另行確認。\n${$('#consent')?.checked?'我同意小柚使用上述資料，聯絡並處理本次設計需求。':'資料使用同意尚待確認。'}\n本次為需求詢問，正式報價、交期及委託條件另由雙方確認。`}
$$('[data-service]').forEach(b=>b.onclick=()=>{$$('[data-service]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderServices(b.dataset.service)});
if($('#gallery-grid')){
 const page=document.body.dataset.page;mode=page==='styles'?'styles':page==='templates'?'templates':'characters';category=categoryNames[mode][0];view='全部';
 $('#reset-gallery').onclick=()=>{$('#search').value='';renderGallery()};$('#search').oninput=()=>{hideHoverPreview();renderGallery()};renderFilters();renderGallery();
}
if($('#preview-pick'))$('#preview-pick').onclick=()=>pick(preview);
if($('#close-lightbox'))$('#close-lightbox').onclick=()=>$('#lightbox').close();
if($('#lightbox'))$('#lightbox').onclick=e=>{if(e.target===$('#lightbox')){const r=$('#lightbox').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#lightbox').close()}};
if($('#clear'))$('#clear').onclick=()=>{chosen.clear();background='';updateSummary();renderGallery();toast('已清空角色與背景選擇')};
function lineFormReady(){const form=$('#brief-form');if(form&&!form.reportValidity()){const bad=form.querySelector(':invalid');bad?.scrollIntoView({block:'center',behavior:'smooth'});return false}return true}
if($('#preview-line-summary'))$('#preview-line-summary').onclick=()=>{const preview=$('#line-summary-preview');preview.hidden=false;preview.value=summaryText()};
if($('#copy'))$('#copy').onclick=async()=>{if(!lineFormReady())return;const summary=summaryText();try{await navigator.clipboard.writeText(summary);toast('完整需求已複製，請貼到官方 LINE 傳送')}catch{$('#fallback-text').value=summary;$('#copy-fallback').showModal();$('#fallback-text').select()}};
if($('#close-copy'))$('#close-copy').onclick=()=>$('#copy-fallback').close();
if($('.menubtn'))$('.menubtn').onclick=()=>{const open=$('.menubtn').getAttribute('aria-expanded')!=='true';$('.menubtn').setAttribute('aria-expanded',String(open));$('#nav').classList.toggle('open',open)};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('.menubtn').setAttribute('aria-expanded','false')});
if($('#need'))$('#need').innerHTML+=D.prices.map(p=>`<option>${p[0]}</option>`).join('');
if($('#faq-list'))$('#faq-list').innerHTML=D.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
if($('#brief-form')){
 const ids=['customer-name','contact-type','contact','need','quantity','platform','content','budget','deadline','materials','payment-count','payer-type','receipt-need','payer-name','contract-email'];
 try{const draft=JSON.parse(sessionStorage.getItem('jiun.brief.v1')||'{}');for(const id of ids)if(typeof draft[id]==='string')$('#'+id).value=draft[id]}catch{}
 const service=new URLSearchParams(location.search).get('service');if(service!==null){const id=D.legacyServiceIds[service]||service;const index=D.serviceIds.indexOf(id);if(index>=0)$('#need').value=D.prices[index][0]}
 const persist=()=>{try{const draft={};for(const id of ids)draft[id]=$('#'+id).value;sessionStorage.setItem('jiun.brief.v1',JSON.stringify(draft))}catch{}};
 $('#brief-form').addEventListener('input',()=>{persist();const preview=$('#line-summary-preview');if(preview&&!preview.hidden)preview.value=summaryText()});$('#brief-form').addEventListener('change',persist);window.addEventListener('pagehide',persist);
}
window.addEventListener('pageshow',()=>{try{const stored=JSON.parse(sessionStorage.getItem('jiun.selection.v1')||'{}');chosen.clear();for(const c of stored.selected||[])if(D.items.some(i=>i.code===c))chosen.add(c);background=D.styles.some(i=>i.name===stored.background)?stored.background:''}catch{}updateSummary();renderGallery()});
renderServices();updateSummary();
if(document.body.dataset.page==='home'){
 const routes={'#services':'/jiun-visual-design/services/','#gallery':'/jiun-visual-design/characters/','#styles':'/jiun-visual-design/backgrounds/','#process':'/jiun-visual-design/process/','#faq':'/jiun-visual-design/faq/','#brief':'/jiun-visual-design/brief/'};if(routes[location.hash])location.replace(routes[location.hash]);
}
