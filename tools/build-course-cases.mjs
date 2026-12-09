import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cases, tags, tagPath, isoCases, gestaltRules } from './course-data.mjs';
const root=path.resolve(import.meta.dirname,'..');
const save=(p,text)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,p.endsWith('.md')?text.replace(/[ \t]+$/gm,''):text,'utf8');};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=n=>Number(n.toFixed(3));
const csv=rows=>{const keys=[...new Set(rows.flatMap(Object.keys))];const cell=v=>`"${String(v??'').replaceAll('"','""')}"`;return [keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\n')+'\n';};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const link=(from,to,label)=>`[${label}](${path.relative(path.dirname(from),to).replaceAll('\\','/')})`;
const rect=(x,y,w,h,fill='#E8F0ED',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" ${extra}/>`;
const text=(x,y,t,size=20,fill='#193C42',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(t)}</text>`;
const line=(x,y,a,b,color='#81979B',extra='')=>`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${color}" stroke-width="2" ${extra}/>`;
const dot=(x,y,r=10,fill='#287C80',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const frame=(title,body,subtitle='原创教学案例 · 演示数据 / 非现实调查')=>`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="680" viewBox="0 0 1000 680"><title>${esc(title)}</title><style>text{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-variant-numeric:tabular-nums} .thin{font-weight:400} @media(prefers-reduced-motion:reduce){animate,animateTransform{display:none}}</style><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#537A80"/></marker></defs><rect width="1000" height="680" fill="#F8F7F4"/>${text(48,65,title,30,'#193C42','font-weight="700"')}${text(48,100,subtitle,16,'#60767B')}${body}${line(48,621,950,621,'#D2DDDD')}${text(48,651,'zmq · 信息设计课程研究 / 数值与来源见同目录CSV及分析文档',15,'#60767B')}</svg>`;

function render(c){
 const d=c.data;let s='';
 if(c.render==='list') for(const [i,r] of d.entries()){const x=55+(i%3)*305,y=150+Math.floor(i/3)*190;s+=rect(x,y,280,155)+text(x+18,y+33,r.category,16)+text(x+18,y+75,r.label,27)+text(x+18,y+117,r.rule,20);}
 if(c.render==='timeline') {const times=d.map(r=>Date.parse(r.date)),min=Math.min(...times),max=Math.max(...times);s+=line(70,330,920,330);for(const [i,r] of d.entries()){const x=num(70+(times[i]-min)/(max-min)*850);s+=dot(x,330)+text(x,285+(i%2)*115,r.label,20,'#193C42','text-anchor="middle"')+text(x,260+(i%2)*165,r.date,15,'#60767B','text-anchor="middle"');}}
 if(c.render==='howto') for(const [i,r] of d.entries()){const x=45+i*240,y=175;s+=rect(x,y,220,330)+text(x+17,y+37,`0${i+1}`,18,'#D36A3B')+text(x+17,y+290,r.label,20);if(c.variant==='scan'){s+=rect(x+55,y+75,110,155,'#FFFFFF','stroke="#287C80" stroke-width="3"')+rect(x+70,y+95,80,95,'#E8F0ED');if(i===1)s+=line(x+65,y+142,x+155,y+142,'#D36A3B');if(i===2)s+=text(x+75,y+145,'书名',18);if(i===3)s+=text(x+88,y+155,'✓',44);}else{s+=rect(x+40,y+100,140,95,'#E0BE82','stroke="#806A42" stroke-width="2"');if(i>0)s+=line(x+110,y+100,x+110,y+195,'#806A42','stroke-dasharray="5 5"');if(i>1)s+=rect(x+40,y+100,70,95,'#EBD5AF');if(i===3)s+=text(x+50,y+155,'标签',18);}}
 if(c.render==='process'){
  for(const [a,b,label] of c.edges){
   const f=d.find(r=>r.record_id===a),t=d.find(r=>r.record_id===b),fx=f.x+37.5,fy=f.y+27,tx=t.x+37.5,ty=t.y+27;
   let sx,sy,ex,ey,cx,cy,lx,ly;
   if(f.x===t.x){const sign=ty>fy?1:-1,offset=sign*52;sx=fx+offset;sy=fy+sign*37;ex=tx+offset;ey=ty-sign*37;cx=fx+sign*105;cy=(fy+ty)/2;lx=fx+(sign>0?115:-150);ly=cy;}
   else if(f.y===t.y){const sign=tx>fx?1:-1;sx=fx+sign*87.5;sy=fy;ex=tx-sign*87.5;ey=ty;cx=(sx+ex)/2;cy=fy;lx=cx-15;ly=fy-20;}
   else{const sign=ty>fy?1:-1;sx=fx;sy=fy+sign*37;ex=tx;ey=ty-sign*37;cx=(sx+ex)/2-35;cy=(sy+ey)/2;lx=cx-20;ly=cy-15;}
   s+='<path d="M'+sx+' '+sy+'Q'+cx+' '+cy+' '+ex+' '+ey+'" fill="none" stroke="#537A80" stroke-width="2" marker-end="url(#arr)"/>'+text(lx,ly,label,16);
  }
  for(const r of d)s+=rect(r.x-50,r.y-10,175,74,'#E8F0ED','stroke="#287C80"')+text(r.x+38,r.y+35,r.label,20,'#193C42','text-anchor="middle"');
 }
 if(c.render==='comparison'){const metrics=[...new Set(d.map(r=>r.metric))];for(const [m,metric]of metrics.entries()){const group=d.filter(r=>r.metric===metric),max=Math.max(...group.map(r=>r.value));const y=180+m*195;s+=text(55,y,`${metric}（${group[0].unit}）`,22);for(const[i,r]of group.entries()){const yy=y+30+i*55,w=num(r.value/max*580);s+=text(55,yy+24,r.label,19)+rect(190,yy,w,30,i?'#A9C1BB':'#287C80')+text(800,yy+25,String(r.value),20);}s+=text(190,y+150,`共同零点 0；本面板最大刻度 ${max}`,15,'#60767B');}}
 if(['map','sketchmap'].includes(c.render)){const xmax=Math.max(...d.map(r=>r.x)),ymax=Math.max(...d.map(r=>r.y));const coords=d.map(r=>[110+r.x*Math.min(750/(xmax||1),320/(ymax||1)),190+r.y*Math.min(750/(xmax||1),320/(ymax||1))]);s+=rect(60,145,880,420,'#EEF2E9');for(let i=0;i<coords.length-1;i++)s+=c.render==='sketchmap'?'<path d="M'+coords[i][0]+' '+coords[i][1]+'Q'+((coords[i][0]+coords[i+1][0])/2+15)+' '+((coords[i][1]+coords[i+1][1])/2-12)+' '+coords[i+1][0]+' '+coords[i+1][1]+'" fill="none" stroke="#806A42" stroke-width="2.5" stroke-dasharray="9 4"/>':line(...coords[i],...coords[i+1],'#B9B7A5','stroke-dasharray="7 5"');for(const[i,r]of d.entries()){const[x,y]=coords[i];s+=dot(x,y,12)+text(x+18,y-14,r.label,20)+text(x+18,y+12,`(${r.x}, ${r.y})`,14,'#60767B');}s+=text(70,595,c.render==='map'?'平面演示坐标；非真实地图；距离非步行里程':'概念草图；无真实比例尺',16,'#60767B');}
 if(c.render==='photo'){s+=`<image href="${esc(c.image)}" x="45" y="140" width="530" height="445" preserveAspectRatio="xMidYMid meet"/>`;const r=d[0];s+=text(620,190,r.label,22);for(const[k,v]of Object.entries(r).filter(([k])=>!['record_id','label'].includes(k)).entries())s+=text(620,245+k*65,v[1],20)+text(620,220+k*65,v[0],13,'#60767B');s+=text(620,560,'原照片外链；再编排由本作业制作',14,'#60767B');}
 if(c.render==='tree'){for(const r of d){const p=d.find(p=>p.record_id===r.parent_id);if(p)s+=line(p.x+35,p.y+30,r.x+35,r.y+30);}for(const r of d)s+=rect(r.x-45,r.y-2,160,64)+text(r.x+35,r.y+37,r.label,20,'#193C42','text-anchor="middle"');}
 if(['bars','dots','sketch'].includes(c.render)){const max=Math.max(...d.map(r=>r.value)),scale=640/max;s+=line(210,150,210,535);for(const[i,r]of d.entries()){const y=170+i*70,w=num(r.value*scale);s+=text(55,y+25,r.label,20);if(c.render==='dots')s+=line(210,y+15,210+w,y+15,'#D2DDDD')+dot(210+w,y+15,9);else{s+=rect(210,y,w,32,r.value===max?'#D36A3B':'#287C80');if(c.render==='sketch')s+=text(690,140,'手绘盘点 / 统一标尺',20,'#806A42')+`<path d="M210 ${y+3}Q${210+w/2} ${y-2} ${210+w} ${y+2}" stroke="#193C42" fill="none"/>`;}s+=text(870,y+26,`${r.value}${r.unit}`,18);}s+=text(210,575,`数值轴从0开始；最大 ${max}${d[0].unit}；单位见标签`,16,'#60767B');}
 if(c.render==='textplot'){for(const[i,r]of d.entries()){const y=195+i*120;s+=text(55,y,r.label,22)+text(210,y,Array.from({length:r.value/c.symbol_unit},()=>r.label).join(' '),26)+text(210,y+38,`${r.value}${r.unit} / 每词单元=${c.symbol_unit}${r.unit}`,17,'#60767B');}}
 if(c.render==='anatomy'){
  for(const[i,r]of d.entries()){
   const x=r.x,y=340;
   if(c.title.includes('铅笔')){
    if(i===0)s+=rect(x-30,y-25,58,50,'#287C80')+line(x-10,y-25,x-10,y+25,'#F8F7F4');
    if(i===1)s+=rect(x-55,y-18,155,36,'#A9C1BB','stroke="#287C80" stroke-width="2"')+line(x-40,y,x+85,y,'#F8F7F4');
    if(i===2)s+='<path d="M'+(x-20)+' '+(y-20)+'l18 40 18 -40 18 40 18 -40" fill="none" stroke="#287C80" stroke-width="5"/>';
    if(i===3)s+='<path d="M'+(x-20)+' '+(y-22)+'h45l35 22 -35 22h-45Z" fill="#287C80"/>'+line(x+55,y,x+85,y,'#193C42');
   }else{
    if(i===0)s+='<path d="M'+(x-25)+' '+(y-45)+'h50l40 75h-130Z" fill="#287C80"/>'+line(x-50,y+15,x+50,y+15,'#F8F7F4');
    if(i===1)s+=dot(x+10,y,27,'#A9C1BB')+dot(x+10,y,10,'#287C80');
    if(i===2)s+=rect(x-10,y-65,28,125,'#287C80');
    if(i===3)s+='<ellipse cx="'+(x+10)+'" cy="'+(y+12)+'" rx="68" ry="22" fill="#287C80"/>';
   }
   s+=line(x+10,y-75,x+10,220)+dot(x+10,210,17,'#D36A3B')+text(x+10,216,String(i+1),15,'white','text-anchor="middle"')+text(x+10,175,r.label,20,'#193C42','text-anchor="middle"');
  }
  s+=text(65,515,'部件展开图：外形已简化，空隙为排版距离，不是制造尺寸',20);
 }
 if(c.render==='resume'){s+=rect(40,145,255,440)+text(65,190,'虚构经历档案',24);for(const[i,k]of c.skills.entries())s+=text(65,260+i*65,k,21);for(const[i,r]of d.entries()){const y=180+i*100;s+=dot(350,y,8)+text(380,y+7,r.period,23)+text(500,y+7,r.label,23)+text(500,y+35,r.category,16,'#60767B');if(i<d.length-1)s+=line(350,y+10,350,y+90);}}
 if(c.render==='hybrid'){const periods=[...new Set(d.map(r=>r.period))],labels=[...new Set(d.map(r=>r.label))];for(const[j,p]of periods.entries())s+=text(410+j*260,180,p,25,'#193C42','text-anchor="middle"');for(const[i,label]of labels.entries()){s+=text(70,265+i*105,label,22);for(const[j,p]of periods.entries()){const r=d.find(r=>r.label===label&&r.period===p);s+=rect(300+j*260,215+i*105,220,80,r.value===Math.max(...d.map(x=>x.value))?'#C5DCD3':'#E8F0ED')+text(410+j*260,263+i*105,`${r.value}${r.unit}`,26,'#193C42','text-anchor="middle"');}}}
 if(c.render==='iso3d'){
  if(c.logic==='层级型'){
   const x=340;for(let i=0;i<3;i++){const y=480-i*135;s+='<path d="M'+x+' '+y+'l120 -65 200 65 -120 65Z" fill="#B5D6C9" stroke="#287C80" stroke-width="3"/><path d="M'+x+' '+y+'v16l200 65v-16Z" fill="#287C80"/>'+text(760,y+18,d[i].label,24);}
   s+=line(x,210,x,500,'#537A80')+line(x+320,210,x+320,500,'#537A80')+text(55,130,'三层展架：层级与支撑关系示意；无量值面积编码',21);
  }else{
   for(const[i,r]of d.entries()){const x=160+i*260,y=290+(i%2)*90;s+='<path d="M'+x+' '+y+'l110 -65 110 65 -110 65Z" fill="#B5D6C9" stroke="#287C80" stroke-width="2"/><path d="M'+x+' '+y+'v90l110 65v-90Z" fill="#287C80"/><path d="M'+(x+110)+' '+(y+65)+'l110 -65v90l-110 65Z" fill="#6CA09D"/>'+text(x+110,y+205,r.label,23,'#193C42','text-anchor="middle"');}
   s+=text(55,175,'概念分区；可见面积不编码容量或人数',21);
  }
 }
 if(c.render==='wordcloud'){const positions=[[285,270],[600,245],[320,380],[640,390],[250,485],[655,500]],max=Math.max(...d.map(r=>r.value));for(const[i,r]of d.entries()){const[x,y]=positions[i];s+=text(x,y,r.label,Math.round(20+r.value/max*48),i%2?'#D36A3B':'#287C80','text-anchor="middle"')+text(x,y+29,`${r.value}次`,16,'#60767B','text-anchor="middle"');}}
 return frame(c.title,s,c.kind.includes('公开')?'原始资料来自公开来源 · 分析与再编排由本作业制作':'原创教学案例 · 合成数据 / 非现实调查');
}

const checks={
 编年型:'重排先后或区间会破坏事件/操作依赖；时间/阶段组织决定主要阅读骨架。',
 层级型:'移除父子关系或层级序位会破坏从属含义；仅保留平级清单不足以解释作品。',
 编目型:'取消按对象内容建立的类目会破坏组织，日期、检索键和空间只是辅助或不存在。',
 字母表型:'取消A–Z等约定检索键会破坏已知条目的定位机制；内容分组不足以替代索引。',
 地理图型:'取消位置、方向或空间邻接会失去核心定位信息；表格排序不能代替空间关系。',
};
const ruleRefs={编年型:'01-编年型信息图形概念定义.md',层级型:'02-层级型信息图形概念定义.md',编目型:'03-编目型信息图形概念定义.md',字母表型:'04-字母表型信息图形概念定义.md',地理图型:'05-地理图形信息图形概念定义.md'};
const nar=c=>['timeline','howto','process','resume'].includes(c.render)||c.tag==='03'?'NAR-03':c.logic==='地理图型'?'NAR-02':['bars','dots','comparison','textplot','wordcloud'].includes(c.render)?'NAR-04':'NAR-05';
const palette=[['L1','画布','#F8F7F4'],['L2','文本/参照','#193C42'],['L3','强调','#D36A3B'],['L4','数据/主体','#287C80'],['L5','结构线','#D2DDDD']];
const fonts=[['T1','主标题',30,700],['T2','副标题',16,400],['T3','模块标题',24,700],['T4','大数字',32,700],['T5','数据标签',20,400],['T6','说明正文',18,400],['T7','来源脚注',15,400]];
const styleRules=[
 ['媒介与立场','平面编辑几何，优先准确读数','flat editorial geometry; prioritize accurate readings'],
 ['色彩','暖白底、青色主体、橙色强调；数据语义色优先','warm off-white ground, teal marks, orange accents; preserve semantic data colors'],
 ['光线','无真实投影，以图底对比建立层次','flat lighting without realistic shadows'],
 ['构图','外边距48px，主内容在140–600px高区域','48px margins; primary content in the 140–600px vertical band'],
 ['尺度','同类符号等尺度，定量位置和长度服从CSV','equal-scale equivalent symbols; quantitative positions and lengths follow CSV'],
 ['线质','2px结构线，清晰几何轮廓','2px structural lines and clear geometric contours'],
 ['边缘','硬边；不用模糊消融关键轮廓','hard edges; do not blur essential contours'],
 ['完成度','主数据与必要标签完整，周边从简','finish primary data and required labels; simplify periphery'],
 ['肌理','常规样例不加颗粒；手稿例仅轻微路径扰动','no grain for standard examples; slight path irregularity only in sketches'],
 ['主体与环境','模块分组，背景不引入新内容','group into modules without importing new background content'],
 ['密度','依记录数排布，保留标签避让空间','adapt to record count while preserving label clearance'],
 ['锚点','标题与主数据，不用装饰抢读数','anchor on the title and principal data rather than decoration'],
 ['张力','深浅、粗细、留白与信息簇形成对比','contrast light and dark, fine lines and masses, whitespace and data clusters'],
 ['版式字体','Microsoft YaHei或Noto Sans CJK SC回退；数值启用等宽数字','Microsoft YaHei with Noto Sans CJK SC fallback; tabular numerals'],
 ['几何约束','符号形态一致；不修改数据长度和面积映射','consistent symbols; preserve quantitative length and area mappings'],
 ['防跑偏','禁止伪数据、乱码、图例缺失和无依据3D夸张','no invented data, garbled text, missing legends or unjustified 3D exaggeration'],
];
const wheelAxes=[['抽象','模拟'],['实用','修饰'],['致密','稀疏'],['多维','一维'],['创新','通用'],['简洁','冗余']];
const oldAssetManifest=fs.existsSync(path.join(root,'00-信息图形设计链路/内容清单.json'))?JSON.parse(fs.readFileSync(path.join(root,'00-信息图形设计链路/内容清单.json'),'utf8')):{assets:[]};
const manifest={version:'2026-12-09-v2',reference_commit:'013bf1dfa7b057f674afe559116db695df2c7d24',infographics:[],isotype:[],gestalt:[],assets:[]};
function registerAsset(a){
 a.source_sha256=sha(fs.readFileSync(path.join(root,a.path)));
 const old=oldAssetManifest.assets.find(x=>x.path===a.path);
 if(old?.source_sha256===a.source_sha256&&old?.png_source_sha256===a.source_sha256&&fs.existsSync(path.join(root,a.png))){a.png_sha256=old.png_sha256;a.png_source_sha256=old.png_source_sha256;}
 manifest.assets.push(a);
}
function encoding(c,dir){
 const legacy=c.render==='legacy',file=dir+'/04-视觉编码分析.md';
 let t=`# ${c.id}｜视觉编码与设计系统\n\n## 上篇：数据→视觉变量\n\n| 字段 | 数据类型 | 通道 | 防伪编码检查 |\n|---|---|---|---|\n`;
 for(const k of Object.keys(c.data[0])){const numeric=typeof c.data[0][k]==='number';let channel=k==='value'?(['bars','sketch'].includes(c.render)?'从零起的条长':c.render==='dots'?'共同坐标上的位置':c.render==='wordcloud'?'字号近似强调＋精确频数':c.render==='textplot'?'等量单元重复':'精确数值标注'):['x','y'].includes(k)?'空间位置':k.includes('date')||k==='period'?'时间位置或列顺序':k==='parent_id'?'从属连线':'文字/类目/关系定位';t+=`| ${k} | ${numeric?'定量（语义见字典）':'名义/文本（日期另解析）'} | ${channel} | ${k==='value'?'量纲分面，保持统一比例尺':'不把文本长度/标号大小当作数值'} |\n`;}
 t+=`\n${c.finding}\n\n## 下篇：字、色、版、图\n\n`;
 if(legacy)t+='**原图工艺边界**：未重新取得可采样原文件或字体源文件，原始精确字体、HEX、线宽与像素比例标记未知。下表是本作业建议的复现参数，不冒充原图像素测量。旧版观察与来源保留在同目录三份旧稿中。\n\n';
 else t+='下表为本作业SVG源码指定的设计参数，可从文件核对；字体为请求家族，实际字形受浏览器可用字体影响。未使用的T3/T4等层级属于备选规范，不声称每图全部出现。\n\n';
 t+='| 层级 | 功能 | 请求字族 | px | 字重 |\n|---|---|---|---|---|\n'+fonts.map(r=>`| ${r[0]} | ${r[1]} | Microsoft YaHei / Noto Sans CJK SC | ${r[2]} | ${r[3]} |`).join('\n');
 t+='\n\n| 层级 | 职能 | HEX | RGB |\n|---|---|---|---|\n'+palette.map(r=>`| ${r[0]} | ${r[1]} | ${r[2]} | ${r[2].slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')} |`).join('\n');
 t+=`\n\n版式：${['process','timeline','howto','resume'].includes(c.render)?'连续路径切分式':c.logic==='地理图型'?'空间主图＋外置标签（不冒充经纬度）':'模块化栅格对照式'}。结构线2px；无方向的归属引线不用箭头，流程方向边才用箭头。正文与图底避免重叠；同类图锁相同比例尺。\n\n## 01—16风格拆分\n\n`;
 t+=styleRules.map(([name,zh,en],i)=>`${String(i+1).padStart(2,'0')} ${name}：${zh}。${legacy?'（复现建议，原图特征见旧稿）':c.render==='photo'?'（再编排的图文层规则，照片自身光影不据此改写）':c.render==='iso3d'&&i===2?'（本例以轴测面明暗模拟体积，无真实光源测量）':''}`).join('\n\n');
 t+='\n\n中文核心句：清晰平面几何、青色数据、橙色克制强调、统一线质、足够留白，图表比例与文案准确优先。\n\nEnglish style line: Flat editorial geometry, teal data marks, restrained orange accents, consistent thin lines and clear negative space; preserve scales, data and exact lettering.\n\nNegative line: No pseudo-data, distorted scales, arbitrary extra labels, illegible lettering or decorative chart distortion.\n\n';
 t+=link(file,'08-视觉编码与设计系统/00-视觉编码总纲与通道决策矩阵.md','回写编码系统')+'；'+link(file,'06-通用视觉风格克隆系统/00-风格系统说明.md','四版风格系统')+'。\n';save(file,t);
}

for(const c of cases){
 c.id=`${c.tag}-CASE-${String(c.n).padStart(4,'0')}`;const dir=`${tagPath(c.tag)}/案例/CASE-${String(c.n).padStart(4,'0')}-${c.title}`;c.path=dir;
 const original=c.render!=='legacy'&&c.render!=='photo';const svgName=c.title+'.svg';let asset;
 if(c.render!=='legacy'){asset=render(c);save(dir+'/'+svgName,asset);registerAsset({path:dir+'/'+svgName,png:dir+'/'+c.title+'.png',category:'infographic'});}
 const overview=dir+'/00-案例概览与原图来源.md';const view=c.render==='legacy'?c.image?`![${c.title}](${c.image})`:`[原PDF资料](${c.source})`:`![${c.title}](./${c.title}.png)

[可编辑SVG源图](./${svgName})`;
 let t=`# ${c.id}｜${c.title}\n\n${view}\n\n| 项目 | 内容 |\n|---|---|\n| 案例性质 | ${c.kind} |\n| 作者/日期 | ${c.author??'本作业独立构造，2026-12-09'} |\n| 唯一主逻辑 | ${c.logic} |\n| 主表现标签 | ${c.tag} ${tags.find(t=>t[0]===c.tag)[1]} |\n| 原作/再编排 | ${c.render==='photo'?'照片为NASA公开资料；信息图再编排为本作业原创，非NASA官方信息图':c.render==='legacy'?'旧案例升级，保留三份旧稿':'原创教学图示，不冒充已发表作品'} |\n`;
 if(asset)t+=`| SVG规格/SHA-256 | 1000×680；${sha(asset)} |\n`;
 t+=`\n研究问题：${c.question}\n\n图面结论：${c.finding}\n\n证据边界：${c.boundary} ${original?'CSV为合成教学基表L0，不是现实采集数据；图示可从源码重建。':'公开资料仅支撑明确转录事实，不推断未取得的L0。'}\n\n`;
 if(c.source)t+=`来源：[公开发布入口](${c.source})。访问核对：2026-12-09。${c.image?'原图通过外链展示，仓库未转存第三方原始图像。':'PDF仅外链，未上传原图文件。'}\n\n`;
 if(c.render==='photo')t+='使用边界：[NASA教育/资料使用说明](https://www.nasa.gov/nasa-brand-center/images-and-media/)。照片署名见数据表；分析与再编排由本作业制作，不代表NASA审核或背书。SVG含远程image，GitHub安全预览可能禁用；可打开来源或同目录PNG/本地浏览器查看。\n\n';
 if(c.legacy)t+=`旧稿追溯：原编号${c.legacy}；[原分析](./分析.md)、[原数据摘录](./基础数据摘录与字典.md)、[原图来源](./原图来源.md)均保留，历史快照另存90。新旧结论冲突以本轮判型与证据说明为准。\n\n`;
 t+='[基础逻辑](./01-基础逻辑分析.md)｜[原子数据](./02-基础数据集.md)｜[统计分析](./03-统计图形分析.md)｜[视觉编码](./04-视觉编码分析.md)｜[叙事](./05-视觉叙事分析.md)｜[轮盘诊断](./08-信息轮盘测定.md)\n';save(overview,t);
 t=`# ${c.id}｜基础逻辑判定\n\n唯一主归属：**${c.logic}**。${checks[c.logic]}\n\n${c.question} ${c.finding}\n\n## 五类并行反事实检查\n\n| 候选 | 判断与排除理由 |\n|---|---|\n`;
 for(const logic of Object.keys(checks))t+=`| ${logic} | ${logic===c.logic?'主导：'+checks[logic]:logic==='编年型'&&['hybrid','legacy'].includes(c.render)?'可能有局部时间辅助，但是否主导由顶层命题裁决。':logic==='层级型'?'局部父类/章节不等于顶层从属关系，不能仅凭字号判层级。':logic==='地理图型'?'仅有画布坐标或插图背景不足以成立真实定位任务。':logic==='字母表型'?'编号若只为记录键，不构成字符检索逻辑。':'局部类别存在不自动取代主导空间、时间或层级关系。'} |\n`;
 if(c.logic==='地理图型')t+='\n## 地理四层数据\n\n空间基底：'+(c.render==='legacy'?'历史地图参照，未取得可计算底图':'本作业假设平面/拓扑，不冒充真实地理底图')+'。空间对象：CSV所列地点/区域。属性：名称或已有图面标签，未取得的数值留空。关联与派生：'+(c.render==='legacy'?'原图路线与兵力/温度辅助层，本次未恢复完整关系表':'可见路径只表达示意通路；不自动计算里程')+'。纯空间关系可独立成立，属性/派生层再按需要嵌套其他逻辑。\n';
 t+='\n'+link(dir+'/01-基础逻辑分析.md','01-信息图形数据逻辑/'+ruleRefs[c.logic],'回写对应逻辑定义')+'。\n';save(dir+'/01-基础逻辑分析.md',t);
 const dataset=c.id+'-D01',level=original?'L0':'L1',grain=c.render==='legacy'?'一条可核对图面摘录':c.render==='wordcloud'?'一个词形的合成频次':c.render==='comparison'?'一个对象×一个指标':'一个对象/节点/阶段记录';
 save(dir+'/02-基础数据集.csv',csv(c.data));
 t=`# ${c.id}｜原子数据与血缘\n\n| dataset_id | data_level | source_dataset_id | record_grain | transformation | evidence_status | source_reference |\n|---|---|---|---|---|---|---|\n| ${dataset} | ${level} | ${original?'本作业教学设定':'公开图面/旧稿来源'} | ${grain} | ${original?'独立构造的合成数据':'有限转录，不还原完整底表'} | ${original?'synthetic-demo':'transcribed-partial'} | ${original?'同目录SVG与生成配置':c.source} |\n`;
 if(c.edges){const er=c.edges.map(([from,to,label],i)=>({relation_id:`E${i+1}`,source_id:from,target_id:to,relation:label}));save(dir+'/02-流程关系.csv',csv(er));t+=`| ${c.id}-REL | L0 | 本作业流程设定 | 一条有向依赖 | 原创定义 | synthetic-demo | 02-流程关系.csv |\n`;}
 if(c.render!=='legacy'){const marks=c.data.map((r,i)=>({mark_id:'V'+(i+1),record_id:r.record_id,mark_kind:c.render,slot:i+1,source_dataset_id:dataset}));save(dir+'/02-视觉标记.csv',csv(marks));t+=`| ${c.id}-VIS | L3 | ${dataset} | 一个图形资源与记录映射 | 从主表指定布局槽位 | source-code | 02-视觉标记.csv；SVG含精确坐标 |\n`;}
 if(c.render==='wordcloud'){const tokens=c.data.flatMap(r=>Array.from({length:r.value},()=>r.label));save(dir+'/02-合成语料.txt',tokens.join(' '));t+=`\n合成语料文件包含${tokens.length}个以空格分隔的词元，由设定频数展开。主表记录词形频次，非受访者人数。\n`;}
 t+='\n## 数据字典\n\n| 字段 | 类型 | 含义/单位/口径 |\n|---|---|---|\n';
 const fields=[...new Set(c.data.flatMap(Object.keys))];for(const key of fields){const meaning={record_id:'本作业唯一记录键，不承载数量',label:'图面/设定对象名，保持原文',value:'量值；单位在unit列，不能跨单位求和',unit:'独立单位，不与数字混装',order:'展示顺序；不是数量',parent_id:'父级记录键；空为根节点',x:'横向布局或假设平面坐标，非自动获取经度',y:'纵向布局或假设平面坐标，非自动获取纬度',period:'时期/季度标签',date:'ISO日期；节点不等于阶段历时',year:'资料统计参考年，非发布日期',image_id:'公开照片资源标识',capture_date:'影像拍摄日期',mission:'任务名称',credit:'原影像署名',category:'教学类别',rule:'教学规则文本',metric:'指标名称；不同量纲分面',level:'示意层级，非高度',destination_id:'原指南容器选项关联键',mark:'勾选状态，不是数量',page:'原文印刷页码',older_boundary:'较老年代边界，Ma',younger_boundary:'较年轻年代边界，Ma'}[key]??'来源/语义见CSV记录与原分析';t+=`| ${key} | ${c.data.some(r=>typeof r[key]==='number')?'数值':'字符串'} | ${meaning} |\n`;}
 t+=`\n总记录数：${c.data.length}。单位、年份和语义分列；每格一个值。缺失数值留空，绝不以0冒充未知。${c.render==='legacy'?'未取得完整原始明细L0，本表为L1，无法复算原作品全部统计结论。':'合成L0不等于真实世界观测，禁止作为调查结论使用。'} ${c.boundary}\n`;
 save(dir+'/02-基础数据集.md',t);
 const hasNum=c.data.some(r=>typeof r.value==='number');const simpleTotal=hasNum&&new Set(c.data.map(r=>r.unit)).size===1&&!['wordcloud','textplot','hybrid','comparison','legacy'].includes(c.render);
 const stats=c.stat??(hasNum?`${c.finding} ${simpleTotal?'同口径合计='+c.data.reduce((s,r)=>s+(r.value??0),0)+c.data[0].unit+'。':''}`:'无定量统计图形。序号、关系、日期和构件位置不自动构成统计量，不从图形面积计算数值。');
 if(simpleTotal){const total=c.data.reduce((s,r)=>s+r.value,0);save(dir+'/02-派生统计.csv',csv(c.data.map(r=>({record_id:r.record_id,value:r.value,total,share:num(r.value/total),unit:r.unit}))));t=fs.readFileSync(path.join(root,dir,'02-基础数据集.md'),'utf8');t=t.replace('\n\n## 数据字典',`\n| ${c.id}-D02 | L2 | ${dataset} | 一个互斥类目 | sum与share=value/total | calculated | 02-派生统计.csv |\n\n## 数据字典`);t+=`\n派生数据${c.id}-D02：L2，上游${dataset}，一行一类目，total=sum(value)、share=value/total；结果见[派生表](./02-派生统计.csv)。仅对同量纲、互斥记录使用。\n`;save(dir+'/02-基础数据集.md',t);}
 save(dir+'/03-统计图形分析.md',`# ${c.id}｜统计图形与计算\n\n${stats}\n\n问题：${c.question}\n\n校验：${c.render==='comparison'?'每个metric独立比例尺，组内从0起，不用总体最大值压扁另一单位。':c.render==='wordcloud'?'字号仅近似强调频次，精确排序依据标数；词长导致面积不同，不当面积比例图。':c.render==='timeline'?'日期转毫秒后按统一时间轴线性定位，间隔不能等距伪装。':c.render==='textplot'?`count=value/${c.symbol_unit}；所有词单元字号与间隔固定。`:'只让声明的数值通道承载量值，装饰尺寸不产生统计含义。'}\n\n边界：${c.boundary}\n\n${link(dir+'/03-统计图形分析.md','04-统计图形分析/02-31种统计图形全目录与选型映射表.md','回写统计选型')}。\n`);
 encoding(c,dir);
 save(dir+'/05-视觉叙事分析.md',`# ${c.id}｜叙事与图文协同\n\n骨架：**${nar(c)}**，按任务选用，不为凑模式强造因果。\n\n核心命题：${c.question}\n\n第一层（宏观入口）：标题交代问题与材料性质。第二层（中观证据）：${c.finding} 第三层（微观核对）：查CSV、单位、关系与来源，保留${c.boundary}\n\n| 文案层 | 本案职责 |\n|---|---|\n| 标题 | 明确${c.title} |\n| 副标 | 区分公开资料与合成教学材料 |\n| 示范图例 | 解释通道，未经声明的形状/色彩不编码数值 |\n| 标数 | ${hasNum?'逐项精确读数，避免仅凭面积判断':'节点、类别或资源标识，不作为量值'} |\n| 引线批注 | 定位必要细节，不制造因果 |\n| 短评 | ${c.finding} |\n| 脚注 | ${c.boundary} |\n\n隐喻判断：${['textplot','wordcloud','photo','anatomy'].includes(c.render)?'使用语义外形或文字作为入口，但核心关系仍由明确标签和图例解释。':'优先直接编码，不额外套用与主题无关的视觉隐喻。'} 以上阅读顺序为设计推断，未进行眼动或受众测试。\n\n${link(dir+'/05-视觉叙事分析.md','09-视觉叙事与隐喻架构/01-经典信息图叙事骨架模式库.md','回写叙事模式库')}。\n`);
 save(dir+'/07-Gestalt分析.md',`# ${c.id}｜知觉组织\n\n主线索：${['process','tree','map','sketchmap'].includes(c.render)?'连接律G06与良好连续G03：真实关系先于装饰性邻近。':'接近G01与相似G02：同类图形遵从一致形态、组内留白小于组间留白。'} ${['list','comparison','hybrid'].includes(c.render)?'共同区域G05支持模块边界，不能用边框创造额外数据类目。':''}\n\n冲突检查：颜色相似不应覆盖真实依赖，空间相近不证明因果；数据标签不得与错误图元更近。动态原则没有动画时不据静态图宣称已验证。\n\n设计观察与推断已分开，尚未开展真实受众实验。\n`);
 save(dir+'/08-信息轮盘测定.md',`# ${c.id}｜信息轮盘诊断\n\n**模型定性试评，人工终评待填。没有人工打分，也没有开展受众或记忆实验。**\n\n选题匹配：内容任务为“${c.question}”；目标读者为课程学习者/一般读者。需要的前置知识：${hasNum?'读懂单位、图例与比例尺':'读懂标签与基本方向/关系'}。\n\n| 轴 | 两侧独立观测，不相加为固定分数 |\n|---|---|\n${wheelAxes.map(([a,b],i)=>`| ${a} / ${b} | ${i===0?(c.render==='photo'?'摄影具象占主导，资料编码抽象。':'位置、标签或符号有抽象成分；物象形态的具象程度另判。'):i===1?'必要标签与来源服务读取；装饰是否干扰须看实图。':i===2?`${c.data.length}条主记录；区分数据量与版面拥挤度。`:i===3?'变量数按独立原始字段计，派生占比不重复算维度。':i===4?'采用可识别的基础图形；教学原创不自动获得高创新评分。':'精确标数和来源是合理解释，不能为了极简删去。'} |`).join('\n')}\n\n理解四问（模型给出的核对答案，不是被试回答）：\n\n1. 主题：${c.title}。\n2. 现象与参数：${Object.keys(c.data[0]).join('、')}。\n3. 强调部分：${c.finding}\n4. 事实/观点：${c.kind}；${c.boundary}\n\n数据/油墨比：未做像素区域分割，不填写假数值。图表垃圾检查：不增加无数据依据的高光、立体面积、随机刻度和伪读数。优点：${c.finding} 风险：${c.boundary}\n\n可复刻方法：先确定记录粒度与主逻辑，再按已声明通道绘制，最后核查标签、单位、来源与误读。\n\n${link(dir+'/08-信息轮盘测定.md','07-信息轮盘测定/02-信息轮盘人工量化评分表.csv','人工12极评分空表')}；${link(dir+'/08-信息轮盘测定.md','07-信息轮盘测定/01-信息轮盘测定表与诊断模板.md','诊断模板')}。未取得人工评分前不得标终审通过。\n`);
 manifest.infographics.push({id:c.id,tag:c.tag,title:c.title,path:dir,primary_logic:c.logic,kind:c.kind,rows:c.data.length,image:c.render==='legacy'?c.image??c.source:svgName});
}

// Indexes refer to unique source dossiers; a second tag must link instead of copying cases.
for(const tag of tags){const tp=tagPath(tag[0]),subset=cases.filter(c=>c.tag===tag[0]);const original=path.join(root,tp,'说明.md');if(fs.existsSync(original)&&!fs.readFileSync(original,'utf8').includes('2026-12-09新版入口'))fs.appendFileSync(original,'\n\n2026-12-09新版入口：[标签说明](./00-标签说明.md)。旧稿保留供比较；ISOTYPE已独立为03，不再计为第18个市场表现标签。\n');save(tp+'/00-标签说明.md',`# ${tag[0]}｜${tag[1]} ${tag[2]}\n\n这是表现形式标签，不是新增基础组织逻辑。每件案例仍须五类逻辑唯一主归属。两件档案分别分析不同问题，不以同一作品换名计数。\n\n${subset.map(c=>`- [${c.id} ${c.title}](./案例/${path.basename(c.path)}/00-案例概览与原图来源.md)：${c.kind}；${c.question}`).join('\n')}\n\n| 案例 | 可复用方法 | 主要风险 |\n|---|---|---|\n${subset.map(c=>`| ${c.title} | ${c.finding} | ${c.boundary} |`).join('\n')}\n\n[全库索引](../案例索引.md)；[原说明（保留）](./说明.md)。\n`);save(tp+'/案例/README.md',`# ${tag[1]}案例入口\n\n${subset.map(c=>`- [${c.id} ${c.title}](./${path.basename(c.path)}/00-案例概览与原图来源.md)｜${c.kind}`).join('\n')}\n`);}
save('02-信息图形类型案例/案例索引.md',`# 信息图形案例索引｜17标签×2件\n\n共34件唯一主档案。既有4件公开案例全部保留并升级，新增28件合成数据原创教学图、2件公开摄影资料的原创再编排。原创案例不是第三方公开发表作品；照片再编排不是NASA官方信息图。旧ISOTYPE婚姻案例迁入03，未删除。\n\n| 编号 | 作品 | 主逻辑 | 材料性质 |\n|---|---|---|---|\n${cases.map(c=>`| ${c.id} | [${c.title}](./${c.path.split('/').slice(1).join('/')}/00-案例概览与原图来源.md) | ${c.logic} | ${c.kind} |`).join('\n')}\n`);

// ISOTYPE: one retained historical original and four explicitly contemporary teaching applications.
const historicalDir='03-ISOTYPE信息图/03-案例库/CASE-0001-ISOTYPE婚姻统计';
const marriage=[{record_id:'T1',period_start:1911,period_end:1914,symbol_unit:100000,unit:'男性结婚人次/年'}, {record_id:'T2',period_start:1915,period_end:1918,symbol_unit:100000,unit:'男性结婚人次/年'}, {record_id:'T3',period_start:1919,period_end:1922,symbol_unit:100000,unit:'男性结婚人次/年'}, {record_id:'T4',period_start:1923,period_end:1926,symbol_unit:100000,unit:'男性结婚人次/年'}];
save(historicalDir+'/00-案例概览与馆藏来源.md',`# ISO-CASE-0001｜Men Getting Married in Germany in a Year\n\n![历史图符统计](https://isotyperevisited.org/Section%201%20Introduction%20Good%20Marriage.jpg)\n\n历史原作：Otto Neurath《International Picture Language》(1936)；图像由Reading的[Isotype Revisited](https://isotyperevisited.org/2012/08/introduction.php)展示，仅外链，未上传原图文件。Otto为理论统筹，Marie为主要信息转译者，Gerd Arntz建立图符语言；**本图逐页的具体制图分工未考证，不将团队角色冒充本图署名。**\n\n原CASE-Z05完整旧稿仍在同目录：[分析](./分析.md)、[来源](./原图来源.md)、[数据摘录](./基础数据摘录与字典.md)。单位与时期可核对，精确人数未转录；图符重复数未当作官方明细数据。\n`);
save(historicalDir+'/01-信息转译与基础逻辑分析.md',`# ISO-CASE-0001｜转译与逻辑\n\n主逻辑：编年型，以四段时期比较年口径男性结婚统计；表现形式辅助为比较型/象形统计。年均口径与阶段累计不得混淆。\n\nTransformer机制：将不同年份统计归并为时期行，用固定单位、相同大小图符表达数量差异。这里能够确认的是图面的单位重复，**无法仅凭图像恢复作者完整清洗与平均计算过程**。男女复合剪影不意味着标题统计对象同时改为男女各自人数。\n`);
save(historicalDir+'/02-统计数据集.csv',csv(marriage));
save(historicalDir+'/02-统计数据与单位换算.md',`# ISO-CASE-0001｜单位规则\n\n[数据表](./02-统计数据集.csv)为L1：一行一个时期，时期起止与symbol_unit分别记录，四行均每符号100000男性结婚人次/年。**raw_value和displayed_symbols未知，未填猜测值。**不能由时期跨度乘图符单位推定四年累计。原始L0与精确计算规则未取得。\n`);
save(historicalDir+'/03-图符语义字典.csv',csv([{glyph_id:'marriage',concept_zh:'男性结婚统计',concept_en:'men getting married',key_features:'男女复合轮廓',omitted_details:'面部纹理',composition_formula:'相同尺寸沿行重复',color_semantic:'单色计数'}]));
save(historicalDir+'/03-图符词汇与造型语法拆解.md',`# ISO-CASE-0001｜图符语法\n\n现实原型为婚姻参与者的复合形象；剥离服饰纹理、面部和透视，保留可辨的人形及相对组合。统一轮廓与基线，使每个图符可承担等量单位。图例单位比“看起来像人”更重要。\n\n[语义字典](./03-图符语义字典.csv)。此处为图面形式分析，不把时代化的人形表现当作适用于所有社会语境的通用分类。\n`);
manifest.isotype.push({id:'ISO-CASE-0001',title:'ISOTYPE婚姻统计',path:historicalDir,kind:'历史原作',primary_logic:'编年型'});
const glyphPath={person:'<circle cx="14" cy="8" r="6"/><path d="M7 17H21L23 36H18L17 56H11L10 36H5Z"/>',book:'<path d="M2 9Q14 4 25 9V51Q14 46 2 51ZM27 9Q38 4 50 9V51Q38 46 27 51Z"/>',vehicle:'<circle cx="14" cy="8" r="6"/><path d="M7 17H21L23 36H18L17 56H11L10 36H5Z"/>',box:'<path d="M2 8H48V53H2Z"/><path d="M2 20H48M25 8V20" fill="none" stroke="#F8F7F4" stroke-width="2"/>'};
for(const c of isoCases){const id=`ISO-CASE-${String(c.n).padStart(4,'0')}`,dir=`03-ISOTYPE信息图/03-案例库/CASE-${String(c.n).padStart(4,'0')}-${c.title}`;const data=c.labels.map((label,i)=>({record_id:'I'+(i+1),category:label,raw_value:c.values[i],unit:c.concept,symbol_unit:c.unit,displayed_symbols:c.values[i]/c.unit,rounding_rule:'exact-half-clip'}));let body='';for(const[i,r]of data.entries()){const y=180+i*125;body+=text(50,y+38,r.category,22);const whole=Math.floor(r.displayed_symbols),frac=r.displayed_symbols-whole;for(let j=0;j<Math.ceil(r.displayed_symbols);j++){const x=255+j*75,clip=`clip-${i}-${j}`;body+=`<defs><clipPath id="${clip}"><rect width="${j===whole&&frac?num(frac*({person:28,vehicle:28,book:52,box:50}[c.glyph])):({person:28,vehicle:28,book:52,box:50}[c.glyph])}" height="60"/></clipPath></defs><g transform="translate(${x} ${y})" fill="#287C80" clip-path="url(#${clip})">${glyphPath[c.glyph]}</g>`;}body+=text(825,y+40,String(r.raw_value),26);}body+=text(50,590,`每个相同尺寸图符 = ${c.unit}${c.concept}；半图符 = ${c.unit/2}`,19);const svg=frame(c.title,body,'当代ISOTYPE方法教学应用 · 合成数据 · 非历史原作');save(dir+'/'+c.title+'.svg',svg);registerAsset({path:dir+'/'+c.title+'.svg',png:dir+'/'+c.title+'.png',category:'isotype'});
 save(dir+'/00-案例概览与馆藏来源.md',`# ${id}｜${c.title}\n\n![${c.title}](./${c.title}.png)

[SVG源图](./${c.title}.svg)\n\n层级：**当代方法级教学应用**，本作业2026-12-09独立绘制，数据为合成，不是纽拉特团队历史原作。资料构造、信息转译与图符绘制均由本作业完成，无外部馆藏编号。SVG1000×680，SHA-256：${sha(svg)}。\n\n问题：${c.question} 参考方法依据为[Reading Isotype Revisited](https://isotyperevisited.org/2012/08/introduction.php)的同尺寸单位重复原则，本图为独立实现，未临摹历史图符。\n`);
 save(dir+'/01-信息转译与基础逻辑分析.md',`# ${id}｜Transformer转译\n\n唯一主逻辑：${c.logic}。${checks[c.logic]} 主形式标签为比较型，辅标签为单一图表型。\n\n信息转译：从category×raw_value合成表出发，保留类别和数量，统一每图符${c.unit}${c.concept}，把不同数量转为${data.map(r=>r.displayed_symbols).join('、')}个等大单位。未合并未授权类别或改变统计口径；变的是图像表达而非原数值。\n\n刻意去除不同物体大小对数量的暗示。尤其出行案例统一用人形计数，不用公交外形面积与步行人形面积硬比。\n`);
 save(dir+'/02-统计数据集.csv',csv(data));save(dir+'/02-统计数据与单位换算.md',`# ${id}｜定量复核\n\n主表为本作业合成L0，一行一个类别/时期；displayed_symbols为L2派生，公式raw_value/symbol_unit；单位量固定${c.unit}。\n\n${data.map(r=>`- ${r.category}：${r.raw_value}/${c.unit}=${r.displayed_symbols}个图符。`).join('\n')}\n\n余数以**裁切半个图符**表达，不缩放图符；本例仅含整数或半数，切分与图例一致。主图符同规格，行距125px、列距75px。图符数量×单位量=原值逐行核对。此精度只用于教学数据，不证明现实统计精度。\n`);
 const dictionary=[{glyph_id:c.glyph,concept_zh:c.concept,concept_en:c.en,visual_category:'统一剪影',key_silhouette_features:c.keep,omitted_details:c.omit,composition_formula:'等尺寸横向重复；余数横向裁切',color_semantic:'单色表示计数，不编码额外类别'}];save(dir+'/03-图符语义字典.csv',csv(dictionary));save(dir+'/03-图符词汇与造型语法拆解.md',`# ${id}｜图符转化过程\n\n| 信息概念 | 现实代表原型 | 剥离细节 | 保留轮廓 | 最终语法 |\n|---|---|---|---|---|\n| ${c.concept} | ${c.glyph==='book'?'展开书本':c.glyph==='box'?'包装箱':'人形'} | ${c.omit} | ${c.keep} | 统一单色、同朝向、同规格轮廓；按数量重复，不放大主体 |\n\n语义字典单列在[CSV](./03-图符语义字典.csv)。跨类别图符保持同一个计数单元，避免不同轮廓面积导致视觉重量偏差。组合规则是“基础剪影＋重复＋裁切余数”，不增加未声明颜色状态。\n\n可回写：单位优先、半符号明示、跨类别统一视觉重量。尚未开展受众识别实验，不能断言所有人无图例都能理解。\n`);
 manifest.isotype.push({id,title:c.title,path:dir,kind:'当代方法级教学应用',primary_logic:c.logic});
}

// Independent visual-perception fixtures: two stimuli per principle, with control conditions.
function gestaltApplication(rule){
 const[id]=rule;let s=text(55,158,'A：信息界面中的目标线索',23)+text(550,158,'B：竞争线索 / 对照',23);
 if(id==='G01')for(let i=0;i<3;i++){const y=230+i*105;s+=text(65,y,'字段'+(i+1),18)+rect(140,y-25,280,52,'white','stroke="#81979B"')+text(555,y-45,'字段'+(i+1),18)+rect(690,y-25,240,52,'white','stroke="#81979B"');}
 if(id==='G02')for(let i=0;i<6;i++){const y=225+Math.floor(i/2)*105,x=65+i%2*190;s+=rect(x,y,160,70,i%2?'#D9E9E0':'#F3D8BD')+text(x+15,y+43,i%2?'资料':'活动',20)+rect(x+500,y,160,70,'#E8F0ED')+text(x+515,y+43,i%2?'资料':'活动',20);}
 if(id==='G03')s+=`<path d="M60 450C180 450 260 230 440 230M60 230C180 230 260 450 440 450" stroke="#287C80" stroke-width="9" fill="none"/><path d="M560 450L720 320L770 370L940 230M560 230L720 370L770 320L940 450" stroke="#287C80" stroke-width="9" fill="none"/>`+text(65,540,'路线交叉：跟随平滑方向',20)+text(565,540,'折点增加路径身份歧义',20);
 if(id==='G04')for(let i=0;i<6;i++){const x=80+i%3*120,y=250+Math.floor(i/3)*140;s+=rect(x-20,y-45,100,100,'#E8F0ED')+dot(x+20,y,12,'#287C80',`data-motion="${i<3?'forward':'reverse'}"`)+text(x-5,y+85,i<3?'入库组':'归还组',16)+dot(x+530,y,12,'#287C80');}
 if(id==='G05'){s+=rect(55,205,400,135,'#E8F0ED','stroke="#287C80"')+rect(55,375,400,135,'#F3D8BD','stroke="#D36A3B"')+text(75,235,'馆藏资料',18)+text(75,405,'活动资料',18);for(let i=0;i<4;i++){const x=100+i%2*210,y=285+Math.floor(i/2)*170;s+=rect(x,y,110,30,'white')+rect(x+500,y,110,30,'white','stroke="#81979B"');}}
 if(id==='G06')for(let i=0;i<3;i++){const y=240+i*120;s+=dot(90,y,12)+dot(410,y,12)+line(90,y,410,y,'#287C80')+text(130,y-20,'记录'+(i+1)+' → 证据'+(i+1),18)+dot(610,y,12)+dot(900,y,12)+text(650,y-20,'仅靠邻近，关系未明示',16);}
 if(id==='G07')for(let i=0;i<6;i++){const x=65+i%2*200,y=215+Math.floor(i/2)*115;s+=rect(x,y,170,80,'white','stroke="#81979B"')+text(x+14,y+30,'任务'+(i+1),18)+dot(x+140,y+52,9,'#287C80',`data-phase="${Math.floor(i/2)%2}"`)+rect(x+500,y,170,80,'white','stroke="#81979B"')+dot(x+640,y+52,9);}
 if(id==='G08')for(let i=0;i<3;i++){const x=80+i*125,y=260;s+=`<path d="M${x+20} ${y}h-20v100h80v-20M${x+80} ${y+20}v-20h-20" fill="none" stroke="#287C80" stroke-width="6"/>`+`<path d="M${x+520} ${y}v40M${x+580} ${y+70}v30h-30" fill="none" stroke="#287C80" stroke-width="6"/>`;}
 if(id==='G09'){s+=rect(55,205,400,330,'white','stroke="#81979B"')+rect(555,205,400,330,'white','stroke="#81979B"');for(let i=0;i<3;i++){const y=260+i*85;s+=rect(95,y,110,35,'#287C80')+rect(305,y,110,35,'#287C80')+rect(595,y,110,35,'#287C80')+rect(785+(i%2)*30,y,110,35,'#287C80');}}
 if(id==='G10')for(let i=0;i<7;i++){const x=75+i*48;s+=line(x,240,x+80,445,'#287C80')+line(x+500,240,x+500+(i%2?100:-10),445,'#287C80');}
 if(id==='G11')s+=rect(55,205,400,320,'#193C42')+text(150,450,'H',220,'#F8F7F4','font-weight="700"')+rect(555,205,400,320,'#D2DDDD')+text(650,450,'H',220,'#C2CECE','font-weight="700"')+text(65,570,'字形与负空间形成明确图底',18)+text(565,570,'对比过弱可能妨碍边界分离',18);
 if(id==='G12'){for(let i=0;i<3;i++){const y=235+i*95;s+=rect(70,y,360,60,'#E8F0ED','stroke="#287C80"')+`<path d="M570 ${y+2}L930 ${y-8}L942 ${y+60}L558 ${y+69}Z" fill="#E8F0ED" stroke="#287C80" stroke-width="2"/>`;}s+=text(65,575,'稳定重复形态便于形成模块原型',17);}
 return s+line(500,185,500,585,'#D2DDDD');
}
function gestaltStimulus(rule,variant){const[id,name]=rule;if(variant===1)return frame(id+' '+name+'｜信息界面应用对照',gestaltApplication(rule),'本作业原创应用刺激 · 布局可核验 / 理解效果未实测');let body=text(55,155,variant===0?'A：目标线索':'B：线索竞争/应用',23)+text(550,155,'对照条件',23);let left='',right='';
 const grid=(make,x0=90)=>{let s='';for(let i=0;i<12;i++)s+=make(i,x0+(i%4)*75,240+Math.floor(i/4)*80);return s;};
 if(id==='G01'){left=grid((i,x,y)=>dot(x+(i%4>=2?65:0),y));right=grid((i,x,y)=>dot(x,y),600);}
 if(id==='G02'){left=grid((i,x,y)=>i%2?rect(x-12,y-12,24,24,'#D36A3B'):dot(x,y,13));right=grid((i,x,y)=>dot(x,y,13),600);}
 if(id==='G03'){for(let i=0;i<2;i++){const x=i?570:65;body+=`<path d="M${x} 400Q${x+140} ${i?180:280} ${x+300} 260M${x} 260Q${x+140} ${i?500:350} ${x+300} 400" stroke="${variant?'#D36A3B':'#287C80'}" stroke-width="7" fill="none"/>`;}}
 if(id==='G04'){for(let i=0;i<8;i++){const x=90+(i%4)*75,y=250+Math.floor(i/4)*110;left+=dot(x,y,12,'#287C80',`data-motion="${i%2?'reverse':'forward'}"`);right+=dot(x+510,y,12,'#287C80');}body+=text(55,540,'请打开动态演示；静态预览不证明运动分组',19);}
 if(id==='G05'){left=rect(55,200,145,240,'#E8F0ED','stroke="#81979B"')+rect(220,200,155,240,'#E8F0ED','stroke="#81979B"')+grid((i,x,y)=>dot(x,y));right=grid((i,x,y)=>dot(x,y),600);}
 if(id==='G06'){for(let i=0;i<6;i++){const y=220+i*50;left+=dot(90,y)+dot(370,y)+line(90,y,370,y,'#287C80');right+=dot(600,y)+dot(880,y);}}
 if(id==='G07'){left=grid((i,x,y)=>dot(x,y,14,i%2?'#D36A3B':'#287C80',`data-phase="${i%2}"`));right=grid((i,x,y)=>dot(x,y,14),600);body+=text(55,540,'固定位置、同相/异相变化；与运动方向分组分开',19);}
 if(id==='G08'){for(let i=0;i<4;i++){const x=100+i%2*210,y=250+Math.floor(i/2)*150;left+=`<circle cx="${x}" cy="${y}" r="55" fill="none" stroke="#287C80" stroke-width="5" stroke-dasharray="${variant?70:95} ${variant?45:20}"/>`;right+=`<path d="M${x+480-50} ${y-50}L${x+480+40} ${y-20}M${x+480-30} ${y+40}L${x+480+50} ${y+50}" stroke="#287C80" stroke-width="5" fill="none"/>`;}}
 if(id==='G09'){for(let i=0;i<6;i++){const yy=220+i*50,dx=30+i*13;left+=dot(260-dx,yy)+dot(260+dx,yy);right+=dot(760-dx,yy)+dot(760+dx+(i%2?30:-25),yy);}body+=line(260,190,260,540,'#D2DDDD','stroke-dasharray="4 4"');}
 if(id==='G10'){for(let i=0;i<8;i++){const y=210+i*42;left+=line(70,y,360,y+45,'#287C80');right+=line(580,y,880,y+(i%2?60:-45),'#287C80');}}
 if(id==='G11'){left=rect(55,195,380,330,'#193C42')+`<path d="M150 220Q260 245 190 300Q150 340 220 390L245 475H330L350 390Q420 340 370 300Q300 245 410 220Z" fill="#F8F7F4"/>`;right=rect(550,195,380,330,'#D2DDDD')+`<path d="M645 220Q755 245 685 300Q645 340 715 390L740 475H825L845 390Q915 340 865 300Q795 245 905 220Z" fill="#C4CCCC"/>`;}
 if(id==='G12'){for(let i=0;i<3;i++){left+=`<circle cx="${190+i*65}" cy="330" r="85" stroke="#287C80" stroke-width="4" fill="none"/>`;right+=`<ellipse cx="${675+i*65}" cy="${330+(i-1)*17}" rx="${80+i*7}" ry="${90-i*9}" stroke="#287C80" stroke-width="4" fill="none"/>`;}}
 body+=left+right+line(500,180,500,570,'#D2DDDD');return frame(`${id} ${name}｜${variant===0?'基本线索对照':'应用与边界对照'}`,body,'本作业原创知觉刺激 · 可观察布局事实 / 认知效果待被试验证');}
for(const rule of gestaltRules)for(let variant=0;variant<2;variant++){const[id,name,en,mechanism,practice,risk]=rule,n=Number(id.slice(1))*2-1+variant,gid=`GES-CASE-${String(n).padStart(4,'0')}`,title=`${name}-${variant?'应用边界':'基本对照'}`,dir=`05-Gestalt视觉组织原则/02-案例库/CASE-${String(n).padStart(4,'0')}-${title}`,svg=gestaltStimulus(rule,variant);save(dir+'/'+title+'.svg',svg);registerAsset({path:dir+'/'+title+'.svg',png:dir+'/'+title+'.png',category:'gestalt'});
 const dynamic=['G04','G07'].includes(id);if(dynamic){const anim=id==='G04'?`@keyframes move{0%,100%{transform:translateX(0)}50%{transform:translateX(32px)}} [data-motion=forward]{animation:move 5s ease-in-out infinite}[data-motion=reverse]{animation:move 5s ease-in-out infinite;animation-delay:-2.5s}`:`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}[data-phase="0"]{animation:pulse 5s ease-in-out infinite}[data-phase="1"]{animation:pulse 5s ease-in-out infinite;animation-delay:-2.5s}`;save(dir+'/动态演示.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${title}</title><style>body{margin:0;background:#F8F7F4;font-family:sans-serif}svg{width:100%;max-width:1000px}button{padding:12px;margin:12px} ${anim} .paused *{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><button id="pause">暂停/继续</button><p>缓慢5秒周期；可暂停；静态截图不证明动态分组。</p><div id="stimulus">${svg}</div><script>document.getElementById('pause').onclick=()=>document.getElementById('stimulus').classList.toggle('paused');</script></html>`);}
 save(dir+'/00-案例概览与来源.md',`# ${gid}｜${title}\n\n![${title}](./${title}.png)

[SVG源图](./${title}.svg)\n\n原创视知觉教学刺激，2026-12-09，本作业绘制；不是历史心理实验原图、不是真实被试结果。主原则${id} ${name} / ${en}。SVG1000×680；SHA-256：${sha(svg)}。${dynamic?'[动态演示与暂停按钮](./动态演示.html)；需本地浏览器打开。':''}\n\n来源依据：[Wagemans等综述DOI](https://doi.org/10.1037/a0029333)，及老师规则库。本图独立实现并用控制条件探索概念，不复制论文插图。只确认坐标、形状、方向与动画时序；分组是否更快/更准待实测。\n`);
 save(dir+'/01-视知觉分组与错觉同构分析.md',`# ${gid}｜分组、冲突与可检验命题\n\n主机制：${mechanism}。方案：${practice}。本刺激A/B不是同一图片改名，分别作为目标线索与对照条件；${variant?'第二案例专门增加线索竞争/边界检查。':'第一案例用于识别基础组织线索。'}\n\n## 两级感知\n\n初级：先记录前景/背景、边界和相对大小，0.5秒只作为待测试观察时长，不假称已经采集反应。高级：再识别图形原型、行列秩序与主原则，避免仅凭美感判断分组。\n\n## 控制与冲突\n\n目标线索：${name}。${dynamic?id==='G04'?'左侧不同元素按相反方向运动，右侧不动；共同方向与速度才是目标变量，非同时亮灭。':'位置固定，奇偶组相位差2.5秒；右侧不变，不引入共同位移。':'对照保持元素的基本语义与同量级数量，比较间距、方向、连线、对比或规则性。'}\n\n风险：${risk}。当前刺激${variant?'强调应用边界；若同时改变多个线索，不能把效果唯一归因于主原则。':'用于教学说明；多种线索可能共存，不能声称是严密单变量心理学实验。'} 没有证明因果效应或普适阈值。\n\n## 可执行测试\n\n随机呈现条件；任务为圈出认为同组的元素并说明线索；记录原始选择、反应时、正确关系与信心。预先确定数据分组的正确答案；无自然唯一分组的可逆图只记录知觉选择，不硬判对错。比较顺序效应，参与人数与原始数据未填，结果不编造。\n\n可回写规则：${practice}；${risk}。此规则是有文献依据的设计工作假设，本库没有新增受众效应证据。\n`);
 manifest.gestalt.push({id:gid,rule:id,title,path:dir,dynamic,kind:'原创知觉教学案例'});
}
save('00-信息图形设计链路/内容清单.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({infographics:manifest.infographics.length,isotype:manifest.isotype.length,gestalt:manifest.gestalt.length,assets:manifest.assets.length}));
