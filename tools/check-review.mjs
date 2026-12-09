import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { tags,tagPath } from './course-data.mjs';
const root=path.resolve(import.meta.dirname,'..'),errors=[];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>['.git','tmp','output','node_modules','90-历史版本'].includes(e.name)?[]:e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root),md=files.filter(p=>p.endsWith('.md'));let links=0;
for(const file of md){const body=fs.readFileSync(file,'utf8');for(const m of body.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)){const target=m[1].replace(/^<|>$/g,'');if(/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith('#'))continue;let plain;try{plain=decodeURIComponent(target.split('#')[0]);}catch{errors.push('Malformed URL '+target);continue;}links++;if(!fs.existsSync(path.resolve(path.dirname(file),plain)))errors.push(path.relative(root,file)+' -> '+target);}}
const defs=files.filter(p=>path.dirname(p)===path.join(root,'01-信息图形数据逻辑')&&/0[1-5]-/.test(path.basename(p)));
if(defs.length!==5)errors.push('Expected five numbered definitions');
for(const f of defs){const text=fs.readFileSync(f,'utf8');for(const c of 'ABCDE')if(!text.includes('## '+c+' '))errors.push(path.basename(f)+' missing '+c);if(/!\[/.test(text))errors.push('01 cannot store case images');}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'00-信息图形设计链路/内容清单.json'),'utf8'));
const requireFile=(dir,f)=>{if(!fs.existsSync(path.join(root,dir,f)))errors.push(dir+' missing '+f);};
const actualTags=fs.readdirSync(path.join(root,'02-信息图形类型案例'),{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort();
if(JSON.stringify(actualTags)!==JSON.stringify(tags.map(t=>t.join('-'))))errors.push('02 must contain exactly the 17 teacher tags');
for(const tag of tags){const subset=manifest.infographics.filter(c=>c.tag===tag[0]),dir=tagPath(tag[0]);if(subset.length!==2)errors.push(tag[0]+' needs exactly 2 cases');const disk=fs.readdirSync(path.join(root,dir,'案例'),{withFileTypes:true}).filter(e=>e.isDirectory());if(disk.length!==2)errors.push(tag[0]+' has duplicate or missing case directories');requireFile(dir,'00-标签说明.md');}
const required=['00-案例概览与原图来源.md','01-基础逻辑分析.md','02-基础数据集.md','02-基础数据集.csv','03-统计图形分析.md','04-视觉编码分析.md','05-视觉叙事分析.md','08-信息轮盘测定.md'];
for(const c of manifest.infographics){for(const f of required)requireFile(c.path,f);if(fs.readdirSync(path.join(root,c.path),{withFileTypes:true}).some(e=>e.isDirectory()))errors.push('Case is not flat '+c.id);}
if(manifest.infographics.length!==34||manifest.isotype.length!==5||manifest.gestalt.length!==24)errors.push('Case quotas are 34 / 5 / 24');
for(const c of manifest.isotype)for(const f of ['00-案例概览与馆藏来源.md','01-信息转译与基础逻辑分析.md','02-统计数据与单位换算.md','02-统计数据集.csv','03-图符词汇与造型语法拆解.md','03-图符语义字典.csv'])requireFile(c.path,f);
const ruleFiles=fs.readdirSync(path.join(root,'05-Gestalt视觉组织原则/01-规则库')).filter(p=>/^G\d\d-.*\.md$/.test(p));if(ruleFiles.length!==12)errors.push('Expected 12 canonical rules');
for(const id of Array.from({length:12},(_,i)=>'G'+String(i+1).padStart(2,'0')))if(manifest.gestalt.filter(c=>c.rule===id).length!==2)errors.push(id+' needs 2 independent cases');
for(const c of manifest.gestalt){for(const f of ['00-案例概览与来源.md','01-视知觉分组与错觉同构分析.md'])requireFile(c.path,f);if(c.dynamic)requireFile(c.path,'动态演示.html');}
for(const a of manifest.assets){requireFile('',a.path);requireFile('',a.png);if(fs.existsSync(path.join(root,a.png))){const b=fs.readFileSync(path.join(root,a.png));if(b.readUInt32BE(16)!==1000||b.readUInt32BE(20)!==680)errors.push('Unexpected PNG dimensions '+a.png);if(a.png_sha256!==crypto.createHash('sha256').update(b).digest('hex'))errors.push('PNG hash missing/stale '+a.png);const sourceHash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,a.path))).digest('hex');if(sourceHash!==a.source_sha256||sourceHash!==a.png_source_sha256)errors.push('PNG needs rendering from current SVG '+a.path);}}
const preservation=JSON.parse(fs.readFileSync(path.join(root,'90-历史版本/保留清单.json'),'utf8'));
for(const old of preservation.files){if(!fs.existsSync(path.join(root,old.archive_path))||crypto.createHash('sha256').update(fs.readFileSync(path.join(root,old.archive_path))).digest('hex')!==old.sha256)errors.push('Original snapshot altered '+old.original_path);}
for(const module of ['00-信息图形设计链路','01-信息图形数据逻辑','02-信息图形类型案例','03-ISOTYPE信息图','04-统计图形分析','05-Gestalt视觉组织原则','06-通用视觉风格克隆系统','07-信息轮盘测定','08-视觉编码与设计系统','09-视觉叙事与隐喻架构','99-信息图形设计项目'])if(!fs.existsSync(path.join(root,module)))errors.push('Missing module '+module);
const report={markdownFiles:md.length,localLinks:links,definitions:defs.length,caseTags:actualTags.length,infographicCases:manifest.infographics.length,isotypeCases:manifest.isotype.length,gestaltRules:ruleFiles.length,gestaltCases:manifest.gestalt.length,renderedAssets:manifest.assets.length,preservedOriginalFiles:preservation.files.length,errors};
console.log(JSON.stringify(report,null,2));if(errors.length)process.exitCode=1;
