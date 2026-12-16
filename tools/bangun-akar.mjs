/* Menulis halaman depan akar situs dari index.html aplikasi: node tools/bangun-akar.mjs <folder karyono51.github.io> */
import fs from 'node:fs';
import { sisipCsp } from './csp.mjs';
import { gabungHtml } from './gabung.mjs';
import { sisipPratata } from './pratata.mjs';
const tujuan = process.argv[2], U = 'https://karyono51.github.io/';
let h = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
h = sisipPratata(gabungHtml(h).html);
h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/ruang-vokasi/">').replaceAll('"' + U + 'ruang-vokasi/"', '"' + U + '"');
fs.writeFileSync(tujuan + '/index.html', sisipCsp(h, 'index.html'));
fs.writeFileSync(tujuan + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${U}</loc></url></urlset>\n`);
fs.writeFileSync(tujuan + '/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${U}sitemap.xml\nSitemap: ${U}ruang-vokasi/sitemap.xml\n`);
/* 404 akar: PWA dan tautan lama /praktik-tbsm/... diteruskan ke /ruang-vokasi/... (parameter sekolah dan hash ikut) */
fs.writeFileSync(tujuan + '/404.html', `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark"><title>Halaman tidak ditemukan</title><script>(function(){var l=location,p=l.pathname.replace(/^\\/praktik-tbsm(?=\\/|$)/i,'/ruang-vokasi');if(p!==l.pathname)l.replace((p==='/ruang-vokasi'?p+'/':p)+l.search+l.hash)})()</script><h1>Halaman tidak ditemukan</h1><p><a href="/">Ke beranda Ruang Vokasi</a></p>\n`);
