import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'00-信息图形设计链路/内容清单.json'),'utf8'));
const browser=process.env.COURSE_BROWSER??'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
if(!fs.existsSync(browser))throw new Error('Set COURSE_BROWSER to a local Chromium/Edge executable');
fs.mkdirSync(path.join(root,'tmp'),{recursive:true});
const profile=fs.mkdtempSync(path.join(root,'tmp/course-render-'));
const child=spawn(browser,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let ws,next=1;const pending=new Map(),events=new Map();
try{
 const active=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<150&&!fs.existsSync(active);i++)await pause(100);
 if(!fs.existsSync(active))throw new Error('Browser did not open debugging endpoint');
 const [port,wsPath]=fs.readFileSync(active,'utf8').trim().split(/\r?\n/);
 ws=new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=pending.get(m.id);if(q){pending.delete(m.id);m.error?q.reject(new Error(m.error.message)):q.resolve(m.result);}}else if(m.method){const key=(m.sessionId??'')+':'+m.method;const q=events.get(key);if(q){events.delete(key);q();}}};
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=next++;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
 const target=await send('Target.createTarget',{url:'about:blank'}),attach=await send('Target.attachToTarget',{targetId:target.targetId,flatten:true}),session=attach.sessionId;
 await send('Page.enable',{},session);await send('Emulation.setDeviceMetricsOverride',{width:1000,height:680,deviceScaleFactor:1,mobile:false},session);
 const capture=async(url,out,width=1000,height=680)=>{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false},session);
  let timeout;const loaded=new Promise(resolve=>{events.set(session+':Page.loadEventFired',resolve);timeout=setTimeout(resolve,20000);});
  await send('Page.navigate',{url},session);await loaded;clearTimeout(timeout);
  const ready=await send('Runtime.evaluate',{expression:'document.fonts.ready.then(()=>true)',awaitPromise:true,returnByValue:true},session);
  if(ready.exceptionDetails)throw new Error('Font loading failed');
  await pause(60);
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false},session);
  fs.writeFileSync(out,Buffer.from(shot.data,'base64'));
 };
 const selected=process.argv[2]?manifest.assets.filter(a=>a.path.includes(process.argv[2])):manifest.assets;
 for(const[a,i]of selected.map((a,i)=>[a,i])){await capture(pathToFileURL(path.join(root,a.path)).href,path.join(root,a.png));console.log(`${i+1}/${selected.length} ${a.png}`);}
 // Contact sheets are review artifacts, kept out of the published knowledge base.
 for(let page=0;page<Math.ceil(manifest.assets.length/12);page++){
  const subset=manifest.assets.slice(page*12,page*12+12);
  const html='<!doctype html><meta charset="utf-8"><style>body{margin:0;background:white;display:grid;grid-template-columns:repeat(3,500px)}figure{margin:0;height:370px}img{width:500px;height:340px}figcaption{font:14px sans-serif;padding:2px}</style>'+subset.map(a=>`<figure><img src="${pathToFileURL(path.join(root,a.png)).href}"><figcaption>${a.path.split('/').at(-1)}</figcaption></figure>`).join('');
  const file=path.join(root,`tmp/course-contact-${page+1}.html`);fs.writeFileSync(file,html);await capture(pathToFileURL(file).href,path.join(root,`tmp/course-contact-${page+1}.png`),1500,Math.ceil(subset.length/3)*370);
 }
 for(const a of selected){
  a.png_sha256=createHash('sha256').update(fs.readFileSync(path.join(root,a.png))).digest('hex');
  a.png_source_sha256=createHash('sha256').update(fs.readFileSync(path.join(root,a.path))).digest('hex');
 }
 fs.writeFileSync(path.join(root,'00-信息图形设计链路/内容清单.json'),JSON.stringify(manifest,null,2)+'\n');
 await send('Browser.close');console.log('Rendered assets and contact sheets.');
}finally{ws?.close();if(child.exitCode===null)child.kill();}
