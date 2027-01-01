#!/usr/bin/env node
/* Uji izin dokumen LKPD: fungsi lkpdIzin dan lkIzinModul, dengan server tiruan. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { lkpdIzin } from '../functions/akun-admin/src/lkpd-izin.js';
const Q = { limit: () => null, cursorAfter: () => null, equal: (k, v) => ({ k, v: [].concat(v) }) };
const dok = (id, status, p) => ({ $id: id, status, active: true, updatedBy: p.oleh || '', payload: JSON.stringify(p) });
const modul = [dok('A', 'draft', { pemilik: 'g1' }), dok('B', 'published', { oleh: 'guru1' }), dok('C', 'draft', { pemilik: 'hilang' }),
  dok('OBSUKK-1', 'draft', { jenis: 'obsukk' }), dok('BWN', 'draft', {})];
modul[1].updatedBy = 'guru1';
const tulis = {};
const db = {
  listDocuments: async (_d, col, q) => {
    if (col === 'lkpd_modules') return { documents: modul };
    const f = q.find(Boolean);
    return { documents: (f.v[0] === 'g1' && f.k === '$id') || (f.v[0] === 'guru1' && f.k === 'username') ? [{ email: 'g1@x.id' }] : [] };
  },
  updateDocument: async (_d, _c, id, data, izin) => { assert.equal(data, undefined); tulis[id] = izin; },
};
const users = { list: async () => ({ users: [{ $id: 'AUTH1' }] }) };
const h = await lkpdIzin({ db, users, Query: Q, DB: 'x' }, { bawaan: ['BWN'] });
const milik = ['read("user:AUTH1")', 'update("user:AUTH1")', 'delete("user:AUTH1")'];
assert.deepEqual(tulis.A, milik);
assert.deepEqual(tulis.B, [...milik, 'read("users")']);
assert.deepEqual(tulis.C, []);
assert.deepEqual(tulis.BWN, ['read("users")']);
assert.ok(!('OBSUKK-1' in tulis));
assert.deepEqual(h.tanpaPemilik, ['C']);

const izin = (a) => (r) => `${a}(${r})`;
const ctx = { window: { addEventListener() {} }, document: { addEventListener() {} }, localStorage: { getItem: () => null },
  Appwrite: { Permission: { read: izin('read'), update: izin('update'), delete: izin('delete') }, Role: { users: () => 'users', user: (i) => 'user:' + i, label: (l) => 'label:' + l } },
  Cloud: { authId: 'AUTH1' }, S: { user: { id: 'g1', username: 'guru1' }, lkpdModules: [] }, lkBuiltin: (id) => id === 'BWN', isStaff: () => true, actRole: () => 'guru' };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/lkpd-pemilik.js', import.meta.url), 'utf8'), ctx);
const iz = (m, d) => JSON.parse(JSON.stringify(ctx.lkIzinModul(m, d)));
const draf = { status: 'draft', active: true };
assert.deepEqual(iz({ id: 'A', pemilik: 'g1' }, draf).buat, ['read(user:AUTH1)', 'update(user:AUTH1)', 'delete(user:AUTH1)']);
assert.equal(iz({ id: 'A', pemilik: 'g2' }, draf).fungsi, true);
assert.equal(iz({ id: 'A', pemilik: 'g2' }, draf).ubah, undefined);
assert.ok(iz({ id: 'U', jenis: 'ukk' }, draf).buat.includes('read(label:lkpdeditor)'));
assert.equal(ctx.lkBolehUbah({ id: 'A', pemilik: 'g2' }), false);
assert.equal(ctx.lkBolehLihat({ id: 'A', pemilik: 'g2', status: 'draft' }), false);
assert.equal(ctx.lkBolehLihat({ id: 'A', pemilik: 'g2', status: 'published' }), true);
assert.equal(ctx.lkBolehSimpan('BARU'), true);
console.log('Uji pemilik LKPD: lolos');
