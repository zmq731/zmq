// Original teaching fixtures. All invented values describe demonstrations, not field observations.
export const tags = [
 ['01','混合型','Mixed-Charts'],['02','文本列表型','Informational-List'],['03','时间轴型','Timeline'],
 ['04','示意图型','How-to'],['05','流程图型','Process'],['06','比较型','Comparison'],['07','地标型','Location'],
 ['08','图片式','Photo-graphic'],['09','层级表现型','Hierarchical'],['10','单一图表型','Single-Chart'],
 ['11','文字可视化','Visualized-Text'],['12','解剖型','Anatomical'],['13','视觉简历','Visual-Resume'],
 ['14','手稿型','Hand-drawn'],['15','编年编目复合型','Hybrid'],['16','三维型','3D'],['17','词云信息图','Word-Cloud'],
];
export const tagPath = id => {const t=tags.find(t=>t[0]===id);return `02-信息图形类型案例/${t.join('-')}`;};
const rows = (labels, values, unit='') => labels.map((label,i)=>({record_id:`R${i+1}`,label,...(values?{value:values[i],unit}:{}),order:i+1}));
const spec = (tag,n,title,logic,render,data,question,finding,boundary,extra={}) => ({tag,n,title,logic,render,data,question,finding,boundary,kind:'原创教学案例',...extra});
export const cases = [
 spec('01',1,'塑料生命周期','编年型','legacy',[
  {record_id:'P01',label:'Plastic waste',year:2019,value:353,unit:'Mt'},
  {record_id:'P02',label:'Collected for recycling',year:2019,value:55,unit:'Mt'},
  {record_id:'P03',label:'Recycling residues',year:2019,value:22,unit:'Mt'}],
  '生命周期中的收集、残余与废弃物流量是否能当作平级分类相加？','三个标签处于不同环节，353、55、22不是互斥分量。','仅保留已核验的有限摘录；不恢复完整流网络。',
  {kind:'既有公开案例升级',source:'https://www.oecd.org/en/publications/global-plastics-outlook_de747aef-en/full-report/component-6.html',image:'https://www.oecd.org/adobe/dynamicmedia/deliver/dm-aid--eb2c0ecb-8937-47d6-a535-0ecaeaab01ce/image2.jpg?preferwebp=true&quality=80',author:'OECD，Global Plastics Outlook，2022',legacy:'CASE-Z01',stat:'流量带宽；存量与流量必须分口径，不能由三行摘录推算整图守恒。'}),
 spec('01',2,'Minard行军图','地理图型','legacy',rows(['Kowno','Wilna','Smolensk','Moscou']),
  '路线、兵力和气温如何在同一张地图中互证？','空间路径决定顶层解释，时间和兵力为辅助变量；地点标签不是完整行军数据。','本表仅转录四个可辨地名，没有现代经纬度、完整日期或逐段兵力。',
  {kind:'既有公开案例升级',source:'https://commons.wikimedia.org/wiki/File:Minard.png',image:'https://upload.wikimedia.org/wikipedia/commons/2/29/Minard.png',author:'Charles Joseph Minard，1869',legacy:'CASE-Z04',stat:'路径带宽与兵力相关，下方温度为独立量纲；不可从地点摘录计算损失率。'}),
 spec('02',1,'AZ回收指南','字母表型','legacy',[
  {record_id:'R01',label:'Aerosol cans',destination_id:'D-BLUE',mark:'checked',page:3},
  {record_id:'R02',label:'Aluminium foil',destination_id:'D-BLUE',mark:'checked',page:3},
  {record_id:'R03',label:'Ash (once cooled)',destination_id:'D-BLACK',mark:'checked',page:3},
  {record_id:'R04',label:'Bones',destination_id:'D-BROWN',mark:'checked',page:3},
  {record_id:'R05',label:'Brochures',destination_id:'D-PAPER',mark:'checked',page:3}],
  '读者如何快速定位已知物品的处理去向？','A–Z键承担检索，容器颜色提供交叉索引；勾选不是数量。','2015年历史版式研究，不作为现行投放建议；空白格含义未转录。',
  {kind:'既有公开案例升级',source:'https://cdn-eastherts.onwebcurl.com/s3fs-public/documents/A_to_Z_recycling_lores_2.pdf',author:'East Herts Council，January 2015',legacy:'CASE-Z03',stat:'无定量统计图；条目计数不能被当作垃圾重量或实际频率。'}),
 spec('02',2,'图书借阅规则速查','编目型','list',[
  {record_id:'L1',label:'借阅',rule:'带证办理',category:'入馆服务'}, {record_id:'L2',label:'续借',rule:'到期前查询',category:'入馆服务'},
  {record_id:'L3',label:'检索',rule:'先查索书号',category:'查找服务'}, {record_id:'L4',label:'预约',rule:'核对取书点',category:'查找服务'},
  {record_id:'L5',label:'归还',rule:'确认归还回执',category:'离馆服务'}, {record_id:'L6',label:'反馈',rule:'记录问题编号',category:'离馆服务'}],
  '如何按读者任务组织一页服务清单？','六条规则按入馆、查找、离馆分三组；没有统计数值。','虚构服务界面用语，不代表任何真实图书馆规定。'),
 spec('03',1,'地质年代表','编年型','legacy',[
  {record_id:'T01',parent_id:'E-MESOZOIC',label:'Cretaceous',older_boundary:145,younger_boundary:66,unit:'Ma'},
  {record_id:'T02',parent_id:'E-MESOZOIC',label:'Jurassic',older_boundary:201,younger_boundary:145,unit:'Ma'},
  {record_id:'T03',parent_id:'E-MESOZOIC',label:'Triassic',older_boundary:252,younger_boundary:201,unit:'Ma'}],
  '时间顺序与地质层级如何并存？','主关系是年代区间，宙代纪层级辅助组织；不能用主表版面高度直接当历时。','历史版本边界，未更新为当前国际年代值，不能跨版本混用。',
  {kind:'既有公开案例升级',source:'https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/geological-timechart/',image:'https://www.bgs.ac.uk/wp-content/uploads/2020/08/timechart.jpg',author:'British Geological Survey / UKRI，历史时间表',legacy:'CASE-Z02',stat:'区间历时=older_boundary-younger_boundary；主图高度比例须与分期小图分开核验。'}),
 spec('03',2,'展览筹备时间轴','编年型','timeline',[
  {record_id:'E1',label:'调研',date:'2026-03-01'},{record_id:'E2',label:'选题',date:'2026-03-08'},
  {record_id:'E3',label:'采集',date:'2026-03-22'},{record_id:'E4',label:'编码',date:'2026-04-05'},
  {record_id:'E5',label:'前检',date:'2026-04-12'},{record_id:'E6',label:'布展',date:'2026-04-26'}],
  '不同筹备节点之间的时间间隔是否一致？','节点按日期比例定位，3月8日至22日比3月1日至8日长一倍。','演示计划，未实际举办；时间轴记录节点而非各阶段持续时长。'),
 spec('04',1,'扫码借书操作示意','编年型','howto',rows(['打开借阅页','扫描条码','核对书名','确认回执']),
  '操作提示怎样让读者把动作与界面反馈对应起来？','四个操作帧分别展示页面、扫描框、核对项和完成标记。','虚构界面，不代表实际软件；步骤顺序是操作依赖，编号不是量值。',{variant:'scan'}),
 spec('04',2,'纸卡标签制作示意','编年型','howto',rows(['准备纸卡','标出折线','沿线折叠','写上标签']),
  '动作图示和短句如何一一对应？','每帧只改变纸卡状态，动作箭头与折线采用不同线型。','只演示信息说明方式，不宣称纸卡加工精度。',{variant:'fold'}),
 spec('05',1,'图书采购审批流程','编年型','process',[
  {record_id:'N1',label:'需求登记',x:120,y:210},{record_id:'N2',label:'预算审核',x:380,y:210},
  {record_id:'N3',label:'采购入库',x:700,y:210},{record_id:'N4',label:'退回修改',x:380,y:390}],
  '审批通过与退回如何清楚分开？','预算审核有通过和退回两条边，退回节点指向需求登记形成反馈。','流程为假设，不是现实机构制度；箭头只编码依赖，不编码处理时长。',
  {edges:[['N1','N2','提交'],['N2','N3','通过'],['N2','N4','退回'],['N4','N1','重提']]}),
 spec('05',2,'展览内容审核反馈','编年型','process',[
  {record_id:'N1',label:'内容提案',x:120,y:210},{record_id:'N2',label:'事实核对',x:380,y:210},
  {record_id:'N3',label:'发布排期',x:700,y:210},{record_id:'N4',label:'证据补充',x:380,y:390}],
  '事实不完整时是否应直接进入设计发布？','核对未通过转入证据补充，再回到事实核对，保持终点单义。','假设工作流；连线弯曲度没有数量含义。',
  {edges:[['N1','N2','提交'],['N2','N3','核实'],['N2','N4','存疑'],['N4','N2','复核']]}),
 spec('06',1,'两种通勤方案比较','编目型','comparison',[
  {record_id:'C1',label:'方案A',metric:'时间',value:25,unit:'分钟'}, {record_id:'C2',label:'方案B',metric:'时间',value:40,unit:'分钟'},
  {record_id:'C3',label:'方案A',metric:'费用',value:6,unit:'元'}, {record_id:'C4',label:'方案B',metric:'费用',value:2,unit:'元'}],
  '快与省是否指向同一个方案？','A时间少15分钟但费用多4元，两个维度分别比较。','演示数值，不提供真实出行建议；分钟与元不能合并成总长。'),
 spec('06',2,'两种阅读设备比较','编目型','comparison',[
  {record_id:'D1',label:'设备甲',metric:'重量',value:180,unit:'克'}, {record_id:'D2',label:'设备乙',metric:'重量',value:280,unit:'克'},
  {record_id:'D3',label:'设备甲',metric:'续航',value:20,unit:'小时'}, {record_id:'D4',label:'设备乙',metric:'续航',value:12,unit:'小时'}],
  '设备指标能否用一个共同刻度比较？','重量与续航分面，同指标内保持共同零点与尺度。','甲乙为虚构设备，非商品规格；续航测试条件未涉及现实测量。'),
 spec('07',1,'校园阅读空间导览','地理图型','map',[
  {record_id:'M1',label:'入口',x:0,y:0},{record_id:'M2',label:'借阅室',x:200,y:90},
  {record_id:'M3',label:'讨论室',x:350,y:220},{record_id:'M4',label:'自习区',x:100,y:280}],
  '设施在哪里，而非设施有多少？','点位编码平面位置，标签大小不表示空间容量。','虚构校园，坐标为演示平面米值，连线仅示意通路，不是导航建议。'),
 spec('07',2,'滨水步道设施导览','地理图型','map',[
  {record_id:'W1',label:'起点',x:0,y:40},{record_id:'W2',label:'休憩台',x:150,y:120},
  {record_id:'W3',label:'观景点',x:310,y:90},{record_id:'W4',label:'终点',x:450,y:240}],
  '沿步道寻找设施时需要什么空间线索？','通路和相对方位提供定位，设施符号形状承载用途。','虚构路线；不从平面直线距离推断实际步行里程。'),
 spec('08',1,'蓝色弹珠摄影资料再编排','编目型','photo',[
  {record_id:'P1',label:'The Blue Marble',image_id:'AS17-148-22727',capture_date:'1972-12-07',mission:'Apollo 17',credit:'NASA Johnson Space Center'}],
  '一张照片如何兼顾整体观看与资料查找？','大幅照片承担观看，独立资料栏提供影像编号、拍摄日与任务。','本作业原创再编排，不是NASA发表的信息图；不从单张照片推断气候趋势或面积比例。',
  {kind:'公开摄影资料的原创教学再编排',source:'https://science.nasa.gov/resource/the-blue-marble/',image:'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/i/IMG004849.jpg?w=1024&h=1024&fit=clip',author:'照片：NASA Johnson Space Center；再编排：本作业'}),
 spec('08',2,'月面足迹摄影资料再编排','编目型','photo',[
  {record_id:'P1',label:'Apollo Footprint',image_id:'AS11-40-5878',capture_date:'1969-07-20',mission:'Apollo 11',credit:'NASA'}],
  '如何防止把图片网页发布日期误当拍摄日期？','拍摄日期单独标1969-07-20，资料来源页是2013年文章。','原创教学再编排；照片不能单独证明足迹深度、尘埃粒径或承压强度。',
  {kind:'公开摄影资料的原创教学再编排',source:'https://www.nasa.gov/image-article/bootprint-lunar-surface/',image:'https://www.nasa.gov/wp-content/uploads/2023/03/339971main_pg63_as11-40-5878_full.jpg',author:'照片：NASA；再编排：本作业'}),
 spec('09',1,'图书馆服务组织树','层级型','tree',[
  {record_id:'H1',label:'读者服务',parent_id:'',x:450,y:170},{record_id:'H2',label:'借阅服务',parent_id:'H1',x:240,y:290},
  {record_id:'H3',label:'空间服务',parent_id:'H1',x:660,y:290},{record_id:'H4',label:'借还',parent_id:'H2',x:140,y:410},
  {record_id:'H5',label:'预约',parent_id:'H2',x:340,y:410},{record_id:'H6',label:'自习',parent_id:'H3',x:560,y:410},{record_id:'H7',label:'讨论',parent_id:'H3',x:760,y:410}],
  '哪些服务属于同一上位类别？','父子边决定包含关系，横向位置只为排版。','假设服务树；同层节点尺寸相同不表示使用量相同。'),
 spec('09',2,'展品信息分类树','层级型','tree',[
  {record_id:'H1',label:'展品',parent_id:'',x:450,y:170},{record_id:'H2',label:'实体',parent_id:'H1',x:240,y:290},
  {record_id:'H3',label:'数字',parent_id:'H1',x:660,y:290},{record_id:'H4',label:'纸本',parent_id:'H2',x:140,y:410},
  {record_id:'H5',label:'模型',parent_id:'H2',x:340,y:410},{record_id:'H6',label:'音频',parent_id:'H3',x:560,y:410},{record_id:'H7',label:'视频',parent_id:'H3',x:760,y:410}],
  '实体和数字材料如何建立检索层次？','先按载体分父类，再按形态分子类。','教学分类，不宣称覆盖全部展品或本体关系。'),
 spec('10',1,'五日借阅量条形图','编年型','bars',rows(['周一','周二','周三','周四','周五'],[40,55,35,70,50],'册'),
  '五日中哪天借阅量最多？','周四70册最高，五日合计250册。','模拟日总量，没有逐读者数据；从五天不能外推长期趋势。'),
 spec('10',2,'四个阅读点座位点图','编目型','dots',rows(['阅读点A','阅读点B','阅读点C','阅读点D'],[12,24,18,30],'座'),
  '哪个阅读点可提供更多座位？','D点30座最多，四点合计84座。','模拟清单；圆点位置编码座位数，圆面积固定。'),
 spec('11',1,'阅读时间文字重复编码','编目型','textplot',rows(['阅读','写作','讨论'],[30,20,10],'分钟'),
  '文字本身能否承载定量重复规则？','每个词单元代表5分钟，三个活动分别重复6、4、2次。','演示时间，不是时间使用调查；不能用字体视觉面积替代标注数值。',{symbol_unit:5}),
 spec('11',2,'活动参与文字阵列','编目型','textplot',rows(['书会','讲座','工作坊'],[25,15,20],'人'),
  '把标签变为重复单元后如何保留精确读数？','每个词单元代表5人；词长差异不能被读成参与量差异。','模拟参与量；不同词的字数和着墨量不同，比较须依据单元数和数字。',{symbol_unit:5}),
 spec('12',1,'机械铅笔部件解剖','编目型','anatomy',[
  {record_id:'A1',label:'按帽',x:180,y:300},{record_id:'A2',label:'笔杆',x:330,y:300},{record_id:'A3',label:'夹持机构',x:510,y:300},{record_id:'A4',label:'笔尖',x:700,y:300}],
  '部件名称如何与结构位置对应？','引线编号一一绑定按帽、笔杆、夹持机构、笔尖。','示意构造，非制造图；间距为展开排版距离，不能当实际尺寸。'),
 spec('12',2,'台灯部件解剖','编目型','anatomy',[
  {record_id:'A1',label:'灯罩',x:180,y:300},{record_id:'A2',label:'转轴',x:330,y:300},{record_id:'A3',label:'支臂',x:510,y:300},{record_id:'A4',label:'底座',x:700,y:300}],
  '结构与名称如何避免交叉引线造成误认？','标号与构件保持相同方向顺序，转轴作为关系部件独立命名。','虚构台灯，仅说明形态；不包含电气或维修指导。'),
 spec('13',1,'信息设计方向虚构履历','编年型','resume',[
  {record_id:'R1',label:'视觉训练',period:'2022',category:'学习'},{record_id:'R2',label:'资料整理',period:'2023',category:'实践'},
  {record_id:'R3',label:'图表项目',period:'2024',category:'实践'},{record_id:'R4',label:'作品汇编',period:'2025',category:'交付'}],
  '经历时间线与能力目录如何分工？','主栏呈现四段经历，侧栏使用文本能力标签，不用无依据技能百分比。','完全虚构人物经历，不代表用户或任何真实求职者。',{skills:['资料核对','数据整理','版式设计']}),
 spec('13',2,'文化项目方向虚构履历','编年型','resume',[
  {record_id:'R1',label:'项目培训',period:'2021',category:'学习'},{record_id:'R2',label:'活动协助',period:'2022',category:'实践'},
  {record_id:'R3',label:'展览协调',period:'2024',category:'实践'},{record_id:'R4',label:'档案交付',period:'2026',category:'交付'}],
  '经历间有空档时是否应伪造连续性？','保持真实的非连续年份结构，不用连续面积暗示每年都有经历。','虚构履历，无真实雇主、证书或个人信息。',{skills:['进度协调','文案编辑','材料归档']}),
 spec('14',1,'社区图书角手绘盘点','编目型','sketch',rows(['文学','科普','艺术','童书'],[35,25,20,40],'册'),
  '手绘感能否与准确数量并存？','线条有轻微非规则边缘，条长仍采用统一零点；总数120册。','模拟盘点；手绘造型不得改变标尺。'),
 spec('14',2,'展览动线手绘草图','地理图型','sketchmap',[
  {record_id:'S1',label:'入口',x:0,y:0},{record_id:'S2',label:'主展区',x:150,y:100},{record_id:'S3',label:'互动区',x:330,y:80},{record_id:'S4',label:'出口',x:400,y:260}],
  '概念动线草图如何避免被当作精确导航图？','草图将入口、展区和出口的连接拓扑放在首位。','纯概念空间，坐标为画布布局单位，不代表米或实测比例。'),
 spec('15',1,'三类活动季度排程','编年型','hybrid',[
  {record_id:'Q1',label:'书会',period:'Q1',value:2,unit:'场'},{record_id:'Q2',label:'书会',period:'Q2',value:3,unit:'场'},
  {record_id:'Q3',label:'讲座',period:'Q1',value:1,unit:'场'},{record_id:'Q4',label:'讲座',period:'Q2',value:2,unit:'场'},
  {record_id:'Q5',label:'工作坊',period:'Q1',value:3,unit:'场'},{record_id:'Q6',label:'工作坊',period:'Q2',value:1,unit:'场'}],
  '如何同时按活动类型查找并比较季度变化？','行编码类型、列编码季度、数字给出次数，季度合计6与6但内部构成不同。','模拟活动，季度列不可任意互换；场次与参与人数无关。'),
 spec('15',2,'修复批次时间目录','编年型','hybrid',[
  {record_id:'B1',label:'纸本',period:'2024',value:8,unit:'件'},{record_id:'B2',label:'纸本',period:'2025',value:12,unit:'件'},
  {record_id:'B3',label:'照片',period:'2024',value:6,unit:'件'},{record_id:'B4',label:'照片',period:'2025',value:4,unit:'件'},
  {record_id:'B5',label:'手稿',period:'2024',value:3,unit:'件'},{record_id:'B6',label:'手稿',period:'2025',value:5,unit:'件'}],
  '总批次数变化是否由所有类别同时增加造成？','2024合计17、2025合计21，但照片由6降到4。','模拟修复记录；件数不能反推修复工时或价值。'),
 spec('16',1,'立体展架轴测示意','层级型','iso3d',[
  {record_id:'I1',label:'下层',level:1,x:150,y:170},{record_id:'I2',label:'中层',level:2,x:350,y:250},{record_id:'I3',label:'上层',level:3,x:550,y:330}],
  '轴测如何表达展架层级而不制造数量错觉？','三个等规格台面以错位轴测表示层次，标号给出层级。','概念展架，轴测面的可见面积不是容量或陈列数量。'),
 spec('16',2,'图书馆分区轴测导览','地理图型','iso3d',[
  {record_id:'I1',label:'借阅区',level:1,x:120,y:180},{record_id:'I2',label:'讨论区',level:1,x:340,y:260},{record_id:'I3',label:'自习区',level:1,x:560,y:180}],
  '立体导览里什么对应真实空间，什么只是视角？','区域落位与文字绑定，等轴测深度用于表达空间邻接。','虚构空间；没有楼层高度或面积测量，不可作为建筑图。'),
 spec('17',1,'阅读反馈词频云','编目型','wordcloud',rows(['安静','明亮','舒适','方便','拥挤','专注'],[12,9,8,7,4,3],'次'),
  '词云怎样展示频次又避免视觉面积误判？','最大词为安静12次；旁列精确频数，禁止用排布位置解释情绪关系。','合成词频，共43个词元；没有真实访谈，不是情绪调查。'),
 spec('17',2,'展览留言词频云','编目型','wordcloud',rows(['清晰','有趣','互动','新颖','易读','期待'],[14,11,9,7,6,4],'次'),
  '频次是否等于观众赞同比例？','清晰14次最多，但词元总数51不等于51名受访者。','合成语料；重复词不等于独立受访者，不能计算满意度。'),
];

