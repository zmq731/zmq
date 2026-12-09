import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=JSON.parse(read('00-信息图形设计链路/内容清单.json'));
// RFC4180-style decoder: all rows must have the same number of atomic cells.
function csv(text){let row=[],rows=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if(c==='\n'&&!quoted){row.push(cell.replace(/\r$/,''));if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=c;}if(cell||row.length){row.push(cell);rows.push(row);}assert.equal(quoted,false,'Unclosed CSV quote');const keys=rows.shift();for(const r of rows)assert.equal(r.length,keys.length,'CSV column mismatch');return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]])));}

test('all requested case quotas use unique canonical dossiers and primary logic values',()=>{
 assert.equal(manifest.infographics.length,34);assert.equal(manifest.isotype.length,5);assert.equal(manifest.gestalt.length,24);
 const all=[...manifest.infographics,...manifest.isotype,...manifest.gestalt];
 assert.equal(new Set(all.map(c=>c.id)).size,63);assert.equal(new Set(all.map(c=>c.path)).size,63);
 for(const c of manifest.infographics)assert.ok(['编年型','层级型','编目型','字母表型','地理图型'].includes(c.primary_logic));
});

test('168 original files remain byte-identical, including original cases and style assets',()=>{
 const p=JSON.parse(read('90-历史版本/保留清单.json'));assert.equal(p.files.length,168);assert.equal(p.base_commit,'9200e2a0d2ca92a869b2e16279640c7526fdfc5e');
 for(const f of p.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f.archive_path))).digest('hex'),f.sha256,f.original_path);
 const legacy=manifest.infographics.filter(c=>c.kind==='既有公开案例升级');assert.equal(legacy.length,4);
 for(const c of legacy)for(const file of ['分析.md','原图来源.md','基础数据摘录与字典.md'])assert.ok(fs.existsSync(path.join(root,c.path,file)));
});

test('infographic CSV files are well formed, have unique record IDs and match declared record counts',()=>{
 for(const c of manifest.infographics){const rows=csv(read(c.path+'/02-基础数据集.csv'));assert.equal(rows.length,c.rows,c.id);assert.equal(new Set(rows.map(r=>r.record_id)).size,rows.length,c.id);for(const r of rows)if(r.value!==undefined)assert.ok(Number.isFinite(Number(r.value)));}
});

test('historical partial extracts retain their known values and do not invent complete source tables',()=>{
 const get=id=>manifest.infographics.find(c=>c.id===id);
 assert.deepEqual(csv(read(get('01-CASE-0001').path+'/02-基础数据集.csv')).map(r=>Number(r.value)),[353,55,22]);
 assert.deepEqual(csv(read(get('01-CASE-0002').path+'/02-基础数据集.csv')).map(r=>r.label),['Kowno','Wilna','Smolensk','Moscou']);
 const marriage=csv(read(manifest.isotype[0].path+'/02-统计数据集.csv'));assert.equal(marriage.length,4);assert.equal(marriage[0].raw_value,undefined);assert.ok(marriage.every(r=>Number(r.symbol_unit)===100000));
});

test('ISOTYPE values reproduce exact full/half symbol counts and half-person clipping is truly half width',()=>{
 for(const c of manifest.isotype.slice(1)){const rows=csv(read(c.path+'/02-统计数据集.csv'));for(const r of rows){assert.equal(Number(r.raw_value)/Number(r.symbol_unit),Number(r.displayed_symbols));assert.equal(Number(r.displayed_symbols)*2%1,0);}}
 const svg=read(manifest.isotype[1].path+'/'+manifest.isotype[1].title+'.svg');assert.match(svg,/<rect width="14" height="60"/);assert.equal((svg.match(/clip-path="url\(#clip-2-/g)||[]).length,3);
});

test('process edges have valid endpoints, explicit directions and a real feedback path',()=>{
 for(const c of manifest.infographics.filter(c=>c.tag==='05')){const rows=csv(read(c.path+'/02-基础数据集.csv')),edges=csv(read(c.path+'/02-流程关系.csv')),ids=new Set(rows.map(r=>r.record_id));for(const e of edges)assert.ok(ids.has(e.source_id)&&ids.has(e.target_id));assert.ok(edges.some(e=>e.source_id==='N4'&&['N1','N2'].includes(e.target_id)));const svg=read(c.path+'/'+c.title+'.svg');assert.equal((svg.match(/marker-end=/g)||[]).length,edges.length);}
});

test('independent numerical conclusions and synthetic word counts agree with stored data',()=>{
 const bar=manifest.infographics.find(c=>c.id==='10-CASE-0001');const values=csv(read(bar.path+'/02-基础数据集.csv')).map(r=>Number(r.value));assert.equal(values.reduce((a,b)=>a+b,0),250);assert.equal(Math.max(...values),70);
 const seats=manifest.infographics.find(c=>c.id==='10-CASE-0002');assert.equal(csv(read(seats.path+'/02-基础数据集.csv')).reduce((n,r)=>n+Number(r.value),0),84);
 for(const c of manifest.infographics.filter(c=>c.tag==='17')){const frequencies=csv(read(c.path+'/02-基础数据集.csv'));const tokens=read(c.path+'/02-合成语料.txt').trim().split(/\s+/);for(const r of frequencies)assert.equal(tokens.filter(t=>t===r.label).length,Number(r.value));}
});

test('each Gestalt type has two structurally different stimuli; dynamic principles provide real CSS animation and pause controls',()=>{
 for(let i=1;i<=12;i++){const id='G'+String(i).padStart(2,'0'),pair=manifest.gestalt.filter(c=>c.rule===id);assert.equal(pair.length,2);const geometry=pair.map(c=>read(c.path+'/'+c.title+'.svg').replace(/<title>[\s\S]*?<\/title>|<text\b[\s\S]*?<\/text>/g,''));assert.notEqual(geometry[0],geometry[1],id);}
 const dynamics=manifest.gestalt.filter(c=>c.dynamic);assert.equal(dynamics.length,4);for(const c of dynamics){const h=read(c.path+'/动态演示.html');assert.match(h,/@keyframes/);assert.match(h,/animation-play-state:paused/);assert.match(h,/prefers-reduced-motion/);assert.match(h,/onclick=/);assert.match(h,/5s ease-in-out/);}
});

test('all 58 visual assets have reproducible SVG source and nonempty PNG previews matching manifest hashes',()=>{
 assert.equal(manifest.assets.length,58);for(const a of manifest.assets){const source=read(a.path);assert.match(source,/<svg\b/);assert.equal(crypto.createHash('sha256').update(source).digest('hex'),a.png_source_sha256);const png=fs.readFileSync(path.join(root,a.png));assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(png.readUInt32BE(16),1000);assert.equal(png.readUInt32BE(20),680);assert.equal(crypto.createHash('sha256').update(png).digest('hex'),a.png_sha256);assert.ok(png.length>5000);}
});

test('full repository passes current structure, link and preservation review',()=>{
 const result=spawnSync(process.execPath,[path.join(root,'tools/check-review.mjs')],{cwd:root,encoding:'utf8'});assert.equal(result.status,0,result.stdout+result.stderr);assert.deepEqual(JSON.parse(result.stdout).errors,[]);
});
