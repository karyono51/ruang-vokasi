// Surat perjanjian yang baru diunggah (belum disimpan) dibuka dari memori, tanpa meminta ke server.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';
const s = fs.readFileSync(new URL('../react/src/features/pkl/app/siswaAlat.ts', import.meta.url), 'utf8');
const a = s.indexOf('let suratBaru'), b = s.indexOf('\n  return;', s.indexOf('function pkSuratBuka'));
const kode = stripTypeScriptTypes(s.slice(a, b).replace(/: Dok\b/g, '') + '\n }\n}').replace(/^export /gm, '');
const log = [];
const c = { isLihat: () => false, ldCall: () => {}, pkSlug: (x) => x, toast: () => {},
  pkRepoDrive: (p) => { log.push(p.action); return Promise.resolve({ fileId: 'F1' }); },
  PklInti: { tombolForm: { suratUnggah: (E) => { c.selesai = E.kirim({ action: 'upload', data: 'data:pdf' }); } },
    lanjut: { sumberSurat: () => ({ cara: 'drive', fileId: 'F1', nama: 'n' }) } } };
vm.createContext(c); vm.runInContext(kode, c);
c.pkBukaPdf = (d) => log.push('buka ' + d);
c.pkSuratUnggah({}); await c.selesai;
c.pkSuratBuka({ id: 'T', pksFile: 'drive:F1' });
assert.deepStrictEqual(log, ['upload', 'buka data:pdf']);
console.log('uji-pkl-surat-baru: 1 lulus, 0 gagal');
