#!/usr/bin/env node
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QDIR = path.join(ROOT, 'content', 'questions');
const ODIR = path.join(ROOT, 'content', 'oral');
const UFILE = path.join(ROOT, 'content', 'unterrichtung', 'questions.json');

function readJsonSafe(s) { return JSON.parse(s.replace(/^\uFEFF/, '')); }
const hasArabic = (s='') => /[\u0600-\u06FF]/.test(s);
const hasLatin = (s='') => /[A-Za-zÄÖÜäöüß]/.test(s);
const hasHarakat = (s='') => /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/.test(s);
const problems = []; const warnings = [];
function bad(id, msg) { if(String(msg).startsWith('WARN:')) warnings.push({id,msg:String(msg).replace(/^WARN: /,'')}); else problems.push({ id, msg }); }

async function loadDir(dir) {
  const out = [];
  for (const f of (await readdir(dir)).filter(x=>x.endsWith('.json')).sort()) {
    const raw = await readFile(path.join(dir,f),'utf8');
    const data = readJsonSafe(raw);
    for (const q of (Array.isArray(data)?data:[])) out.push({file:f, q});
  }
  return out;
}

const seen = new Set();
function checkQuestion(q, file) {
  const id = q.id || `${file}:<no-id>`;
  if (!q.id) bad(id,'missing id');
  if (seen.has(id)) bad(id,'duplicate id'); seen.add(id);
  if (!q.section) bad(id,'missing section');
  if (![1,2,3].includes(q.level)) bad(id,'invalid level');
  if (!['single','multiple'].includes(q.type)) bad(id,'invalid type');
  for (const lang of ['de','ar']) {
    const side = q[lang];
    if (!side) { bad(id,`missing ${lang}`); continue; }
    if (!side.q || !String(side.q).trim()) bad(id,`${lang}.q missing`);
    if (!Array.isArray(side.options) || side.options.length < 2) bad(id,`${lang}.options invalid`);
    else side.options.forEach((o,i)=>{ if(!String(o||'').trim()) bad(id,`${lang}.options[${i}] empty`); });
    if (!side.explanation || !String(side.explanation).trim()) bad(id,`${lang}.explanation missing`);
  }
  if (q.de && q.ar) {
    if ((q.de.options?.length||0) !== (q.ar.options?.length||0)) bad(id,'DE/AR option count mismatch');
    if (!hasLatin(q.de.q||'')) bad(id,'DE q has no latin text');
    if (!hasArabic(q.ar.q||'')) bad(id,'AR q has no Arabic text');
    const arBlob = [q.ar.q, ...(q.ar.options||[]), q.ar.explanation||''].join(' ');
    if (!hasHarakat(arBlob)) bad(id,'WARN: AR missing diacritics (tashkeel)');
    const deBlob = [q.de.q, ...(q.de.options||[])].join(' ');
    if (hasArabic(deBlob)) bad(id,'DE contains Arabic chars');
  }
  const correct = (q.correct ?? q.de?.correct ?? []);
  if (!Array.isArray(correct) || correct.length===0) bad(id,'missing correct');
  else {
    const max = (q.de?.options?.length||0)-1;
    for (const c of correct) if (!Number.isInteger(c) || c<0 || c>max) bad(id,`correct index out of range: ${c}`);
    const arCorrect = q.ar?.correct;
    if (Array.isArray(arCorrect)) {
      const a = [...correct].sort().join(','); const b=[...arCorrect].sort().join(',');
      if (a!==b) bad(id,`DE/AR correct mismatch (${a} vs ${b})`);
    }
  }
  if (q.type==='single' && correct.length!==1) bad(id,'single choice but correct length != 1');
}

async function checkOral(obj, file) {
  const id = obj.id || `${file}:<no-id>`;
  if (!obj.id) bad(id,'oral missing id');
  if (seen.has(id)) bad(id,'duplicate id'); seen.add(id);
  for (const k of ['situation','question']) {
    if (!obj[k] || !String(obj[k]).trim()) bad(id,`oral missing ${k}`);
    if (!obj[k+'Ar'] || !String(obj[k+'Ar']).trim()) bad(id,`oral missing ${k}Ar`);
  }
  for (const k of ['expected','expectedAr','criteria','criteriaAr']) {
    if (!Array.isArray(obj[k]) || obj[k].length===0) bad(id,`oral missing ${k}`);
  }
  if (obj.situationAr && !hasHarakat(String(obj.situationAr))) bad(id,'WARN: oral AR missing tashkeel');
  if (obj.questionAr && !hasHarakat(String(obj.questionAr))) bad(id,'WARN: oral AR question missing tashkeel');
}

const qFiles = await loadDir(QDIR);
for (const {file,q} of qFiles) checkQuestion(q,file);
try {
  const oral = await loadDir(ODIR);
  for (const {file,q} of oral) checkOral(q,file);
} catch {}
try {
  const raw = await readFile(UFILE,'utf8');
  for (const q of readJsonSafe(raw)) checkQuestion(q,'unterrichtung/questions.json');
} catch {}

console.log(`checked questions/oral entries: ${seen.size}`);
console.log(`problems: ${problems.length}`); console.log(`warnings: ${warnings.length}`);
const byMsg = new Map();
for (const p of problems) byMsg.set(p.msg, (byMsg.get(p.msg)||0)+1);
for (const p of warnings) byMsg.set('WARN: '+p.msg, (byMsg.get('WARN: '+p.msg)||0)+1);
for (const [msg,n] of [...byMsg.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30)) console.log(`${n}\t${msg}`);
if (warnings.length) { console.log('--- warnings (first 10) ---'); for (const p of warnings.slice(0,10)) console.log(p.id+'\t'+p.msg); }
if (problems.length) {
  console.log('--- first 20 ---');
  for (const p of problems.slice(0,20)) console.log(`${p.id}\t${p.msg}`);
  process.exit(1);
}