export const isoCases=[
 {n:2,title:'阅读点借阅人次图符比较',glyph:'person',concept:'借阅人次',en:'borrowing visits',unit:10,values:[30,50,25],labels:['阅读点A','阅读点B','阅读点C'],logic:'编目型',keep:'头部圆形、躯干和双腿分叉',omit:'面部、衣褶、性别与个体身份',question:'25人次如何避免画成3个完整图符？'},
 {n:3,title:'三期馆藏增量图符',glyph:'book',concept:'新增图书',en:'new books',unit:20,values:[80,120,60],labels:['第一期','第二期','第三期'],logic:'编年型',keep:'双页展开与中缝',omit:'书名、页码、封面纹理',question:'不同时期是否采用完全相同的图符单位？'},
 {n:4,title:'三种出行方式单位重复',glyph:'vehicle',concept:'出行人次',en:'travel visits',unit:5,values:[20,35,15],labels:['步行','骑行','公交'],logic:'编目型',keep:'统一圆头人形作为出行计数单元',omit:'车型、肢体差异与透视',question:'为什么不让公交图标比步行图标更大？'},
 {n:5,title:'展览物料分批入库图符',glyph:'box',concept:'物料件数',en:'material items',unit:4,values:[12,18,8],labels:['批次一','批次二','批次三'],logic:'编年型',keep:'方箱外轮廓与封口线',omit:'纸面皱褶、商标、光影',question:'18件在每图符4件的规则下如何处理余数？'},
];

