import { createHash } from 'node:crypto';

export const FIELD_NAMES = {
  '01': ['风格本体与立场', 'Medium and stance'], '02': ['色彩语法', 'Color grammar'],
  '03': ['光线逻辑', 'Lighting logic'], '04': ['构图规则', 'Composition'],
  '05': ['尺度关系', 'Scale relationships'], '06': ['造型与线质', 'Shape and line'],
  '07': ['三级边缘控制', 'Hard soft and lost edges'], '08': ['完成度分配', 'Finish allocation'],
  '09': ['材质与肌理', 'Material and texture'], '10': ['主体与场景规则', 'Subject context relationship'],
  '11': ['信息密度', 'Information density'], '12': ['视觉锚点', 'Visual anchor'],
  '13': ['视觉张力', 'Visual tension'], '14': ['版式与字体规范', 'Layout and typography'],
  '15': ['图形符号几何约束', 'Symbol geometry'], '16': ['负向防跑偏禁令', 'Negative constraints'],
};
export const CATEGORIES = ['portrait', 'product', 'space', 'poster', 'infographic'];
export const MODES = ['strict', 'balanced', 'transfer'];
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const ordered = obj => Object.entries(obj).sort(([a], [b]) => Number(a) - Number(b));
const check = (ok, message) => { if (!ok) throw new Error(message); };
const exact = (obj, keys, label) => {
  check(plain(obj), `${label}: expected object`);
  check(Object.keys(obj).sort().join('|') === [...keys].sort().join('|'), `${label}: invalid keys`);
};
const bilingual = (x, label) => {
  exact(x, ['zh', 'en'], label);
  check(nonempty(x.zh) && nonempty(x.en), `${label}: both zh and en are required`);
};
const range = (x, max, label) => check(Array.isArray(x) && x.length === 2 &&
  x.every(n => Number.isFinite(n) && n >= 0 && n <= max) && x[0] <= x[1], `${label}: invalid range`);
const aspect = x => typeof x === 'string' && /^\d{1,4}:\d{1,4}$/.test(x) && x.split(':').every(n => Number(n) > 0);

