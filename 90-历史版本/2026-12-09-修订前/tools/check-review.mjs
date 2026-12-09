import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>['.git','tmp','output','node_modules'].includes(e.name)?[]:e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root),md=files.filter(p=>p.endsWith('.md')),errors=[];
let links=0;
for(const file of md){const body=fs.readFileSync(file,'utf8');for(const m of body.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)){const target=m[1].replace(/^<|>$/g,'');if(/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith('#'))continue;const plain=decodeURIComponent(target.split('#')[0]);links++;if(!fs.existsSync(path.resolve(path.dirname(file),plain)))errors.push(path.relative(root,file)+' -> '+target);}}
const defs=files.filter(p=>path.dirname(p)===path.join(root,'01-信息图形数据逻辑'));
if(defs.length!==5||defs.some(p=>!p.endsWith('.md')))errors.push('01 must contain exactly five Markdown documents.');
for(const f of defs){const t=fs.readFileSync(f,'utf8');for(const c of 'ABCDE')if(!t.includes('## '+c+' '))errors.push(path.basename(f)+' missing '+c);if(/!\[/.test(t))errors.push('01 contains image markup.');}
const rules=md.filter(p=>/G\d\d-/.test(path.basename(p)));
if(rules.length!==12)errors.push('Expected 12 Gestalt rule documents.');
const stages=fs.readdirSync(path.join(root,'05-XXX主题信息图形设计'),{withFileTypes:true}).filter(e=>e.isDirectory());
if(stages.length!==8)errors.push('Expected eight theme stages.');
const sourceFiles=files.filter(p=>p.endsWith('基础数据摘录与字典.md'));
if(sourceFiles.length!==5)errors.push('Expected five case excerpts.');
const expectedTags=['01-混合型-Mixed-Charts','02-文字型列表型-Informational-List','03-时间轴型-Timeline','04-示意图型-How-to','05-流程图型-Process','06-比较型-Comparison','07-地标型-Location','08-图片式-Photo-graphic','09-层级表现型-Hierarchical','10-单一图表型-Single-Chart','11-文字可视化-Visualized-Text','12-解剖型-Anatomical','13-视觉简历-Visual-Resume','14-手稿型-Hand-drawn','15-编年编目复合型-Hybrid','16-三维型-3D','17-词云信息图-Word-Cloud','18-ISOTYPE-基础图形设计方法'];
const tagRoot=path.join(root,'02-信息图形类型案例');
const actualTags=fs.readdirSync(tagRoot,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort();
if(JSON.stringify(actualTags)!==JSON.stringify(expectedTags))errors.push('02 must contain exactly the 18 course tag folders.');
for(const tag of expectedTags){for(const file of ['说明.md','案例/README.md'])if(!fs.existsSync(path.join(tagRoot,tag,file)))errors.push(tag+' missing '+file);}
const caseDirs=files.filter(p=>path.basename(p)==='分析.md'&&path.dirname(p).includes('CASE-Z'));
if(caseDirs.length!==5)errors.push('Expected five unique case analyses after migration.');
const report={markdownFiles:md.length,localLinks:links,definitions:defs.length,gestaltRules:rules.length,themeStages:stages.length,caseExcerpts:sourceFiles.length,caseTagFolders:actualTags.length,uniqueCaseAnalyses:caseDirs.length,errors};
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exitCode=1;