export const gestaltRules=[
 ['G01','接近律','Proximity','间距较小的元素容易形成分组','缩小组内距离、扩大组间距离','颜色分组可能与空间分组竞争'],
 ['G02','相似律','Similarity','形状或颜色相同的元素容易被视作一组','保持同组形状/颜色一致','相似外观不能暗示未经证实的同类'],
 ['G03','良好连续律','Good-Continuation','轮廓倾向沿平滑方向被组织','明确交叉处的延续方向','路径顺滑不等于存在真实因果关系'],
 ['G04','共同命运律','Common-Fate','同时沿相近方向运动的元素容易成组','统一同组运动方向与速度','静态平行箭头只能提示运动，不能验证共同命运'],
 ['G05','共同区域律','Common-Region','处于共同有界区域的元素容易成组','以克制边框或底色建立区域','区域边界不应凭空创造数据分类'],
 ['G06','连接律','Connectedness','明确相连的元素容易形成知觉单元','用线或连续色带表达真实关系','线宽不编码数量时应保持一致'],
 ['G07','同步律','Synchrony','同时出现或变化的元素容易成组','在固定位置采用共同的时间变化','时间同步不等同于运动方向一致'],
 ['G08','闭合律','Closure','不完整边界可被组织成完整轮廓','控制开口大小和方向','过大开口可能打断闭合，实际阈值需测试'],
 ['G09','对称律','Symmetry','镜像对应关系可加强整体组织','比较镜像与同量非镜像布局','对称不自动等于信息正确或美感更高'],
 ['G10','平行律','Parallelism','方向平行的轮廓可形成分组线索','统一线段方向并设置少量偏离','平行与连续、接近可能共同影响判断'],
 ['G11','图底关系','Figure-Ground','边界归属使部分区域成为前景','控制正负形与对比，支持轮廓分离','可逆图形并无唯一固定前景'],
 ['G12','良好形态原则','Pragnanz','视觉组织倾向于相对稳定、规则、简明的形式','减少无依据的几何扰动，保留必要信息','这是组织总原则，不能以简化为由删掉真实数据'],
];