export function validateProfile(p) {
  exact(p, ['schema_version', 'id', 'name', 'source', 'excluded_content', 'fields', 'metrics'], 'profile');
  check(p.schema_version === '1.0', 'Unsupported schema_version');
  check(/^SC-\d{4}$/.test(p.id), 'id must be SC-0000 format');
  bilingual(p.name, 'name');
  exact(p.source, ['type', 'label', 'category', 'aspect_ratio', 'limitations'], 'source');
  check(['original-demo', 'reference-image', 'multi-reference'].includes(p.source.type), 'Invalid source type');
  check(nonempty(p.source.label) && nonempty(p.source.limitations), 'Source and limitations are required');
  check(CATEGORIES.includes(p.source.category) && aspect(p.source.aspect_ratio), 'Invalid source category/aspect_ratio');
  check(Array.isArray(p.excluded_content), 'excluded_content must be an array');
  for (const [i, item] of p.excluded_content.entries()) {
    exact(item, ['zh', 'en', 'replacement'], `excluded_content[${i}]`);
    check(nonempty(item.zh) && nonempty(item.en), 'Excluded nouns must be bilingual');
    bilingual(item.replacement, 'replacement');
  }
  check(plain(p.fields), 'fields must be an object');
  for (const id of Object.keys(FIELD_NAMES)) check(Object.hasOwn(p.fields, id), `Missing field ${id}`);
  for (const [id, f] of Object.entries(p.fields)) {
    check(/^(0[1-9]|[1-9]\d)$/.test(id), `Invalid field id ${id}`);
    exact(f, ['zh', 'en', 'confidence', 'evidence'], `fields.${id}`);
    check(nonempty(f.zh) && nonempty(f.en) && nonempty(f.evidence), `Incomplete field ${id}`);
    check(['observed', 'inferred', 'unknown'].includes(f.confidence), `Invalid confidence ${id}`);
  }
  exact(p.metrics, ['palette', 'whitespace', 'stroke_px', 'texture_strength'], 'metrics');
  check(Array.isArray(p.metrics.palette) && p.metrics.palette.length >= 2 && p.metrics.palette.length <= 8, 'Palette needs 2–8 colors');
  for (const color of p.metrics.palette) {
    exact(color, ['role', 'hex', 'weight'], 'palette color');
    check(nonempty(color.role) && /^#[0-9A-Fa-f]{6}$/.test(color.hex), 'Invalid palette role/HEX');
    check(Number.isFinite(color.weight) && color.weight > 0 && color.weight <= 1, 'Invalid palette weight');
  }
  check(new Set(p.metrics.palette.map(c => c.role)).size === p.metrics.palette.length, 'Duplicate palette roles');
  check(Math.abs(p.metrics.palette.reduce((sum, c) => sum + c.weight, 0) - 1) < 0.000001, 'Palette weights must sum to 1');
  range(p.metrics.whitespace, 1, 'whitespace'); range(p.metrics.stroke_px, 100, 'stroke_px');
  range(p.metrics.texture_strength, 1, 'texture_strength');
  return p;
}

export function validateRequest(r) {
  check(plain(r), 'request must be an object');
  const allowed = ['subject', 'category', 'mode', 'state', 'background', 'focus', 'aspect_ratio', 'text', 'data', 'series', 'preserve_semantic_colors', 'english'];
  check(Object.keys(r).every(k => allowed.includes(k)), 'Unknown request field');
  check(nonempty(r.subject) && r.subject.length <= 4000, 'subject is required (1–4000 characters)');
  check(CATEGORIES.includes(r.category), 'Invalid target category');
  check(r.mode === undefined || MODES.includes(r.mode), 'Invalid mode');
  for (const key of ['state', 'background', 'focus', 'text']) if (r[key] !== undefined) check(typeof r[key] === 'string', `${key} must be a string`);
  if (r.aspect_ratio !== undefined) check(aspect(r.aspect_ratio), 'Invalid aspect_ratio');
  if (r.preserve_semantic_colors !== undefined) check(typeof r.preserve_semantic_colors === 'boolean', 'preserve_semantic_colors must be boolean');
  if (r.data !== undefined) check(Array.isArray(r.data) && r.data.every(plain), 'data must be an array of records');
  if (r.english !== undefined) {
    check(plain(r.english) && Object.keys(r.english).every(k => ['subject', 'state', 'background', 'focus'].includes(k)), 'english may only translate subject/state/background/focus');
    for (const [k, v] of Object.entries(r.english)) check(nonempty(v) && r[k] !== undefined, `Invalid english.${k} translation`);
  }
  if (r.series !== undefined) {
    exact(r.series, ['index', 'total', 'shared_anchor'], 'series');
    check(Number.isInteger(r.series.index) && Number.isInteger(r.series.total) && r.series.index >= 1 &&
      r.series.total >= r.series.index && r.series.total <= 100 && nonempty(r.series.shared_anchor), 'Invalid series');
  }
  return r;
}

// Sorted recursive serialization: JSON key order never changes the style identity.
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (plain(value)) return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
export function fingerprint(p) {
  const style = Object.fromEntries(Object.entries(p.fields).map(([id, f]) => [id, { zh: f.zh, en: f.en }]));
  return createHash('sha256').update(canonical({ fields: style, metrics: p.metrics })).digest('hex');
}

export function contentLeaks(p) {
  const leaks = [];
  // Field 16 may explicitly forbid a source noun. It is not a positive style instruction.
  for (const [id, f] of Object.entries(p.fields).filter(([id]) => id !== '16')) {
    for (const noun of p.excluded_content) for (const lang of ['zh', 'en']) {
      const needle = noun[lang].toLowerCase(), hay = f[lang].toLowerCase();
      const match = lang === 'zh' ? hay.includes(needle) : hay.match(new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i'));
      if (match) leaks.push({ field: id, language: lang, noun: noun[lang] });
    }
  }
  return leaks;
}

const categoryRules = {
  portrait: ['以姿态轮廓、表情和手部为焦点；抽象程度遵从母版，背景从简', 'Prioritize gesture, expression and hands; retain the template abstraction and simplify context'],
  product: ['以结构分型线、外轮廓和关键转折为焦点；金属玻璃用母版线质与留白表示', 'Prioritize silhouette, seams and structural turns; translate metal and glass through template marks and reserved ground'],
  space: ['以空间入口和主要体量为焦点；保持结构合理，远近层次采用母版媒介表达', 'Prioritize the spatial entry and main masses; preserve plausible structure and express depth in the template medium'],
  poster: ['以目标文字、字怀内白和核心符号为焦点；图文分区，文字逐字保留', 'Prioritize exact lettering, counters and the central symbol; separate text and graphics and preserve supplied text verbatim'],
  infographic: ['以主数据、图例和标签为焦点；装饰不得覆盖读数，比例尺和数据值优先', 'Prioritize data, legends and labels; keep decoration away from readings and preserve scales and values'],
};
const modeNames = { strict: '严格复刻', balanced: '均衡克隆', transfer: '跨界迁移' };

export function compile(profile, request = null) {
  validateProfile(profile);
  const leaks = contentLeaks(profile);
  check(leaks.length === 0, `Source content leaked into fixed style: ${JSON.stringify(leaks)}`);
  if (request) validateRequest(request);
  const p = structuredClone(profile), r = request ? structuredClone(request) : null;
  const mode = r?.mode ?? (r && r.category !== p.source.category ? 'transfer' : 'balanced');
  if (mode === 'strict' && r) check(r.category === p.source.category && (!r.aspect_ratio || r.aspect_ratio === p.source.aspect_ratio), 'Strict mode conflicts with a new category/aspect ratio; use balanced or transfer');
  const core = ['01', '02', '03', '06', '07', '09', '16'];
  const locked = (mode === 'strict' ? Object.keys(p.fields) : mode === 'balanced' ? [...core, '11'] : core).sort();
  const adaptable = Object.keys(p.fields).filter(id => !locked.includes(id)).sort();
  const palette = p.metrics.palette.map(c => `${c.role} ${c.hex} ${(c.weight * 100).toFixed(1)}%`).join(', ');
  const slot = !r;
  const semantic = r?.category === 'infographic' || r?.preserve_semantic_colors === true;
  const rules = slot ? ['随目标品类转移刻画重心，不引入源图具体物象', 'Move the focal finish to the target category without importing source objects'] : categoryRules[r.category];
  const bridge = {
    category: r?.category ?? '{{category}}',
    color: semantic ? [
      `装饰色采用 ${palette}；数据编码色、安全色和图例含义优先，禁止强制投影造成语义改变`,
      `Use ${palette} for decoration; semantic data colors, safety colors and legend meanings take precedence over palette projection`,
    ] : [`将新主体固有色映射到 ${palette}；以明度和形状保留可辨识性`, `Project local colors into ${palette}; retain recognizability through value and shape`],
    material: [`用字段01、06、07、09的媒介、线质、边缘和肌理表达新材质，禁止自动添加写实反射或额外光源`,
      'Render new materials using fields 01, 06, 07 and 09; do not introduce realistic reflections or extra light sources'],
    density: mode === 'strict' ? ['沿用原构图、视角、主次尺度与留白范围；内容只在原槽位替换',
      'Preserve the source layout, viewpoint, scale hierarchy and whitespace range; replace content within existing slots'] : [
      `留白目标 ${(p.metrics.whitespace[0] * 100).toFixed(0)}–${(p.metrics.whitespace[1] * 100).toFixed(0)}%；多元素分组，少元素用原媒介纹理维持节奏；不得补造数据或遮挡文字${mode === 'transfer' ? '；构图、透视、网格服从新载体' : '；允许视角与景别随主体调整'}`,
      `Target ${(p.metrics.whitespace[0] * 100).toFixed(0)}–${(p.metrics.whitespace[1] * 100).toFixed(0)}% whitespace; group numerous elements and use same-medium texture for sparse subjects; never invent data or obscure text${mode === 'transfer' ? '; adapt composition, perspective and grid to the new format' : '; adapt viewpoint and framing to the subject'}`],
    focus: rules,
    priority: ['准确数据、比例尺、语义编码、文字可读性 > 风格锁定 > 主题装饰；冲突时说明例外，不静默破坏信息',
      'Accurate data, scales, semantic encoding and legible text > style locks > decoration; disclose conflicts rather than silently corrupting information'],
  };
  const variables = {
    subject: r?.subject ?? '{{subject}}', state: r?.state ?? (slot ? '{{state}}' : ''),
    background: r?.background ?? (slot ? '{{background}}' : ''), focus: r?.focus ?? (slot ? '{{focus}}' : ''),
    aspect_ratio: r?.aspect_ratio ?? (slot ? '{{aspect_ratio}}' : p.source.aspect_ratio),
    text: r?.text ?? (slot ? '{{text}}' : ''), data: r?.data ?? [], series: r?.series ?? null,
  };
  const englishVariables = { ...variables, ...r?.english };
  const meta = lang => lang === 'zh' ? {
    风格编号: p.id, 风格名称: p.name.zh, 风格指纹: fingerprint(p), 当前模式: slot ? '纯提取母版' : '风格应用',
    锁定强度: modeNames[mode], 锁定字段: locked, 转译字段: adaptable,
    原图剔除项: p.excluded_content.map(x => x.zh),
    证据状态: Object.fromEntries(Object.entries(p.fields).map(([id, f]) => [id, f.confidence])),
    主题英译: slot ? '通用槽位' : r?.english ? '使用请求中的英译；文案与数据保留原文' : '未提供英译，保留原始主题；本地工具不自动翻译',
  } : {
    style_id: p.id, style_name: p.name.en, style_fingerprint: fingerprint(p), current_mode: slot ? 'extraction_template' : 'style_application',
    lock_mode: mode, locked_fields: locked, adaptive_fields: adaptable,
    excluded_source_content: p.excluded_content.map(x => x.en),
    evidence_status: Object.fromEntries(Object.entries(p.fields).map(([id, f]) => [id, f.confidence])),
    subject_translation: slot ? 'generic_slots' : r?.english ? 'request_translations; exact text and data preserved' : 'original_input_preserved; local compiler does not translate',
  };
  const fixed = lang => Object.fromEntries(ordered(p.fields).map(([id, f]) => [`${id}_${FIELD_NAMES[id]?.[lang === 'zh' ? 0 : 1] ?? (lang === 'zh' ? '扩展字段' : 'Extension')}`, f[lang]]));
  const metricsZh = { 调色盘: p.metrics.palette.map(c => ({ 角色: c.role, 色值: c.hex, 比例: c.weight })), 留白比例区间: p.metrics.whitespace, 基准线宽像素区间: p.metrics.stroke_px, 肌理强度区间: p.metrics.texture_strength };
  const zh = {
    元数据: meta('zh'), 固定风格区: { 字段: fixed('zh'), 数值约束: metricsZh },
    自适应转译区: { 目标品类: bridge.category, 固有色投影: bridge.color[0], 材质转译: bridge.material[0], 疏密重排: bridge.density[0], 焦点转移: bridge.focus[0], 冲突优先级: bridge.priority[0] },
    可变主题区: { 主体对象: variables.subject, 形态状态: variables.state, 空间背景: variables.background, 焦点细节: variables.focus, 画幅比例: variables.aspect_ratio, 目标文字: variables.text, 原始数据: variables.data, 系列: variables.series },
  };
  const en = {
    metadata: meta('en'), fixed_style: { fields: fixed('en'), metrics: p.metrics },
    adaptive_translation: { target_category: bridge.category, color_projection: bridge.color[1], material_translation: bridge.material[1], density_reflow: bridge.density[1], focal_transfer: bridge.focus[1], conflict_priority: bridge.priority[1] },
    variable_subject: englishVariables,
  };
  // Both Chinese prose versions include EVERY field and constraint. "Simple" refers to the sentence format, not a lossy summary.
  const styleText = ordered(p.fields).map(([id, f]) => `${id}${FIELD_NAMES[id]?.[0] ?? '扩展字段'}：${f.zh}`).join('；');
  const metricsText = `数值约束：${JSON.stringify(metricsZh)}。`;
  const bridgeText = Object.values(zh.自适应转译区).join('；');
  const subjectText = `可变主题：${JSON.stringify(zh.可变主题区)}。`;
  const locksText = `档位：${modeNames[mode]}；锁定字段：${locked.join('、')}；可转译字段：${adaptable.join('、')}。`;
  const simple = `${locksText}${styleText}。${metricsText}转译：${bridgeText}。${subjectText}`;
  const natural = `固定风格段\n请以以下视觉机制创作：${styleText}。${metricsText}${locksText}\n\n自适应转译段\n${bridgeText}。\n\n可变主题段\n${subjectText}\n\n换主题时保留固定风格段，重新生成转译段和主题段。若新请求改变媒介、色彩或线质，先作为新风格版本另存。`;
  return { zh, en, simple, natural };
}

export function renderMaster(result) {
  return `# 四版可复用风格提示词母版\n\n## 版本1｜中文 JSON\n\n\`\`\`json\n${JSON.stringify(result.zh, null, 2)}\n\`\`\`\n\n## 版本2｜English JSON\n\n\`\`\`json\n${JSON.stringify(result.en, null, 2)}\n\`\`\`\n\n## 版本3｜中文简易提示词\n\n${result.simple}\n\n## 版本4｜中文自然语言提示词\n\n${result.natural}\n`;
}
