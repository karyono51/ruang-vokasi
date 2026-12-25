#!/usr/bin/env node
/**
 * TBSM Migration Safety Gate
 * Jalankan dari root repository: node tools/migration-safety-gate.mjs [--full]
 * --full menjalankan pipeline lint, test, build, pemeriksaan repo dan test suite.
 * Tanpa --full: validasi statis konfigurasi, import lokal, referensi HTML/CSS,
 * global bridge, dan keberadaan alat pengujian. Tidak mengubah file proyek.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const FULL = process.argv.includes('--full');
const IGNORE_DIRS = new Set(['node_modules','.git','dist','.next','coverage']);
const TEXT_EXT = new Set(['.js','.mjs','.cjs','.ts','.tsx','.html','.css','.json']);
const results = [];
const add = (id, status, severity, detail, evidence='') => results.push({id,status,severity,detail,evidence});
const exists = p => fs.existsSync(path.join(ROOT,p));
const read = p => fs.readFileSync(path.join(ROOT,p),'utf8');
function walk(dir='') {
  const out=[];
  for (const ent of fs.readdirSync(path.join(ROOT,dir),{withFileTypes:true})) {
    const rel=path.posix.join(dir,ent.name);
    if(ent.isDirectory()){ if(!IGNORE_DIRS.has(ent.name)) out.push(...walk(rel)); }
    else if(TEXT_EXT.has(path.extname(ent.name).toLowerCase())) out.push(rel);
  }
  return out;
}
const files=walk();
const fileSet=new Set(files);
const readSafe=p=>{try{return read(p)}catch{return ''}};
function resolveLocal(src,spec) {
  const base=path.posix.normalize(path.posix.join(path.posix.dirname(src),spec.split('?')[0]));
  const candidates=[base,...['.ts','.tsx','.js','.mjs','.cjs','.json','.css','.d.ts'].map(x=>base+x),
    ...['index.ts','index.tsx','index.js','index.mjs'].map(x=>path.posix.join(base,x))];
  return candidates.find(x=>fileSet.has(x));
}
let importCount=0, unresolved=[];
for(const f of files){
  const s=readSafe(f);
  const re=/(?:import\s+(?:[^'"]*?\s+from\s+)?|export\s+[^'"]*?\s+from\s+|import\s*\()\s*['"]([^'"]+)['"]/g;
  for(const m of s.matchAll(re)){
    const spec=m[1]; if(!spec.startsWith('.')) continue;
    if(spec.endsWith('/')) continue; // potongan path yang disambung, bukan import utuh
    importCount++;
    if(!resolveLocal(f,spec) && !(f.startsWith('tools/') && resolveLocal('react/_',spec))) unresolved.push(`${f} -> ${spec}`);
  }
}
add('LOCAL_IMPORTS',unresolved.length?'FAIL':'PASS','P0',
  `${importCount} import relatif diperiksa; ${unresolved.length} tidak terselesaikan.`,
  unresolved.slice(0,30).join('\n'));

let htmlRefs=[], inlineHandlers=[];
for(const f of files.filter(x=>x.endsWith('.html'))){
  const s=readSafe(f);
  for(const m of s.matchAll(/<script\b([^>]*)>/gi)){
    const a=m[1], sm=a.match(/\bsrc\s*=\s*['"]([^'"]+)['"]/i);
    if(sm && !/^(https?:|\/\/|data:)/i.test(sm[1])){
      const p=path.posix.normalize(path.posix.join(path.posix.dirname(f),sm[1].split('?')[0]));
      if(!fileSet.has(p)) htmlRefs.push(`${f} -> ${sm[1]}`);
    }
    if(/\bon[a-z]+\s*=\s*(['"]).*?\1/i.test(a)) inlineHandlers.push(`${f}: script tag has inline event attr`);
  }
  for(const m of s.matchAll(/\bon([a-z]+)\s*=\s*(['"])(.*?)\2/gi)){
    inlineHandlers.push(`${f}: on${m[1]}="${m[3].slice(0,80)}"`);
  }
}
add('HTML_SCRIPT_REFS',htmlRefs.length?'WARN':'PASS','P1',
  `${htmlRefs.length} referensi script lokal tidak ditemukan.`,htmlRefs.slice(0,30).join('\n'));
add('INLINE_HTML_HANDLERS',inlineHandlers.length?'WARN':'PASS','P1',
  `${inlineHandlers.length} inline event handler ditemukan.`,inlineHandlers.slice(0,30).join('\n'));

const globalAssignments=[];
const listeners=[];
const runtime=[];
for(const f of files.filter(x=>/\.(js|mjs|cjs|ts|tsx)$/.test(x))){
  const s=readSafe(f);
  for(const m of s.matchAll(/\b(?:window|globalThis)\.([A-Za-z_$][\w$]*)\s*=/g))
    globalAssignments.push(`${f}: ${m[1]}`);
  for(const m of s.matchAll(/\b(addEventListener|removeEventListener)\s*\(\s*(['"])([^'"]+)\2/g))
    listeners.push(`${f}: ${m[1]}('${m[3]}')`);
  for(const [label,rx] of [['eval/Function',/\b(?:eval|new\s+Function)\s*\(/g],
    ['timer',/\b(?:setInterval|setTimeout)\s*\(/g],['storage',/\b(?:localStorage|sessionStorage)\./g],
    ['MutationObserver',/\bMutationObserver\b/g]]){
    for(const m of s.matchAll(rx)) runtime.push(`${label}: ${f}:${s.slice(0,m.index).split('\n').length}`);
  }
}
add('GLOBAL_BRIDGES',globalAssignments.length?'WARN':'PASS','P0',
  `${globalAssignments.length} penugasan window/globalThis terdeteksi; perlu kontrak dan pemakai.`,
  globalAssignments.slice(0,50).join('\n'));
add('EVENT_LIFECYCLE',listeners.length?'WARN':'PASS','P1',
  `${listeners.length} pendaftaran/penghapusan listener terdeteksi; verifikasi cleanup per lifecycle.`,
  listeners.slice(0,50).join('\n'));
add('RUNTIME_PATTERNS',runtime.length?'WARN':'PASS','P1',
  `${runtime.length} pola timer/storage/eval/observer ditemukan; bukan otomatis bug.`,
  runtime.slice(0,80).join('\n'));

for(const p of ['react/package.json','firebase.json','appwrite.json','tools/periksa.mjs','tools/audit-izin.mjs','tools/uji-semua.mjs']){
  add(`REQUIRED_${p.replace(/[^A-Za-z0-9]+/g,'_')}`,exists(p)?'PASS':'FAIL','P0',
    exists(p)?`Ditemukan ${p}.`:`File wajib tidak ditemukan: ${p}.`);
}
let pkg={};
try{pkg=JSON.parse(read('react/package.json'))}catch{}
for(const cmd of ['lint','test','build']){
  const ok=typeof pkg.scripts?.[cmd]==='string';
  add(`NPM_${cmd.toUpperCase()}`,ok?'PASS':'FAIL','P0',
    ok?`Script npm ${cmd} tersedia.`:`Script npm ${cmd} tidak tersedia.`);
}
for(const p of ['firebase.json','appwrite.json']){
  if(exists(p)){try{JSON.parse(read(p));add(`JSON_${p}`,'PASS','P0',`${p} valid JSON.`)}
    catch(e){add(`JSON_${p}`,'FAIL','P0',`${p} tidak valid JSON: ${e.message}`)}}
}

const commands = FULL ? [
  ['React lint',['run','lint'], 'react'],
  ['React tests',['test'], 'react'],
  ['React build',['run','build'], 'react'],
  ['Repository checks',['tools/periksa.mjs'], '.'],
  ['Appwrite permission audit',['tools/audit-izin.mjs'], '.'],
  ['Full automated suite',['tools/uji-semua.mjs'], '.']
] : [];
for(const [label,args,cwd] of commands){
  const isNpm=args[0]==='run'||args[0]==='test';
  const cmd=isNpm?'npm':'node';
  const actualArgs=isNpm?args:['.'+path.sep+args[0]];
  const run=spawnSync(cmd,actualArgs,{cwd:path.join(ROOT,cwd),stdio:'inherit',shell:process.platform==='win32'});
  const ok=run.status===0;
  add(`EXEC_${label.replace(/\W+/g,'_').toUpperCase()}`,ok?'PASS':'FAIL','P0',
    `${label}: ${ok?'lulus':'gagal'} (exit ${run.status ?? 'null'}).`);
}
const fail=results.filter(x=>x.status==='FAIL');
const warn=results.filter(x=>x.status==='WARN');
const report={generatedAt:new Date().toISOString(),root:ROOT,mode:FULL?'full':'static',
  totals:{checks:results.length,pass:results.filter(x=>x.status==='PASS').length,
    warn:warn.length,fail:fail.length},results};
fs.mkdirSync(path.join(ROOT,'artifacts'),{recursive:true});
fs.writeFileSync(path.join(ROOT,'artifacts','migration-safety-report.json'),JSON.stringify(report,null,2));
console.log('\n=== TBSM MIGRATION SAFETY GATE ===');
console.table(results.map(({id,status,severity,detail})=>({id,status,severity,detail})));
console.log(`\nRingkasan: ${report.totals.pass} PASS | ${warn.length} WARN | ${fail.length} FAIL`);
console.log('Laporan: artifacts/migration-safety-report.json');
if(fail.length) process.exitCode=1;
