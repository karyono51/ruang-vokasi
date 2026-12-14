import fs from 'node:fs';import assert from 'node:assert';
const baca=(f)=>fs.readFileSync(new URL('../js/'+f,import.meta.url),'utf8');
const ui=baca('ui.js'),core=baca('core.js'),pwa=baca('pwa.js');
assert(ui.includes("if(!(await Cloud.remove('akun',v)))return"),'hapus akun harus menunggu server');
assert(core.includes("e.type==='document_not_found')return true"),'hapus dokumen yang sudah hilang dianggap berhasil');
assert(pwa.includes("e2.type==='document_not_found'){o.bad=1"),'antrean 404 harus dilepas');
console.log('lolos hapus dan antrean');
