import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { validateProfile, validateRequest, compile, fingerprint, contentLeaks } from '../core.mjs';
import { writeBundle, extract } from '../cli.mjs';
const root = path.resolve(import.meta.dirname, '../..');
const read = async f => JSON.parse(await fs.readFile(path.join(root, f), 'utf8'));
const profile = await read('03-风格库/SC-0001-三色几何模板印刷/style-profile.json');
const request = async category => read(`07-迁移测试/requests/${category}.json`);
const clone = () => structuredClone(profile);

test('complete evidence-aware bilingual profile is accepted; missing fields and empty translations fail', () => {
  assert.equal(validateProfile(profile), profile);
  const missing = clone(); delete missing.fields['07']; assert.throws(() => validateProfile(missing), /Missing field 07/);
  const untranslated = clone(); untranslated.fields['03'].en = ' '; assert.throws(() => validateProfile(untranslated), /Incomplete/);
  const noEvidence = clone(); delete noEvidence.fields['09'].evidence; assert.throws(() => validateProfile(noEvidence), /invalid keys/);
});

test('palette and numerical constraints reject NaN, invalid totals, duplicate roles, reversed bounds and bad HEX', () => {
  for (const mutate of [p => p.metrics.palette[0].hex = 'red', p => p.metrics.palette[0].weight = 0.5,
    p => p.metrics.palette[1].role = 'ground', p => p.metrics.whitespace = [0.9, 0.2],
    p => p.metrics.stroke_px = [NaN, 3], p => p.metrics.texture_strength = [-1, 0.1]]) {
    const p = clone(); mutate(p); assert.throws(() => validateProfile(p));
  }
});

test('source-content screening finds exact English nouns without matching innocent substrings', () => {
  const p = clone(); p.fields['06'].en += ' teapot';
  assert.deepEqual(contentLeaks(p), [{ field: '06', language: 'en', noun: 'teapot' }]);
  assert.throws(() => compile(p), /leaked/);
  p.fields['06'].en = 'sculpted curved outlines'; assert.equal(contentLeaks(p).length, 0);
  p.fields['06'].zh += '茶壶'; assert.equal(contentLeaks(p).length, 1);
});

test('source nouns are allowed in an explicitly requested new subject', () => {
  const r = compile(profile, { subject: '茶壶', category: 'product' });
  assert.equal(r.zh.可变主题区.主体对象, '茶壶');
  assert.equal(r.en.variable_subject.subject, '茶壶');
});

test('style fingerprint ignores key order and evidence notes, and detects actual style changes', () => {
  const p = clone(); p.fields = Object.fromEntries(Object.entries(p.fields).reverse());
  p.fields['01'].evidence = 'Reviewed'; assert.equal(fingerprint(p), fingerprint(profile));
  p.fields['06'].zh += '增加粗线'; assert.notEqual(fingerprint(p), fingerprint(profile));
});

test('all five categories retain fixed style and emit four complete versions without mutating inputs', async () => {
  const before = JSON.stringify(profile), template = compile(profile);
  for (const category of ['portrait', 'product', 'space', 'poster', 'infographic']) {
    const q = await request(category), snapshot = JSON.stringify(q), result = compile(profile, q);
    assert.deepEqual(result.zh.固定风格区, template.zh.固定风格区);
    assert.deepEqual(result.en.fixed_style, template.en.fixed_style);
    assert.equal(result.en.metadata.style_fingerprint, fingerprint(profile));
    assert.deepEqual(Object.keys(result), ['zh', 'en', 'simple', 'natural']);
    assert.deepEqual(result.zh.元数据.锁定字段, result.en.metadata.locked_fields);
    assert.deepEqual(result.zh.元数据.转译字段, result.en.metadata.adaptive_fields);
    for (const [id, f] of Object.entries(profile.fields)) {
      assert.equal(Object.values(result.zh.固定风格区.字段).includes(f.zh), true, id);
      assert.equal(Object.values(result.en.fixed_style.fields).includes(f.en), true, id);
      assert.ok(result.simple.includes(f.zh) && result.natural.includes(f.zh), id);
    }
    assert.equal(result.zh.可变主题区.主体对象, q.subject);
    assert.equal(result.en.variable_subject.subject, q.english?.subject ?? q.subject);
    assert.equal(JSON.stringify(q), snapshot);
  }
  assert.equal(JSON.stringify(profile), before);
});

