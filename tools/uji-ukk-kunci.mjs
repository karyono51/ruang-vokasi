#!/usr/bin/env node
/* Uji kunci tetap butir UKK (kid): urutan diubah tanpa menggeser aturan angka dan isian siswa.  node tools/uji-ukk-kunci.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
import { pasangFixtureUkk1 } from './_fixture-ukk1-lama.mjs';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const kel = rd('js/ukk-kelola.js');
const ambil = (awal, akhir) => { const a = kel.indexOf(awal), b = kel.indexOf(akhir, a); if (a < 0 || b < 0) throw new Error('potongan tidak ada: ' + awal); return kel.slice(a, b); };
const ctx = { console, schNama: () => '', schEf: () => ({}), document: { addEventListener() {} }, esc: (s) => String(s),
  FORM_UKK: {}, KELAS: { XII: { fase: 'F', judul: 'XII' } }, uoNorm: (o) => o || { mode: 'tanpa' }, uoCek: () => '', UKK_MAXITEM: 30 };
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/ukk-aturan.js'), ctx); pasangFixtureUkk1(vm, ctx);
vm.runInContext(ambil('var UKK_KID_RE', 'function ukkRebuild') + ambil('function ukkDocFromJob', '/* ---------- ') .split('function ukkValidateDoc')[0], ctx);
vm.runInContext(ambil('function ukkValidateDoc', '\n}\n') + '\n}\n', ctx);
vm.runInContext('function ukeT(v){return String(v==null?"":v).trim()}' + ambil('function ukeKids', 'function ukeBuild'), ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const R = (s) => vm.runInContext(s, ctx);

const base = R("jobById('UKK-1')");
const doc = R('ukkDocFromJob')(base);
T('dokumen dari unit bawaan membawa kid = ID lama', doc.items.every((i, k) => i.kid === base.items[k].id));
// tukar butir 0 (baterai, berangka) dan butir 3
const tukar = JSON.parse(JSON.stringify(doc)); const t0 = tukar.items[0]; tukar.items[0] = tukar.items[3]; tukar.items[3] = t0;
const job = R('ukkMakeJob')(tukar, base);
T('setelah ditukar, butir baterai tetap ber-ID UKK-1-0', job.items[3].id === 'UKK-1-0' && /baterai/i.test(job.items[3].t));
T('aturan angka ikut pindah (butir baterai tetap berangka)', R('ukkButirAngka')(job.items[3]) && R('ukkHint')(job.items[3]) === 'Tegangan (V)');
T('nomor urut tetap mengikuti posisi', job.items[3].no === 4 && job.items[0].no === 1);
const n = R('ukkNilaiButir')(job.items[3], 1, '13,1', 'baik');
T('penilaian butir baterai tetap benar setelah dipindah', n.poin === 1);
// dokumen lama tanpa kid = pola lama
const lama = { id: 'UKK-1', items: [{ t: 'A', std: '1' }, { t: 'B', std: '2' }] };
T('dokumen lama tanpa kid memakai ID unit-nomor', R('ukkMakeJob')(lama, base).items.map((i) => i.id).join() === 'UKK-1-0,UKK-1-1');
// ukeKids
const kb = R('ukeKids')([{ t: 'a' }, { t: 'b' }], 'U-BARU', true);
T('unit baru: kid = ID unit-nomor', kb[0].kid === 'U-BARU-0' && kb[1].kid === 'U-BARU-1');
const ke = R('ukeKids')([{ t: 'x', kid: 'UKK-1-2' }, { t: 'baru' }, { t: 'y', kid: 'UKK-1-0' }], 'UKK-1', false);
T('unit lama: kid lama dipertahankan, butir baru dapat kunci unik', ke[0].kid === 'UKK-1-2' && ke[2].kid === 'UKK-1-0' && /^UKK-1-n/.test(ke[1].kid));
const kg = R('ukeKids')([{ t: 'x', kid: 'UKK-1-0' }, { t: 'y', kid: 'UKK-1-0' }], 'UKK-1', false);
T('kid ganda diperbaiki', kg[0].kid !== kg[1].kid);
// validasi
const v = (items) => R('ukkValidateDoc')({ id: 'UKK-9', title: 'T', unit: 'U', kelas: 'XII', status: 'draft', duration: 20, items });
T('validasi: kid normal lolos', v([{ t: 'a', kid: 'UKK-9-0' }, { t: 'b', kid: 'UKK-9-n1' }]) === '' || v([{ t: 'a', kid: 'UKK-9-0' }, { t: 'b', kid: 'UKK-9-n1' }]) == null);
T('validasi: kid ganda ditolak', /ganda/.test(v([{ t: 'a', kid: 'K-1' }, { t: 'b', kid: 'K-1' }]) || ''));
T('validasi: kid tak valid ditolak', /tidak valid/.test(v([{ t: 'a', kid: 'a b' }]) || ''));
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);
