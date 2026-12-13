(()=>{'use strict';
  const form=document.querySelector('#brief-form');
  if(!form)return;
  form.addEventListener('submit',event=>event.preventDefault());
  const inputs=[...document.querySelectorAll('input[name="inquiry-channel"]')];
  function choose(value){
    if(!['website','google','line'].includes(value))value='google';
    window.jiunInquiryChannel=value;
    inputs.forEach(input=>input.checked=input.value===value);
    document.querySelectorAll('[data-channel-panel]').forEach(panel=>{
      panel.hidden=panel.dataset.channelPanel==='details'?value!=='line':panel.dataset.channelPanel!==value;
    });
    document.querySelector('[data-channel-layout]').hidden=value==='google';
    document.querySelector('#material-upload')?.setAttribute('hidden','');
    const lineHelp=document.querySelector('#material-line-help');if(lineHelp)lineHelp.hidden=value!=='line';
    const receipt=document.querySelector('#receipt-email');if(receipt)receipt.required=false;
    const note=document.querySelector('#contact-channel-note');if(note)note.textContent='以下內容用於整理需求摘要。複製後，請自行貼到官方 LINE 傳送。';
    const status=document.querySelector('#channel-status');if(status)status.textContent=({website:'請複製靈感清單，再開啟專用委託表單填寫。',google:'已選圖會帶入 Google 表單；請在 Google 表單按下送出。',line:'請填寫需求，複製摘要後貼到官方 LINE。'})[value];
  }
  inputs.forEach(input=>input.addEventListener('change',()=>choose(input.value)));
  choose('google');
  const contact=document.querySelector('#contact'),type=document.querySelector('#contact-type');
  function updateContact(){contact.type=type.value==='Email'?'email':type.value==='電話'?'tel':'text';}
  type.addEventListener('change',updateContact);updateContact();
  const service=new URLSearchParams(location.search).get('service');
  if(service){const url=new URL(document.querySelector('#hosted-inquiry').href);url.searchParams.set('service',service);document.querySelector('#hosted-inquiry').href=url.href;}
  document.querySelector('#copy-inspiration').addEventListener('click',async()=>{
    const selections=document.querySelector('#selections');
    const summary=[...selections.querySelectorAll('.selection-group')].map(group=>group.textContent.replaceAll(' ×','')).join('\n')||'尚未選圖，可於表單描述需求。';
    try{await navigator.clipboard.writeText(summary);document.querySelector('#inspiration-status').textContent='靈感清單已複製，請貼到委託表單的自備素材／參考圖欄位。';}
    catch{document.querySelector('#fallback-text').value=summary;document.querySelector('#copy-fallback').showModal();document.querySelector('#fallback-text').select();}
  });
})();