test('automatic transfer releases layout; strict mode rejects incompatible category or frame', async () => {
  const q = await request('poster');
  const r = compile(profile, q);
  assert.equal(r.en.metadata.lock_mode, 'transfer');
  assert.ok(r.en.metadata.adaptive_fields.includes('04'));
  assert.throws(() => compile(profile, { ...q, mode: 'strict' }), /conflicts/);
  assert.throws(() => compile(profile, { subject: '花瓶', category: 'product', mode: 'strict', aspect_ratio: '1:1' }), /conflicts/);
});

test('series expansion preserves a common anchor, all locks, layout and style fingerprint', async () => {
  const results = [];
  for (let i = 1; i <= 3; i++) results.push(compile(profile, await read(`07-迁移测试/requests/series-${i}.json`)));
  assert.equal(new Set(results.map(r => r.en.metadata.style_fingerprint)).size, 1);
  assert.equal(new Set(results.map(r => r.en.variable_subject.series.shared_anchor)).size, 1);
  assert.equal(results[0].en.metadata.locked_fields.length, 16);
  assert.equal(results[0].en.metadata.adaptive_fields.length, 0);
  assert.equal(new Set(results.map(r => r.en.variable_subject.subject)).size, 3);
});

test('infographic values, text and semantic colors survive unchanged through all exports', async () => {
  const q = await request('infographic'), r = compile(profile, q);
  assert.deepEqual(r.en.variable_subject.data, q.data);
  assert.deepEqual(r.zh.可变主题区.原始数据, q.data);
  assert.equal(r.en.variable_subject.text, q.text);
  assert.equal(r.en.variable_subject.subject, q.english.subject);
  assert.equal(r.zh.可变主题区.主体对象, q.subject);
  assert.ok(r.simple.includes(JSON.stringify(q.data)) && r.natural.includes(JSON.stringify(q.data)));
  assert.match(r.en.adaptive_translation.color_projection, /semantic data colors/);
  assert.match(r.zh.自适应转译区.冲突优先级, /比例尺/);
});

test('pure extraction emits generic slots; populated requests emit no artificial default slots', async () => {
  const t = compile(profile);
  assert.equal(t.en.variable_subject.subject, '{{subject}}');
  assert.equal(t.en.adaptive_translation.target_category, '{{category}}');
  for (const category of ['product', 'poster', 'space', 'portrait', 'infographic']) assert.ok(!JSON.stringify(compile(profile, await request(category))).includes('{{'));
});

test('incremental style extension is retained in every version', () => {
  const p = clone(); p.fields['17'] = { zh: '边角预留署名区', en: 'Reserve a corner for a credit', confidence: 'inferred', evidence: '新增工程约束，待验证' };
  const r = compile(p); assert.match(r.simple, /边角预留署名区/);
  assert.equal(Object.keys(r.en.fixed_style.fields).length, 17);
});

test('single-field revision changes only that fixed field in compiled output', () => {
  const p = clone(), before = compile(p); p.fields['07'].zh += '，焦点边缘更清晰'; p.fields['07'].en += '; sharpen focal edges';
  const after = compile(p);
  const differences = Object.keys(before.zh.固定风格区.字段).filter(k => before.zh.固定风格区.字段[k] !== after.zh.固定风格区.字段[k]);
  assert.deepEqual(differences.map(k => k.slice(0, 2)), ['07']);
});

