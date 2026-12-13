import {readFile,writeFile,mkdir,readdir,rm,copyFile} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';

const root=resolve(import.meta.dirname,'..');
const source=join(root,'site'), output=join(root,'docs');
const base='/jiun-visual-design/';
const origin='https://cjc55tmcsr-beep.github.io';
const backend='https://jiun-design-guide-renewal.dvngnt4tzv.chatgpt.site';
const pages=(await readdir(source)).filter(n=>n.endsWith('.html')).map(n=>n.slice(0,-5));
function pathFor(path){
  if(path.startsWith('/assets/'))return backend+path;
  if(path==='/')return base;
  const [name]=path.slice(1).split(/[?#]/);
  const route=name.replace(/\.html$/,'');
  if(pages.includes(route))return base+(route==='index'?'':route+'/')+path.slice(1+name.length);
  return base+path.slice(1);
}
function rewrite(text){
  text=text.replaceAll(backend,origin+base.slice(0,-1));
  text=text.replace(/(["'`])(\/(?!\/)[^"'`\s<>]*)\1/g,(_,quote,path)=>quote+pathFor(path)+quote);
  text=text.replaceAll(origin+base+'assets/',backend+'/assets/');
  for(const name of pages.filter(n=>n!=='index'))text=text.replaceAll(origin+base+name+'"',origin+base+name+'/"');
  return text;
}
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
async function build(dir,relative=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const rel=join(relative,entry.name), input=join(dir,entry.name);
    if(entry.isDirectory()){await build(input,rel);continue;}
    if(['submission.js','inquiry-channels.js','material-images.js','globe.svg','file.svg','window.svg'].includes(rel))continue;
    let target=join(output,rel);
    if(extname(rel)==='.html'&&rel!=='index.html')target=join(output,rel.slice(0,-5),'index.html');
    await mkdir(resolve(target,'..'),{recursive:true});
    if(!['.html','.js','.json','.webmanifest','.css','.xml','.txt','.svg'].includes(extname(rel))){await copyFile(input,target);continue;}
    let text=rewrite(await readFile(input,'utf8'));
    if(rel==='brief.html'){
      text=text.replace(/<script[^>]+src="[^"]*\/(?:submission|inquiry-channels|material-images)\.js"[^>]*><\/script>/g,'');
      text=text.replace('已選擇的角色、版型與背景會帶入下方清單；送出後取得案件編號。','選圖可帶入 Google 表單，或整理成 LINE 需求摘要；也可開啟網站委託表單。');
      text=text.replace('<strong>網站填寫</strong><small>直接送出，取得案件編號</small>','<strong>網站委託</strong><small>開啟專用表單填寫</small>');
      text=text.replace(/<h3>確認內容後送出<\/h3>.*?<p class="micro">價格、工作範圍與交期均以雙方確認為準。<\/p>/s,
        `<h3>開啟網站委託表單</h3><p>先複製上方靈感清單，再開啟表單填寫需求。請將清單貼到表單的自備素材／參考圖欄位；填寫送出後會取得案件編號。</p><button class="outline full" id="copy-inspiration" type="button">複製靈感清單</button><p id="inspiration-status" role="status"></p><a class="btn full" id="hosted-inquiry" href="${backend}/brief" target="_blank" rel="noopener">開啟委託表單</a><p class="micro">表單會在另一頁開啟；價格、工作範圍與交期均以雙方確認為準。</p>`);
      text=text.replace('案件編號通知 Email（網站送出必填）','案件通知 Email（可選填）');
      text=text.replace('網站需求送出後，案件編號會顯示於畫面，並排入 Email 通知。LINE 洽詢請將摘要傳送後，等候小柚確認受理。','LINE 洽詢請將摘要傳送後，等候小柚確認受理。');
      text=text.replace(/<dialog id="submitted-dialog">.*?<\/dialog>/s,'');
      text=text.replace('</body>',`<script src="${base}pages-inquiry.js" defer></script></body>`);
    }
    if(rel==='app.webmanifest'){
      const manifest=JSON.parse(text);manifest.id=base;manifest.start_url=base;manifest.scope=base;text=JSON.stringify(manifest,null,2);
    }
    await writeFile(target,text);
  }
}
await build(source);
await writeFile(join(output,'.nojekyll'),'');
console.log('Built GitHub Pages site at docs/');