test('malformed requests, unknown keys and unsupported schema are rejected', () => {
  for (const q of [{ category: 'product' }, { subject: 'x', category: 'bad' }, { subject: 'x', category: 'product', data: {} },
    { subject: 'x', category: 'product', aspect_ratio: '0:2' }, { subject: 'x', category: 'product', mode: 'mystery' },
    { subject: 'x', category: 'product', extra: 'ignored?' }, { subject: 'x', category: 'product', series: { index: 3, total: 2, shared_anchor: 'a' } },
    { subject: 'x', category: 'product', english: { text: 'do not translate exact lettering' } }]) assert.throws(() => validateRequest(q));
  const p = clone(); p.schema_version = '2'; assert.throws(() => validateProfile(p), /schema_version/);
});

test('five saved demonstrations exactly match current compiler output (drift regression)', async () => {
  for (const c of ['portrait', 'product', 'space', 'poster', 'infographic']) {
    const r = compile(profile, await request(c));
    assert.deepEqual(await read(`07-迁移测试/outputs/${c}/prompt.zh.json`), r.zh);
    assert.deepEqual(await read(`07-迁移测试/outputs/${c}/prompt.en.json`), r.en);
    for (const [key, file] of [['simple', 'prompt.simple.zh.txt'], ['natural', 'prompt.natural.zh.txt']]) assert.equal(await fs.readFile(path.join(root, '07-迁移测试/outputs', c, file), 'utf8'), r[key] + '\n');
  }
});

test('export creates valid UTF-8 files and refuses overwriting a nonempty directory', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'style-clone-')); t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const out = path.join(temp, 'export'), r = compile(profile, await request('poster'));
  await writeBundle(out, r); assert.equal((await fs.readdir(out)).length, 5);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(out, 'prompt.zh.json'), 'utf8')), r.zh);
  await assert.rejects(writeBundle(out, r), /empty/);
  const cli = spawnSync(process.execPath, [path.join(root, '05-工具/cli.mjs'), 'compile', '--profile', path.join(root, '03-风格库/SC-0001-三色几何模板印刷/style-profile.json'), '--request', path.join(root, '07-迁移测试/requests/infographic.json'), '--out', path.join(temp, '中文路径')], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr); assert.match(cli.stdout, /Exported 4/);
});

test('vision adapter fails safely without credentials, on remote HTTP, and without exposing keys', async () => {
  await assert.rejects(extract({ image: 'x.png', out: 'x.json' }, {}), /requires/);
  await assert.rejects(extract({ image: 'x.png', out: 'x.json', 'api-url': 'http://example.com' }, { OPENAI_API_KEY: 'test-secret', STYLE_MODEL: 'mock' }), /HTTPS/);
});

test('vision adapter integration with local mock: image payload, valid JSON, malformed JSON, HTTP error, no overwrite', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'style-vision-')); t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const img = path.join(temp, 'sample.png'); await fs.writeFile(img, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=', 'base64'));
  let responseMode = 'ok', received;
  const server = http.createServer(async (req, res) => {
    let body = ''; for await (const chunk of req) body += chunk;
    received = JSON.parse(body);
    if (responseMode === 'error') { res.writeHead(401); res.end('secret-response-not-printed'); return; }
    const content = responseMode === 'invalid' ? '{invalid' : JSON.stringify(profile);
    res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const args = { image: img, out: path.join(temp, 'profile.json'), 'api-url': `http://127.0.0.1:${server.address().port}/v1/chat/completions` };
  const env = { OPENAI_API_KEY: 'mock-key-not-a-secret', STYLE_MODEL: 'mock-vision' };
  const p = await extract(args, env); assert.match(p.source.label, /sha256=/); assert.equal(p.source.type, 'reference-image');
  assert.match(received.messages[1].content[1].image_url.url, /^data:image\/png;base64,/);
  assert.equal(received.response_format.type, 'json_object');
  await assert.rejects(extract(args, env), /EEXIST/);
  responseMode = 'invalid'; await assert.rejects(extract({ ...args, out: path.join(temp, 'bad.json') }, env), /valid JSON/);
  await assert.rejects(fs.access(path.join(temp, 'bad.json')));
  responseMode = 'error'; await assert.rejects(extract(args, env), error => error.message.includes('HTTP 401') && !error.message.includes('secret-response'));
});
