#!/usr/bin/env node
/* Bangun halaman panduan statis untuk SEO dari data js/publik.js (satu sumber: TOOLS, PAGES, FAQ, SV, G, KM, SP, TIPS).
   node tools/bangun-seo.mjs   menulis: smk-medina/ dan smk-darul-fatwa/ (pintu masuk sekolah), kalkulator-motor.html, cek-gejala-motor.html, siap-berkendara.html, kamus-otomotif.html, tips-rawat-motor.html dan sitemap.xml
   Jalankan lagi setiap data di publik.js berubah, lalu commit hasilnya. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'js/publik.js'), 'utf8');
const bagian = src.slice(src.indexOf('var TOOLS='), src.indexOf('function f(x,d)'));
const D = {}; vm.createContext(D);
vm.runInContext(bagian + ';this.D={TOOLS:TOOLS,SV:SV,SP:SP,G:G,KM:KM,TIPS:TIPS,PAGES:PAGES,FAQ:FAQ,PFAQ:PFAQ,MOD:MOD,MIL:MIL,TFU:TFU,TFALUR:TFALUR,TFPERAN:TFPERAN,TFFAQ:TFFAQ}', D);
const { SV, SP, G, KM, TIPS, PAGES, FAQ, PFAQ, MOD, MIL, TFU, TFALUR, TFPERAN, TFFAQ } = D.D;
/* satuan konversi: satu sumber di js/publik.js (KV) */
vm.runInContext(src.slice(src.indexOf('var KV='), src.indexOf('function angka')) + ';this.KV=KV', D);
const KV = D.KV;
vm.runInContext(src.slice(src.indexOf('var TEK='), src.indexOf('function tekHtml')) + ';this.TEK=TEK', D);
const TEK = D.TEK;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* tautan istilah ke kamus: kam('Kiprok') atau kam('Spul / ACG', 'spul') */
const kam = (k, teks) => KM.some((x) => x[0] === k) ? `<a href="kamus-otomotif.html#${slug(k)}">${e(teks || k)}</a>` : e(teks || k);
const BASE = 'https://karyono51.github.io/ruang-vokasi/', TGL = '2026-12-06';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (x, d = 2) => x.toLocaleString('id-ID', { maximumFractionDigits: d });
const SEK = [['SMKS Darul Fatwa', 'Jl. Letda Lukito No. 90, Jatiroke, Kec. Jatinangor, Kab. Sumedang, Jawa Barat 45363'], ['SMKS Medina Bandung', 'Jl. K.H. Ahmad Dahlan No. 13–15, Kel. Burangrang, Kec. Lengkong, Kota Bandung, Jawa Barat 40262']];

const isi = {
  'motor-listrik-baterai.html': () => `<p>Sepeda motor listrik menggantikan mesin bensin dengan baterai, kontroler, dan motor listrik. Bagian yang diperiksa di bengkel pun berbeda: tegangan, arus, dan sambungan kabel, bukan busi dan karburator.</p>
<h2>Komponen utama</h2><ul><li><b>Baterai pack dan BMS:</b> sel lithium disusun seri dan paralel. BMS menjaga tegangan, arus, dan suhu tiap sel.</li><li><b>Kontroler:</b> mengubah arus searah baterai menjadi arus fase untuk motor, sesuai bukaan throttle.</li><li><b>Motor BLDC:</b> tanpa sikat, posisi rotor dibaca sensor Hall. Tipe hub ada di dalam roda, tipe mid-drive di dekat swingarm.</li><li><b>Charger dan DC-DC converter:</b> mengisi baterai dan menurunkan tegangan pack untuk lampu dan aksesori 12 V.</li></ul>
<h2>Baterai LFP dan NMC</h2><table><thead><tr><th>Aspek</th><th>LFP</th><th>NMC</th></tr></thead><tbody><tr><td>Tegangan nominal sel</td><td>sekitar 3,2 V</td><td>sekitar 3,6 sampai 3,7 V</td></tr><tr><td>Kepadatan energi</td><td>lebih rendah, pack lebih besar dan berat</td><td>lebih tinggi</td></tr><tr><td>Umur siklus (umum)</td><td>hingga sekitar 3.000 siklus</td><td>sekitar 1.000 sampai 2.000 siklus</td></tr><tr><td>Harga</td><td>umumnya lebih murah</td><td>umumnya lebih mahal</td></tr><tr><td>Stabilitas termal</td><td>lebih stabil</td><td>lebih sensitif panas</td></tr></tbody></table><p>Angka di atas gambaran umum. Nilai sebenarnya mengikuti lembar data produsen sel.</p>
<h2>Menghitung kemasan baterai</h2><p>Tegangan pack = <b>S × V sel</b>, kapasitas = <b>P × Ah sel</b>, energi (Wh) = <b>V pack × Ah pack</b>, arus (A) = <b>daya (W) / V pack</b>. S adalah jumlah sel seri dan P jumlah sel paralel.</p><p>Contoh: pack 13S8P dari sel 3,6 V 2,6 Ah berisi 104 sel, bertegangan ${f(13 * 3.6, 1)} V, berkapasitas ${f(8 * 2.6, 1)} Ah, dan menyimpan sekitar <b>${f(13 * 3.6 * 8 * 2.6, 0)} Wh</b>. Pada motor 2.000 W, arusnya sekitar ${f(2000 / (13 * 3.6), 1)} A. Bila hanya 80% kapasitas terpakai, waktu pakai pada daya penuh sekitar ${f(13 * 3.6 * 8 * 2.6 * 0.8 / 2000 * 60, 0)} menit.</p>
<h2>Pemeriksaan dasar baterai</h2><ul><li>Ukur tegangan pack dan bandingkan dengan spesifikasi. Tegangan jauh di bawah normal menandakan sel lemah atau BMS sudah memutus.</li><li>Bandingkan tegangan antar kelompok sel. Selisih besar menandakan sel tidak seimbang.</li><li>Periksa suhu pack saat dipakai dan diisi. Panas berlebih adalah tanda bahaya.</li><li>Periksa konektor, kabel, dan sekring sebelum menyimpulkan sel rusak.</li></ul>
<h2>Gejala dan titik awal pemeriksaan</h2><table><thead><tr><th>Gejala</th><th>Periksa lebih dulu</th></tr></thead><tbody><tr><td>Motor tidak bergerak</td><td>Kunci kontak dan saklar pengaman, sensor rem, tegangan pack, BMS memutus arus, konektor kontroler</td></tr><tr><td>Tersendat atau bergetar</td><td>Konektor sensor Hall dan kabel fase motor, kontroler</td></tr><tr><td>Jarak tempuh turun</td><td>Kapasitas sel menurun, sel tidak seimbang, tekanan ban, beban</td></tr><tr><td>Pengisian berhenti sebelum penuh</td><td>Charger, konektor charger, suhu pack, BMS</td></tr></tbody></table>
<p><b>Keselamatan:</b> sistem di atas 60 V DC umumnya digolongkan tegangan tinggi. Matikan sistem, lepas baterai sesuai prosedur, pakai perkakas berinsulasi, dan jangan menghubung-singkat terminal. Pack lithium yang rusak atau terjatuh berisiko terbakar.</p>`,
  'diagnosis-injeksi-ecu.html': () => `<p>Motor injeksi Honda memakai sistem PGM-FI yang bisa mendiagnosis dirinya. Lampu MIL (Malfunction Indicator Lamp) di panel instrumen memberi tahu bagian yang bermasalah lewat jumlah kedipan.</p>
<h2>Cara sistem mendiagnosis diri</h2><p>ECM memberi sensor tegangan acuan 5 V, lalu membaca tegangan sinyal baliknya. Bila kabel sinyal putus atau korslet, tegangan keluar dari rentang normal. ECM menyimpan kode kerusakan, menyalakan MIL, dan memakai nilai terprogram agar motor tetap bisa jalan. Pada kerusakan tertentu, misalnya injektor atau sensor CKP, ECM mematikan mesin demi keamanan.</p><p>Di manual servis, kode sering berakhiran <b>-1</b> (tegangan sirkuit terlalu rendah) atau <b>-2</b> (terlalu tinggi). Contoh: 8-1 berarti tegangan sirkuit sensor TP rendah.</p>
<h2>Cara membaca kedipan MIL</h2><ul><li>Kedipan panjang bernilai 10 dan kedipan pendek bernilai 1.</li><li>Kode 21 berarti 2 kedipan panjang lalu 1 pendek. Kode 54 berarti 5 panjang lalu 4 pendek.</li><li>Cara menampilkan kode berbeda per generasi dan model. Ikuti buku servis motor yang diperiksa.</li></ul>
<h2>Daftar kode umum</h2><table><thead><tr><th>Kode</th><th>Bagian</th><th>Catatan</th></tr></thead><tbody>${MIL.map((m) => `<tr><td>${m[0]}</td><td>${e(m[1])}</td><td>${e(m[2])}</td></tr>`).join('')}</tbody></table><p>Ini rujukan umum motor Honda injeksi. Daftar kode tiap model bisa berbeda, jadi cocokkan dengan buku servisnya.</p>
<h2>Urutan diagnosis</h2><ol><li>Catat keluhan dan kapan terjadinya (dingin, panas, saat gas, setelah jatuh atau hujan).</li><li>Catat kode MIL sebelum menghapusnya.</li><li>Periksa dasar: tegangan aki, sekring, bahan bakar, filter udara, busi.</li><li>Periksa konektor sensor yang ditunjuk kode: longgar, kotor, pin bengkok, kabel terkelupas.</li><li>Ukur dengan multimeter: tegangan acuan 5 V, ground, lalu sinyal sensor sesuai nilai di buku servis.</li><li>Ganti komponen hanya setelah kabel dan konektor terbukti baik.</li><li>Hapus kode, uji jalan, dan pastikan MIL tidak kembali.</li></ol>
<p><b>Gangguan hilang timbul:</b> kode bisa muncul padahal sensor kini terukur normal. Penyebab umumnya konektor longgar, jadi goyangkan kabel dan konektor sambil mengukur.</p>`,
  'cvt-motor-matik.html': () => `<p>CVT (Continuously Variable Transmission) mengubah rasio gigi tanpa tingkatan, dan dipakai hampir semua motor matik. Perawatannya menentukan tarikan dan kenyamanan berkendara.</p>
<h2>Cara kerja</h2><p>Putaran mesin masuk ke puli primer, sabuk V meneruskannya ke puli sekunder, lalu kopling sentrifugal dan gir reduksi menggerakkan roda. Saat putaran naik, roller terlempar keluar dan mendorong puli primer menutup. Sabuk naik ke diameter lebih besar di primer dan turun di sekunder, sehingga rasio berubah untuk kecepatan.</p>
<h2>Komponen dan tanda aus</h2><table><thead><tr><th>Komponen</th><th>Fungsi</th><th>Tanda aus</th></tr></thead><tbody><tr><td>Roller</td><td>Mendorong puli primer menutup</td><td>Permukaan rata atau bergelombang, tarikan berat, tenaga atas hilang</td></tr><tr><td>Sabuk V</td><td>Meneruskan putaran antar puli</td><td>Retak, tepi aus, lebar menyusut, suara kasar, selip</td></tr><tr><td>Kampas kopling</td><td>Menghubungkan mesin ke roda saat putaran naik</td><td>Getar saat mulai jalan, selip, bau terbakar</td></tr><tr><td>Per kopling dan per CVT</td><td>Mengatur putaran mulai masuk dan menahan puli</td><td>Lemah: kopling masuk terlalu awal, kasar saat stasioner</td></tr><tr><td>Slider dan alur puli</td><td>Menuntun gerak puli</td><td>Alur aus, gerak tidak halus, sentakan</td></tr></tbody></table>
<h2>Gejala dan dugaan</h2><ul><li><b>Getar saat mulai jalan:</b> kampas kopling, per kopling, atau mangkuk kopling.</li><li><b>Tarikan berat, putaran naik tetapi laju lambat:</b> roller aus, sabuk selip, atau puli kotor.</li><li><b>Suara berdecit atau kasar:</b> sabuk, bearing puli, atau debu karbon di rumah CVT.</li><li><b>Motor menjalar saat stasioner:</b> per kopling lemah atau putaran stasioner terlalu tinggi.</li></ul>
<h2>Perawatan</h2><p>Bersihkan rumah CVT dan puli dari debu kampas. Jangan beri pelumas pada sabuk dan permukaan puli. Interval ganti sabuk dan roller berbeda per model, ikuti buku servisnya. Roller aftermarket dengan bobot tidak sesuai mengubah karakter tarikan dan putaran puncak. Istilah CVT lain ada di <a href="kamus-otomotif.html">kamus otomotif</a>.</p>`,
  'sistem-abs-motor.html': () => `<p>ABS (Anti-lock Braking System) mencegah roda terkunci saat pengereman keras, sehingga motor tetap bisa dikendalikan. Sistem ini terdiri dari sensor, unit hidrolik, dan ECU.</p>
<h2>Komponen</h2><ul><li><b>Sensor kecepatan roda dan rotor bergerigi:</b> melaporkan putaran tiap roda ke unit ABS.</li><li><b>Modulator hidrolik:</b> katup solenoid dan pompa yang mengatur tekanan minyak rem ke kaliper.</li><li><b>ECU ABS:</b> membandingkan kecepatan roda. Bila satu roda melambat terlalu cepat, tekanan rem pada roda itu dikurangi lalu dinaikkan lagi berulang kali.</li><li><b>Lampu ABS:</b> menyala saat kunci kontak ON dan padam setelah sistem lolos pengecekan awal. Prosedur padamnya bergantung model.</li></ul>
<h2>Gejala dan titik awal pemeriksaan</h2><table><thead><tr><th>Gejala</th><th>Periksa lebih dulu</th></tr></thead><tbody><tr><td>Lampu ABS menyala terus</td><td>Konektor dan kabel sensor, kotoran atau serpihan logam di rotor sensor, celah sensor, tegangan aki</td></tr><tr><td>ABS bekerja padahal jalan kering</td><td>Rotor sensor kotor atau rusak, ukuran ban tidak sesuai</td></tr><tr><td>Tuas atau pedal rem terasa kosong</td><td>Udara di sistem, minyak rem kurang, kampas aus</td></tr><tr><td>Rem berdenyut saat pengereman biasa</td><td>Piringan bengkok, kampas tidak rata</td></tr></tbody></table>
<h2>Menghitung jarak pengereman</h2><p>Jarak reaksi = <b>v × t</b> dan jarak rem = <b>v² / (2 × μ × g)</b>, dengan v dalam m/s, μ koefisien gesek ban dan jalan, dan g = 9,81 m/s². Contoh: pada 60 km/jam (${f(60 / 3.6, 1)} m/s), waktu reaksi 1,2 detik, dan aspal kering (μ sekitar 0,75), jarak reaksi ${f(60 / 3.6 * 1.2, 1)} m dan jarak rem ${f((60 / 3.6) ** 2 / (2 * 0.75 * 9.81), 1)} m, total sekitar <b>${f(60 / 3.6 * 1.2 + (60 / 3.6) ** 2 / (2 * 0.75 * 9.81), 0)} m</b>. Pada aspal basah (μ sekitar 0,45) jarak rem menjadi ${f((60 / 3.6) ** 2 / (2 * 0.45 * 9.81), 1)} m. Hasil ini perkiraan ideal tanpa kemiringan jalan.</p>
<h2>Perawatan</h2><p>Ganti minyak rem berkala (umumnya sekitar 2 tahun, ikuti buku servis). Pengurasan udara pada motor ABS dapat memerlukan prosedur khusus. Jangan membongkar modulator hidrolik di luar prosedur pabrikan. Untuk rem bermasalah, percayakan pada mekanik; lihat juga <a href="cek-gejala-motor.html">cek gejala motor</a>.</p>`,
  'diagnosis-multimeter-motor.html': () => `<p>Multimeter adalah alat dasar untuk menelusuri kerusakan kelistrikan motor. Tiga pengukuran dasar dan hukum Ohm sudah cukup untuk memisah bagian yang rusak dari yang sehat.</p>
<h2>Pengukuran dasar</h2><ul><li><b>Tegangan (V DC):</b> probe merah di titik yang diuji, hitam di ground. Ukur dengan sirkuit hidup.</li><li><b>Kontinuitas dan hambatan (ohm):</b> matikan kunci kontak dan lepas konektor lebih dulu. Hambatan tidak boleh diukur pada rangkaian bertegangan.</li><li><b>Arus (A):</b> multimeter dipasang seri dengan beban. Pastikan batas arus alat cukup, atau gunakan clamp meter.</li></ul>
<h2>Uji voltage drop</h2><p>Ukur tegangan di sepanjang bagian kabel atau konektor saat beban menyala. Selisih besar menandakan hambatan tambahan, misalnya konektor kotor atau kabel hampir putus. Batas yang dianjurkan tertera di buku servis.</p>
<h2>Hukum Ohm</h2><p>Arus <b>I = V / R</b>, daya <b>P = V × I</b>, dan voltage drop pada kabel = <b>I × hambatan kabel</b>. Contoh: beban 12 V dengan hambatan 2,4 ohm menarik ${f(12 / 2.4, 1)} A dan berdaya ${f(12 * 12 / 2.4, 0)} W. Bila arus ${f(12 / 2.4, 0)} A melewati sambungan 0,1 ohm, tegangan hilang ${f(12 / 2.4 * 0.1, 1)} V di sambungan itu.</p>
<h2>Urutan telusur</h2><ol><li>Ukur tegangan aki (kunci kontak OFF dan saat mesin hidup). Batas normalnya ada di <a href="cek-aki-motor.html">cek aki motor</a>.</li><li>Cek sekring dan konektor.</li><li>Ukur tegangan di beban, lalu di sisi sumber, untuk memisah bagian rusak.</li><li>Ukur ground. Ground buruk sering menimbulkan gejala aneh.</li><li>Ganti komponen terakhir setelah kabel dan konektor terbukti baik.</li></ol>
<p><b>Keselamatan:</b> lepas kabel negatif aki sebelum membongkar rangkaian. Jangan menghubung-singkat terminal aki, dan jauhkan percikan dari uap bensin.</p>`,
  'sistem-pengisian-pengapian-motor.html': () => `<p>Sistem pengisian menjaga aki tetap terisi dan menyuplai listrik saat mesin hidup. Sistem pengapian membuat percikan busi pada saat yang tepat. Keduanya memakai satu sumber listrik, yaitu ${kam('Spul / ACG', 'spul')} di poros engkol, jadi gangguan di satu sisi sering terlihat di sisi lain.</p>
<h2>Sistem pengisian</h2><ul><li><b>Spul (alternator):</b> kumparan di sekitar magnet rotor yang menghasilkan arus bolak-balik (AC) saat mesin berputar.</li><li><b>${kam('Kiprok')} (regulator dan penyearah):</b> mengubah AC menjadi DC dan menahan tegangan agar tidak melewati batas.</li><li><b>Aki:</b> menyimpan listrik untuk starter dan menstabilkan tegangan bagi lampu dan ECU.</li><li><b>Sekring dan kabel:</b> pengaman dan jalur arus. Konektor longgar sering menjadi penyebab pengisian lemah.</li></ul>
<p>Tegangan aki saat mesin hidup pada putaran sedang umumnya sekitar 13,5 sampai 15 V. Cara mengukurnya ada di <a href="cek-aki-motor.html">cek aki motor</a>.</p>
<h2>Menghitung beban listrik</h2><p>Arus = <b>daya (W) / tegangan (V)</b>. Contoh: lampu depan 35 W, lampu rem 21 W, dan lampu panel 5 W menyala bersamaan, total ${f(35 + 21 + 5, 0)} W. Pada 14 V arusnya ${f((35 + 21 + 5) / 14, 1)} A. Bila spul dan kiprok tidak sanggup memberi arus sebesar itu, aki ikut terkuras dan lama-lama tekor. Kemampuan spul tiap model tertera di buku servis.</p>
<h2>Sistem pengapian</h2><ul><li><b>Sensor posisi poros engkol (pulser atau CKP):</b> memberi tahu posisi poros engkol.</li><li><b>${kam('CDI')} atau ${kam('ECU')}:</b> menentukan saat percikan dan memicu ${kam('Koil', 'koil')}.</li><li><b>Koil pengapian:</b> menaikkan tegangan dari ratusan volt menjadi puluhan ribu volt.</li><li><b>Tutup busi, kabel, dan ${kam('Busi', 'busi')}:</b> menyalurkan tegangan tinggi dan membuat percikan di ruang bakar.</li></ul>
<p>Tegangan koil pada kondisi ideal kira-kira <b>tegangan primer × perbandingan lilitan</b>. Contoh: primer 300 V dan perbandingan 1 : 100 menghasilkan sekitar ${f(300 * 100 / 1000, 0)} kV. Angka nyata lebih kecil karena rugi-rugi. Pada 6.000 rpm, satu derajat putaran poros engkol hanya ${f(1e6 / (6 * 6000), 1)} mikrodetik, sebab itu saat percikan diatur elektronik.</p>
<h2>Gejala dan titik awal pemeriksaan</h2><table><thead><tr><th>Gejala</th><th>Periksa lebih dulu</th></tr></thead><tbody><tr><td>Aki cepat habis, lampu redup saat gas dilepas</td><td>Tegangan pengisian, kiprok, konektor kiprok, sambungan massa, spul</td></tr><tr><td>Lampu sangat terang lalu putus berulang</td><td>Kiprok tidak menahan tegangan, sambungan aki longgar</td></tr><tr><td>Mesin sulit hidup, tidak ada percikan</td><td>Aki, busi dan tutup busi, koil, sensor CKP, CDI atau ECU, kunci kontak</td></tr><tr><td>Brebet atau mati di putaran tinggi</td><td>Busi kotor atau celah salah, tutup busi, koil lemah</td></tr><tr><td>Mati mendadak lalu hidup lagi</td><td>Konektor longgar, sensor CKP, massa</td></tr></tbody></table>
<h2>Urutan pemeriksaan</h2><ol><li>Ukur tegangan aki saat mesin mati. Aki lemah membuat gejala lain terlihat lebih parah.</li><li>Ukur tegangan pengisian saat mesin hidup, lalu bandingkan dengan nilai di buku servis.</li><li>Periksa sekring, konektor kiprok, dan sambungan massa.</li><li>Uji spul dan sensor CKP dengan multimeter sesuai nilai hambatan di buku servis. Caranya ada di <a href="diagnosis-multimeter-motor.html">diagnosis dengan multimeter</a>.</li><li>Periksa busi: warna, celah, dan kondisi elektroda. Celah busi mengikuti buku servis.</li><li>Ganti komponen terakhir setelah kabel dan konektor terbukti baik.</li></ol>
<p><b>Keselamatan:</b> tegangan koil terasa sebagai sengatan keras, jadi jangan memegang kabel busi saat mesin diputar. Uji percikan jauh dari uap bensin. Lepas kabel negatif aki sebelum membongkar kelistrikan.</p>`,
  'sistem-pendingin-motor.html': () => `<p>Sebagian besar tenaga bahan bakar berubah menjadi panas. Sistem pendingin membuang panas itu agar mesin tidak overheat. Motor memakai pendingin udara, pendingin cairan, atau campuran keduanya dengan bantuan oli.</p>
<h2>Pendingin udara dan cairan</h2><table><thead><tr><th>Aspek</th><th>Pendingin udara</th><th>Pendingin cairan</th></tr></thead><tbody><tr><td>Cara kerja</td><td>Sirip silinder dan aliran udara saat jalan, kadang dibantu kipas</td><td>Cairan pendingin mengalir di mantel silinder lalu dilepas panasnya di radiator</td></tr><tr><td>Konstruksi</td><td>Sederhana dan ringan</td><td>Lebih rumit: radiator, pompa, selang, termostat</td></tr><tr><td>Suhu mesin</td><td>Lebih berubah mengikuti kecepatan dan cuaca</td><td>Lebih stabil</td></tr><tr><td>Titik lemah</td><td>Macet panjang dan beban berat</td><td>Kebocoran, kipas dan pompa rusak</td></tr></tbody></table>
<h2>Komponen sistem cairan</h2><ul><li><b>Radiator:</b> sirip tipis yang melepas panas cairan ke udara. Sirip tersumbat atau bengkok menurunkan pendinginan.</li><li><b>Pompa air:</b> mengalirkan cairan, digerakkan poros mesin. Seal bocor menandakan pompa perlu dicek.</li><li><b>Termostat:</b> katup yang menahan cairan sampai mesin mencapai suhu kerja. Suhu bukanya tertera pada termostat atau buku servis.</li><li><b>Kipas radiator:</b> berputar saat suhu naik, terutama pada kecepatan rendah atau macet.</li><li><b>Tutup radiator:</b> menahan tekanan sekitar 1 bar di atas tekanan udara sehingga titik didih naik. Tekanan tiap model berbeda.</li><li><b>Reservoir dan selang:</b> menampung pemuaian cairan dan menyalurkannya.</li></ul>
<h2>Menghitung panas yang dibuang</h2><p>Panas yang dibawa cairan = <b>massa alir × kalor jenis × kenaikan suhu</b>. Contoh: aliran 8 liter per menit, massa jenis sekitar 1,05 kg per liter, kalor jenis sekitar 3,5 kJ per kg·K, dan kenaikan suhu 8 °C di mesin. Massa alir ${f(8 * 1.05 / 60, 2)} kg per detik, jadi panas yang dibuang sekitar <b>${f(8 * 1.05 / 60 * 3.5 * 8, 1)} kW</b>. Angka ini ilustrasi, bukan data model tertentu.</p>
<h2>Gejala dan titik awal pemeriksaan</h2><table><thead><tr><th>Gejala</th><th>Periksa lebih dulu</th></tr></thead><tbody><tr><td>Overheat, jarum suhu tinggi</td><td>Level cairan, kebocoran, kipas, radiator tersumbat, termostat macet menutup, pompa air</td></tr><tr><td>Kipas tidak berputar</td><td>Sekring, konektor, sensor suhu, motor kipas</td></tr><tr><td>Cairan cepat berkurang</td><td>Selang dan klem, tutup radiator, seal pompa, radiator bocor</td></tr><tr><td>Mesin lama mencapai suhu kerja</td><td>Termostat macet terbuka, sensor suhu</td></tr><tr><td>Bau manis atau uap putih dari knalpot</td><td>Cairan pendingin masuk ruang bakar, perlu pemeriksaan mekanik</td></tr></tbody></table>
<h2>Perawatan</h2><p>Periksa level cairan pada reservoir saat mesin dingin. Pakai cairan pendingin yang sesuai buku servis, dan jangan mencampur jenis yang berbeda. Ganti berkala menurut interval buku servis. Istilah terkait ada di kamus: ${kam('Overheat')}. Gejala lain, lihat <a href="cek-gejala-motor.html">cek gejala motor</a>.</p>
<p><b>Keselamatan:</b> jangan membuka tutup radiator saat mesin panas, cairan bertekanan bisa menyembur. Cairan pendingin beracun bila tertelan, jadi simpan jauh dari anak dan hewan.</p>`,
  'kalkulator-motor.html': () => {
    const cc = Math.PI / 4 * 52.4 ** 2 * 57.9 / 1000, kr = (124.8 + 13.3) / 13.3;
    return `<p>Empat hitungan dasar yang sering dibutuhkan pemilik motor, siswa, dan mekanik. Semua dapat dicoba langsung di kalkulator interaktif, tanpa login.</p>
<h2>Volume silinder (cc)</h2><p>Rumus: <b>π/4 × bore² × stroke × jumlah silinder</b>, dengan bore dan stroke dalam milimeter, hasil dibagi 1.000 untuk mendapat cc. Contoh: bore 52,4 mm dan stroke 57,9 mm pada mesin satu silinder menghasilkan sekitar <b>${f(cc, 1)} cc</b>. Bore yang lebih besar dari stroke disebut oversquare (cenderung berkarakter putaran tinggi), sebaliknya undersquare (cenderung torsi bawah).</p>
<h2>Rasio kompresi</h2><p>Rumus: <b>(Vs + Vc) / Vc</b>. Vs adalah volume langkah silinder dan Vc volume ruang bakar. Contoh: Vs 124,8 cc dan Vc 13,3 cc memberi rasio sekitar <b>${f(kr)} : 1</b>. Rasio yang makin tinggi menambah tenaga, tetapi bahan bakar harus beroktan sesuai agar tidak terjadi ketukan.</p>
<h2>Konsumsi bahan bakar</h2><p>Isi tangki penuh, catat odometer, jalan seperti biasa, lalu isi penuh lagi. Konsumsi = <b>jarak tempuh (km) / BBM yang terisi (liter)</b>. Contoh: 180 km dengan 4 liter berarti <b>${f(180 / 4)} km/liter</b>. Dengan harga BBM per liter, biaya per km = harga × liter / jarak.</p>
<h2>Jadwal servis berkala</h2><p>Catat odometer saat servis terakhir, tambahkan interval tiap komponen. Interval di bawah hanya acuan umum, bukan angka pabrikan; ikuti buku manual motor Anda.</p>
<table><thead><tr><th>Komponen</th><th>Acuan interval</th></tr></thead><tbody>${SV.map((x) => `<tr><td>${e(x[0])}</td><td>${f(x[1], 0)} km</td></tr>`).join('')}</tbody></table>`;
  },
  'cek-gejala-motor.html': () => `<p>Urutan periksa untuk gejala yang paling sering dialami, dari penyebab yang paling umum dan paling mudah dicek. Untuk bagian yang berisiko seperti rem, percayakan pada mekanik.</p>` + G.map((g) => `<h2>${e(g[0])}</h2><ol>${g[1].map((s) => `<li>${e(s)}</li>`).join('')}</ol>`).join(''),
  'siap-berkendara.html': () => `<p>Lakukan pemeriksaan singkat ini sebelum berangkat, terutama untuk perjalanan jauh. Bila ada butir yang meragukan, periksakan ke bengkel lebih dulu.</p><ol>${SP.map((s) => `<li>${e(s)}</li>`).join('')}</ol>`,
  'kamus-otomotif.html': () => `<p>${KM.length} istilah yang sering muncul pada mesin, CVT, kelistrikan, dan oli sepeda motor.</p><dl>${KM.map((k) => `<dt id="${e(k[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}">${e(k[0])}</dt><dd>${e(k[1])}</dd>`).join('')}</dl>`,
  'cek-aki-motor.html': () => `<p>Aki yang lemah atau sistem pengisian yang bermasalah adalah penyebab umum motor sulit hidup. Pemeriksaannya cukup dengan multimeter DC. Masukkan tiga angka di alat interaktif untuk melihat statusnya langsung, tanpa login.</p>
<h2>Tegangan aki yang normal</h2><p>Batas di bawah adalah acuan umum untuk aki motor 12 V, bukan angka pabrikan. Ikuti buku manual motor Anda.</p>
<table><thead><tr><th>Kondisi pengukuran</th><th>Tegangan</th><th>Arti</th></tr></thead><tbody>
<tr><td>Mesin mati</td><td>12,6 V ke atas</td><td>Aki penuh</td></tr><tr><td>Mesin mati</td><td>12,4 sampai 12,6 V</td><td>Cukup</td></tr><tr><td>Mesin mati</td><td>12,0 sampai 12,4 V</td><td>Lemah, perlu diisi ulang</td></tr><tr><td>Mesin mati</td><td>Di bawah 12,0 V</td><td>Kosong atau rusak</td></tr>
<tr><td>Mesin hidup, putaran sedang</td><td>13,5 sampai 15 V</td><td>Pengisian normal</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>12,8 sampai 13,5 V</td><td>Pengisian kurang</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>Di bawah 12,8 V</td><td>Tidak mengisi</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>Di atas 15 V</td><td>Terlalu tinggi, curigai ${kam('Kiprok', 'kiprok')}</td></tr>
<tr><td>Saat starter ditekan</td><td>9,6 V ke atas</td><td>Aki kuat</td></tr><tr><td>Saat starter ditekan</td><td>9,0 sampai 9,6 V</td><td>Mulai lemah</td></tr><tr><td>Saat starter ditekan</td><td>Di bawah 9,0 V</td><td>Tegangan jatuh, aki lemah</td></tr></tbody></table>
<h2>Cara mengukur dengan multimeter</h2><ol><li>Matikan mesin dan biarkan aki beristirahat sedikitnya satu jam agar tegangan stabil.</li><li>Putar multimeter ke DC volt, skala 20 V.</li><li>Probe merah ke terminal positif (+), probe hitam ke terminal negatif (−). Catat angkanya sebagai tegangan mesin mati.</li><li>Hidupkan mesin, naikkan ke putaran sedang sekitar 3.000 sampai 4.000 rpm, lalu catat tegangannya.</li><li>Untuk uji starter, pasang probe, minta rekan menekan starter, dan catat tegangan terendah yang terbaca.</li></ol>
<h2>Bila hasilnya di luar batas</h2><ul><li><b>Tegangan mesin mati rendah:</b> isi ulang aki, lalu ukur lagi setelah istirahat. Bila cepat turun, curigai aki yang sudah lama atau arus bocor saat kunci OFF.</li><li><b>Pengisian tidak naik:</b> periksa ${kam('Kiprok', 'kiprok')} (regulator) dan ${kam('Spul / ACG', 'spul')} pengisian, serta kabel dan konektornya.</li><li><b>Tegangan di atas 15 V:</b> kiprok yang tidak membatasi tegangan dapat merusak aki dan lampu. Segera periksakan.</li><li><b>Tegangan jatuh saat starter:</b> bersihkan terminal yang kotor atau kendur, lalu uji ulang. Bila masih jatuh, ganti aki.</li></ul>
<p>Hati-hati: jangan menghubungkan kedua terminal dengan logam, hindari percikan api dekat aki, dan jangan menyentuh cairan aki. Urutan periksa lengkap ada di panduan <a href="cek-gejala-motor.html">cek gejala</a> bagian aki cepat habis.</p>`,
  'rasio-gir-motor.html': () => {
    const gd = 14, gb = 42, lb = 80, pr = 90, vg = 17, rt = 5, rpm = 8000, ra = gb / gd, dm = vg * 25.4 + 2 * lb * pr / 100, kl = Math.PI * dm / 1000;
    const kec = (g2, rp) => rp / (rt * g2 / gd) * kl * 60 / 1000, r60 = (g2) => 60000 / 60 / kl * rt * g2 / gd;
    return `<p>Pada motor berantai atau bergir, mengganti jumlah gigi gir depan dan belakang mengubah karakter motor: lebih galak di tarikan atau lebih panjang di kecepatan. Halaman ini menjelaskan hitungannya, dan alat interaktif di beranda menghitungnya otomatis, tanpa login.</p>
<h2>Rasio akhir</h2><p>Rumus: <b>rasio akhir = gigi gir belakang / gigi gir depan</b>. Contoh: gir depan ${gd} dan belakang ${gb} memberi rasio <b>${f(ra, 3)} : 1</b>, artinya roda berputar sekali setiap rantai memutar gir depan ${f(ra, 0)} kali. Rasio lebih besar (gir belakang lebih besar atau gir depan lebih kecil) menambah tarikan awal tetapi menurunkan kecepatan puncak, dan sebaliknya.</p>
<h2>Keliling ban</h2><p>Kode ban seperti <b>${lb}/${pr}-${vg}</b> berarti lebar ${lb} mm, tinggi dinding ${pr}% dari lebar, dan diameter velg ${vg} inci. Diameter ban = velg (inci × 25,4) + 2 × lebar × profil / 100 = ${f(dm, 1)} mm, sehingga keliling = π × diameter = <b>${f(kl, 3)} m</b>.</p>
<h2>Kecepatan dari putaran mesin</h2><p>Rumus: <b>kecepatan (km/jam) = rpm / (rasio transmisi total × rasio akhir) × keliling ban (m) × 60 / 1.000</b>. Rasio transmisi total adalah rasio primer dikali rasio gigi yang dipakai; lihat buku manual motor Anda. Dengan rasio transmisi total ${rt}, putaran ${f(rpm, 0)} rpm menghasilkan sekitar <b>${f(kec(gb, rpm), 1)} km/jam</b>.</p>
<p>Untuk melihat efek ganti gir, hitung putaran mesin pada 60 km/jam: dengan gir belakang ${gb} sekitar <b>${f(r60(gb), 0)} rpm</b>, dengan gir belakang ${gb + 2} sekitar <b>${f(r60(gb + 2), 0)} rpm</b>. Putaran lebih tinggi pada kecepatan yang sama berarti mesin bekerja lebih keras dan biasanya lebih boros.</p>
<h2>Catatan</h2><ul><li>Hasil teoretis: tanpa selip dan tanpa perubahan diameter ban saat melaju. Speedometer asli juga dapat berbeda dari kecepatan sebenarnya.</li><li>Motor matic memakai ${kam('CVT', 'CVT')} yang rasionya berubah otomatis, jadi hitungan ini berlaku untuk motor berantai atau bergir.</li><li>Ganti gir sekaligus dengan rantai agar aus merata, dan pastikan panjang rantai serta setelannya sesuai.</li></ul>`;
  },
  'torsi-tenaga-motor.html': () => {
    const kw1 = 10 * 6000 / 9549.3, ps2 = 8.5, kw2 = ps2 / 1.35962;
    return `<p>Spesifikasi motor biasanya memuat torsi dalam Nm dan tenaga dalam PS, HP, atau kW. Ketiganya berkaitan lewat putaran mesin. Alat interaktif di beranda menghitungnya langsung, tanpa login.</p>
<h2>Torsi dan tenaga: apa bedanya</h2><p>${kam('Torsi', 'Torsi')} adalah gaya putar mesin (Nm) yang terasa sebagai tarikan. Tenaga adalah seberapa cepat kerja itu dilakukan, yaitu torsi dikalikan putaran mesin. Karena itu puncak tenaga biasanya tercapai pada rpm lebih tinggi daripada puncak torsi.</p>
<h2>Dari torsi ke tenaga</h2><p>Rumus: <b>tenaga (kW) = torsi (Nm) × rpm / 9.549,3</b>. Kalikan kW dengan 1,35962 untuk PS atau 1,34102 untuk HP. Contoh: torsi 10 Nm pada 6.000 rpm = <b>${f(kw1)} kW</b> = <b>${f(kw1 * 1.35962, 1)} PS</b> = ${f(kw1 * 1.34102, 1)} HP.</p>
<h2>Dari tenaga ke torsi</h2><p>Rumus: <b>torsi (Nm) = tenaga (kW) × 9.549,3 / rpm</b>. Contoh: tenaga ${f(ps2, 1)} PS pada 6.000 rpm = ${f(kw2)} kW, sehingga torsinya sekitar <b>${f(kw2 * 9549.3 / 6000, 1)} Nm</b>.</p>
<h2>Kesetaraan satuan tenaga</h2><table><thead><tr><th>Satuan</th><th>Setara</th></tr></thead><tbody><tr><td>1 PS</td><td>0,7355 kW, atau 0,9863 HP</td></tr><tr><td>1 HP</td><td>0,7457 kW, atau 1,0139 PS</td></tr><tr><td>1 kW</td><td>1,3596 PS, atau 1,3410 HP</td></tr></tbody></table>
<h2>Catatan</h2><p>Angka pabrikan diukur di titik rpm tertentu dan pada kondisi pengujian tertentu. Tenaga yang terbaca di roda (dyno) lebih rendah karena rugi transmisi. Untuk satuan lain seperti kgf·m, lihat <a href="konversi-satuan-motor.html">konversi satuan motor</a>.</p>`;
  },
  'konversi-satuan-motor.html': () => {
    const ek = (c, i, j, v) => f(v * KV[c][1][i][1] / KV[c][1][j][1], 4);
    const baris = (c, i, j, ns) => ns.map((n) => `<tr><td>${f(n, 0)} ${e(KV[c][1][i][0])}</td><td>${ek(c, i, j, n)} ${e(KV[c][1][j][0])}</td></tr>`).join('');
    const kes = (c) => KV[c][1].slice(1).map((u) => `<li>1 ${e(u[0])} = ${f(u[1], 4)} ${e(KV[c][1][0][0])}</li>`).join('');
    return `<p>Buku manual, torsi baut, dan tekanan ban sering memakai satuan berbeda. Berikut konversi yang paling sering dipakai di bengkel. Di beranda, alat konversi interaktif mengubah semua satuan sekaligus, tanpa login.</p>
<h2>Torsi: Nm, kgf·m, kgf·cm, lb·ft</h2><ul>${kes(0)}</ul><table><thead><tr><th>Torsi</th><th>Setara</th></tr></thead><tbody>${baris(0, 0, 1, [5, 8, 10, 12, 15, 20, 25, 30])}</tbody></table><p>${e(KV[0][2])}</p>
<h2>Tekanan: kPa, psi, bar, kgf/cm²</h2><ul>${kes(1)}</ul><table><thead><tr><th>Tekanan</th><th>Dalam kPa</th><th>Dalam bar</th></tr></thead><tbody>${[20, 25, 28, 30, 32, 35].map((n) => `<tr><td>${n} psi</td><td>${ek(1, 1, 0, n)}</td><td>${ek(1, 1, 2, n)}</td></tr>`).join('')}</tbody></table><p>${e(KV[1][2])}</p>
<h2>Panjang: mm, cm, inci</h2><ul>${kes(2)}</ul><table><thead><tr><th>Ukuran velg</th><th>Dalam mm</th></tr></thead><tbody>${[14, 17, 18, 21].map((n) => `<tr><td>${n} inci</td><td>${ek(2, 2, 0, n)}</td></tr>`).join('')}</tbody></table><p>${e(KV[2][2])}</p>
<h2>Volume: cc, ml, liter</h2><ul>${kes(3)}</ul><p>${e(KV[3][2])} Misalnya mesin 124,9 cc setara 0,1249 liter. Untuk menghitung cc dari bore dan stroke, lihat <a href="kalkulator-motor.html">kalkulator mesin motor</a>.</p>`;
  },
  'teknologi-motor.html': () => {
    const URUT = [['injeksi', 'Injeksi dan sensor'], ['listrik', 'Motor listrik dan hybrid'], ['keselamatan', 'Keselamatan aktif'], ['pintar', 'Fitur pintar dan konektivitas']];
    const grup = (t) => URUT.map((u) => u[0]).filter((k) => t[0].split(' ').includes(k)).pop();
    return `<p>Motor masa kini makin bergantung pada komputer dan sensor. Berikut ${TEK.length} teknologi yang paling sering ditemui di bengkel: cara kerjanya secara singkat dan hal yang perlu diperhatikan teknisi. Untuk pemeriksaan dasar, lihat juga <a href="cek-aki-motor.html">cek aki dan pengisian</a> serta <a href="cek-gejala-motor.html">cek gejala kerusakan</a>.</p>`
      + URUT.map(([k, j]) => `<h2>${e(j)}</h2>` + TEK.filter((t) => grup(t) === k).map((t) => `<h3 id="${slug(t[1])}">${e(t[1])}</h3><p>${e(t[2])}</p><p><b>Buat bengkel:</b> ${e(t[3])}</p>`).join('')).join('')
      + `<p><i>Ringkasan umum. Fitur berbeda-beda tiap model dan tahun, dan belum tentu memuat rilis paling baru. Untuk yang pasti, cek buku manual atau dealer resmi.</i></p>`;
  },
  'tips-rawat-motor.html': () => `<p>Kebiasaan sederhana yang membuat motor lebih awet dan irit bahan bakar.</p><ul>${TIPS.map((t) => `<li><b>${e(t[0])}.</b> ${e(t[1])}</li>`).join('')}</ul>`
};
const CSS = ':root{color-scheme:light dark;--bg:#F2F5FA;--sf:#fff;--ink:#121C2B;--mu:#56657C;--ln:#D9E1EC;--ac:#0F2B50;--rd:#D0101E}@media(prefers-color-scheme:dark){:root{--bg:#0A1220;--sf:#101B2E;--ink:#E6EDF7;--mu:#9FB1C9;--ln:#22314A;--ac:#8DB8F2;--rd:#FF6B76}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Plus Jakarta Sans",system-ui,sans-serif}a{color:var(--ac)}header{border-bottom:2px solid transparent;border-image:linear-gradient(90deg,var(--ac) 0 72%,var(--rd) 72% 100%) 1;background:var(--sf)}.w{max-width:680px;margin:0 auto;padding:0 18px}header .w{display:flex;align-items:center;gap:10px;padding-top:10px;padding-bottom:10px}header b{flex:1;font-size:15px}.btn{display:inline-block;padding:10px 16px;border-radius:12px;background:var(--ac);color:var(--bg);font-weight:700;text-decoration:none}nav.bc{font-size:13px;color:var(--mu);padding:14px 0 0}h1{font-size:clamp(25px,6vw,32px);line-height:1.2;margin:10px 0 12px;letter-spacing:-.02em}h2{font-size:20px;margin:30px 0 8px;padding-top:18px;border-top:1px solid var(--ln)}li{margin:6px 0}dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0;color:var(--mu)}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 10px;border-bottom:1px solid var(--ln)}@media(max-width:480px){td,th{padding:7px 5px;font-size:14px;overflow-wrap:anywhere}}.cta{margin:30px 0;padding:18px;border-radius:18px;background:var(--sf);border:1px solid var(--ln)}.cta p{margin:0 0 12px}footer{margin-top:36px;padding:20px 0 40px;border-top:1px solid var(--ln);font-size:13.5px;color:var(--mu)}address{font-style:normal;margin:4px 0 10px}ul.l{list-style:none;padding:0}ul.l li{margin:8px 0}';
/* ====================== SEO: judul, deskripsi, penulis, gambar pratinjau ====================== */
const TGL_ID = '6 Desember 2026', TGL_TERBIT = '2026-12-02';
/* halaman yang isinya berubah pada rilis terakhir memakai tanggal ini; halaman lain tetap TGL supaya lastmod tidak naik tanpa perubahan isi */
const TGL2 = '2026-12-08', TGL2_ID = '8 Desember 2026';
const OG = BASE + 'assets/og-ruang-vokasi.jpg';
const OG_ALT = 'Ruang Vokasi: Belajar. Berkarya. Berkompetensi. Platform pembelajaran vokasi Indonesia';
const BRAND = ' | Ruang Vokasi';
const ORG_ID = BASE + '#ruang-vokasi', PERSON_ID = BASE + '#kang-nono', SITUS_ID = BASE + '#situs';
const NPSN = { 'SMKS Darul Fatwa': '20253021', 'SMKS Medina Bandung': '20219163' };
const PENULIS = {
  '@type': 'Person', '@id': PERSON_ID, name: 'Karyono, S.T.', alternateName: ['Kang Nono', '@pakar1501'],
  jobTitle: 'Guru Teknik Bisnis Sepeda Motor', image: BASE + 'assets/kang-nono.jpg', url: BASE + 'tentang.html'
};
const ORG = { '@type': 'Organization', '@id': ORG_ID, name: 'Ruang Vokasi', alternateName: ['Ruang Vokasi SMK', 'SIPAV', 'Sistem Pembelajaran dan Asesmen Vokasi'], url: BASE, logo: { '@type': 'ImageObject', url: BASE + 'assets/icon-512.png', width: 512, height: 512 }, founder: { '@id': PERSON_ID } };
const GAMBAR = { '@type': 'ImageObject', url: OG, width: 1200, height: 630 };
/* [judul pendek (+ " | Ruang Vokasi" harus <= 60 huruf), deskripsi 110 sampai 160 huruf]. Judul h1 tetap dari PAGES di js/publik.js */
const SEO = {
  'motor-listrik-baterai.html': ['Motor Listrik dan Baterai: LFP vs NMC', 'Komponen motor listrik, beda baterai LFP dan NMC, cara menghitung kemasan baterai (tegangan, kapasitas, Wh), pemeriksaan dasar, dan gejala umum.'],
  'diagnosis-injeksi-ecu.html': ['Kode Kedip MIL Honda PGM-FI: Cara Baca', 'Cara membaca kedipan lampu MIL motor Honda injeksi PGM-FI, daftar kode umum sensor MAP, ECT, TP, O2, CKP, dan urutan diagnosis dengan multimeter.'],
  'cvt-motor-matik.html': ['CVT Motor Matik: Cara Kerja dan Gejala', 'Cara kerja CVT motor matik, fungsi roller, sabuk V, kampas kopling, tanda aus tiap komponen, serta gejala umum seperti getar dan tarikan berat.'],
  'sistem-abs-motor.html': ['Sistem ABS Motor: Cara Kerja dan Gejala', 'Cara kerja ABS motor, komponen sensor roda dan modulator hidrolik, gejala lampu ABS menyala, dan contoh hitung jarak pengereman kering dan basah.'],
  'diagnosis-multimeter-motor.html': ['Diagnosis Kelistrikan Motor, Multimeter', 'Cara memakai multimeter untuk tegangan, hambatan, dan arus pada motor, uji voltage drop, hukum Ohm dengan contoh hitung, dan urutan menelusuri kerusakan.'],
  'sistem-pengisian-pengapian-motor.html': ['Sistem Pengisian dan Pengapian Motor', 'Cara kerja spul, kiprok, aki, CDI, koil, dan busi pada sepeda motor, hitungan beban listrik, gejala umum, dan urutan pemeriksaan dengan multimeter.'],
  'sistem-pendingin-motor.html': ['Sistem Pendingin Motor: Radiator, Termostat', 'Cara kerja pendingin cairan motor: radiator, pompa air, termostat, kipas, dan tutup radiator, gejala overheat, perawatan, serta contoh hitung panas.'],
  'teknologi-motor.html': ['Teknologi Motor Terbaru: EFI, Listrik, ABS', 'Penjelasan ringkas teknologi motor masa kini: injeksi EFI dan sensor, motor listrik dan BMS, ABS, kopling otomatis, smart key, plus catatan untuk bengkel.'],
  'kalkulator-motor.html': ['Kalkulator Motor: cc, Rasio Kompresi, BBM', 'Hitung cc mesin dari bore dan stroke, rasio kompresi, konsumsi BBM, dan jadwal servis motor. Ada rumus dan contoh hitung, tanpa login.'],
  'cek-gejala-motor.html': ['Cek Gejala Motor: Sulit Hidup, Brebet, Boros', 'Langkah periksa berurutan untuk motor sulit hidup, brebet, boros BBM, rem kurang pakem, aki cepat habis, dan knalpot berasap, dari penyebab paling umum.'],
  'siap-berkendara.html': ['Daftar Periksa Sebelum Berkendara Motor', 'Sepuluh butir pemeriksaan singkat sebelum naik motor, dari ban, rem, lampu, dan oli sampai perlengkapan berkendara, agar perjalanan lebih aman.'],
  'kamus-otomotif.html': ['Kamus Istilah Otomotif Sepeda Motor', `${KM.length} istilah otomotif motor dijelaskan singkat: CVT, V-belt, torsi, rasio kompresi, bore dan stroke, kiprok, spul, JASO, dan lainnya.`],
  'cek-aki-motor.html': ['Cek Aki Motor: Batas Tegangan Normal', 'Cara mengukur tegangan aki motor dengan multimeter saat mesin mati, hidup, dan starter, dengan batas normal 12,6 V dan pengisian 13,5 sampai 15 V.'],
  'rasio-gir-motor.html': ['Rasio Gir Motor dan Kecepatan: Cara Hitung', 'Hitung rasio akhir gir depan dan belakang, keliling ban, putaran mesin, dan kecepatan pada rpm tertentu untuk motor berantai, lengkap dengan contoh.'],
  'torsi-tenaga-motor.html': ['Torsi dan Tenaga Motor: Rumus Nm ke PS, kW', 'Rumus mengubah torsi (Nm) dan rpm menjadi tenaga PS, HP, dan kW, serta sebaliknya, lengkap dengan contoh hitung dan tabel kesetaraan satuan tenaga.'],
  'konversi-satuan-motor.html': ['Konversi Satuan Motor: Nm, kgf·m, psi, kPa', 'Tabel konversi torsi (Nm, kgf·m), tekanan ban (psi, kPa, bar), panjang (mm, inci), dan volume (cc, liter) yang sering dipakai di bengkel sepeda motor.'],
  'tips-rawat-motor.html': ['Tips Rawat dan Hemat BBM Motor', 'Enam kebiasaan sederhana agar motor awet dan irit BBM: tekanan ban, oli sesuai jadwal, gas dan rem halus, beban, serta perawatan rantai dan CVT.']
};
const TERBIT = { 'teknologi-motor.html': TGL };
const BAGIAN = { 'motor-listrik-baterai.html': 'Teknologi motor', 'diagnosis-injeksi-ecu.html': 'Diagnosis', 'cvt-motor-matik.html': 'Diagnosis', 'sistem-abs-motor.html': 'Diagnosis', 'diagnosis-multimeter-motor.html': 'Diagnosis', 'sistem-pengisian-pengapian-motor.html': 'Diagnosis', 'sistem-pendingin-motor.html': 'Perawatan', 'teknologi-motor.html': 'Teknologi motor', 'kamus-otomotif.html': 'Kamus', 'cek-gejala-motor.html': 'Perawatan', 'siap-berkendara.html': 'Perawatan', 'tips-rawat-motor.html': 'Perawatan' };
/* pertanyaan umum (indeks FAQ di js/publik.js) yang juga ditampilkan di halaman terkait, dengan markup FAQPage */
const FAQ_HAL = { 'kalkulator-motor.html': [0, 1], 'cek-gejala-motor.html': [2], 'kamus-otomotif.html': [3], 'cek-aki-motor.html': [4], 'rasio-gir-motor.html': [5], 'torsi-tenaga-motor.html': [6] };
const CTA = { 'teknologi-motor.html': ['./#teknologi', 'Lihat dengan filter'] };
for (const p of PAGES) {
  const s = SEO[p[0]];
  if (!s) throw new Error('SEO belum diisi untuk ' + p[0]);
  if ((s[0] + BRAND).length > 60) throw new Error('Judul > 60 huruf: ' + p[0] + ' (' + (s[0] + BRAND).length + ')');
  if (s[1].length < 110 || s[1].length > 160) throw new Error('Deskripsi harus 110 sampai 160 huruf: ' + p[0] + ' (' + s[1].length + ')');
}
const CSS2 = CSS + '.meta{font-size:13px;color:var(--mu);margin:-4px 0 14px}.toc{background:var(--sf);border:1px solid var(--ln);border-radius:14px;padding:12px 16px;margin:16px 0}.toc b{display:block;font-size:13px;color:var(--mu)}.toc ul{margin:6px 0 0;padding-left:18px}h2,h3{scroll-margin-top:12px}.faq h3{font-size:16px;margin:14px 0 2px}.faq p{margin:0 0 8px}main address{font-style:normal}a:focus-visible,.btn:focus-visible{outline:2px solid var(--ac);outline-offset:2px}'
  + '.merek{background:#0F2B50;color:#fff;border-radius:22px;padding:22px 20px;margin:14px 0 20px}.merek .mk-h{display:flex;align-items:center;gap:14px}.merek .mk-ic{flex:none;width:64px;height:64px;border-radius:18px;background:#fff;display:grid;place-items:center}.merek .mk-ic svg{width:40px;height:40px;fill:#0F2B50}.merek b{display:block;font-size:clamp(22px,6vw,30px);line-height:1.1;letter-spacing:.01em}.merek small{display:block;margin-top:4px;font-size:11.5px;font-weight:600;letter-spacing:.04em;color:#B8CEEB}.merek hr{border:0;border-top:1px solid #46608A;margin:16px 0}.merek .mk-t{font-size:clamp(20px,5.4vw,26px);font-weight:800;line-height:1.25;margin:0 0 8px}.merek p{margin:0 0 10px;color:#DEE8F6}.merek ul{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:12px 0}.merek li{margin:0;padding:6px 14px;border-radius:99px;background:#284268;color:#D6E2F3;font-size:13px;font-weight:600}.merek .mk-f{font-size:11.5px;font-weight:600;letter-spacing:.05em;color:#B8CEEB;margin:6px 0 0}.nama dt{margin-top:10px}.nama dd{color:var(--ink)}'
  /* area sentuh minimal 44 px di HP: tautan teks diperluas tanpa mengubah tata letak */
  + 'nav.bc a,.meta a{display:inline-block;padding:14px 6px;margin:-14px -6px}ul.l li{margin:0;border-bottom:1px solid var(--ln)}ul.l li:last-child{border-bottom:0}ul.l a{display:block;padding:12px 2px;min-height:44px}.toc ul{list-style:none;padding-left:0}.toc li{margin:0}.toc a{display:block;padding:11px 0;min-height:44px}footer a{display:inline-block;padding:11px 4px}.btn{min-height:44px}.btn.blok{display:block;text-align:center;padding:13px 16px;margin:10px 0 4px;min-height:48px}';

/* satu sumber meta SEO untuk semua halaman dan beranda (dipakai juga untuk menimpa kepala index.html) */
const metaSeo = ({ url, ttl, desk, tipe = 'article', robots = 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1', terbit, bagian, ubah = TGL }) => [
  `<title>${e(ttl)}</title>`,
  `<meta name="description" content="${e(desk)}">`,
  `<meta name="robots" content="${robots}">`,
  `<meta name="author" content="Karyono, S.T. (Kang Nono)">`,
  `<link rel="canonical" href="${url}">`,
  `<link rel="alternate" hreflang="id" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">`,
  `<meta property="og:type" content="${tipe}"><meta property="og:title" content="${e(ttl)}"><meta property="og:description" content="${e(desk)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Ruang Vokasi"><meta property="og:locale" content="id_ID">`,
  `<meta property="og:image" content="${OG}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(OG_ALT)}">`,
  ...(tipe === 'article' ? [`<meta property="article:published_time" content="${terbit || TGL_TERBIT}"><meta property="article:modified_time" content="${ubah}"><meta property="article:section" content="${e(bagian || 'Panduan motor')}">`] : []),
  `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(ttl)}"><meta name="twitter:description" content="${e(desk)}"><meta name="twitter:image" content="${OG}"><meta name="twitter:image:alt" content="${e(OG_ALT)}">`
].join('\n');

const kakiHalaman = `<footer><div class="w"><b>Ruang Vokasi</b>: platform pembelajaran, praktik, asesmen, dan pengembangan kompetensi peserta didik SMK. Alat bantu dan panduan motor oleh Kang Nono (Karyono, S.T.), guru Teknik Bisnis Sepeda Motor.<a href="./">Beranda</a> · <a href="tefa.html">Ruang TeFa</a> · <a href="business-center.html">Business Center Otomotif</a> · <a href="tentang.html">Tentang Ruang Vokasi</a> · <a href="sitemap.xml">Peta situs</a> · © 2026 Ruang Vokasi | supported by @pakar1501</div></footer>`;
const kepalaHalaman = `<header><div class="w"><b>Ruang Vokasi</b><a class="btn" href="./">Beranda</a></div></header>`;
const ikon = '<meta name="theme-color" content="#0F2B50">\n<link rel="icon" href="assets/favicon.png">\n<link rel="apple-touch-icon" href="assets/icon-192.png">';
const bungkus = ({ meta, ld, isiBody, css = CSS2, ikonHtml = ikon, kepala = kepalaHalaman, kaki = kakiHalaman }) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${meta}
${ikonHtml}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style>
</head>
<body>
${kepala}
${isiBody}
${kaki}
</body>
</html>
`;
const crumbs = (nama, url, induk) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: BASE }, ...(induk ? [{ '@type': 'ListItem', position: 2, name: induk[0], item: induk[1] }] : []), { '@type': 'ListItem', position: induk ? 3 : 2, name: nama, item: url }] });
const bylineHtml = (tgl = TGL, tglId = TGL_ID) => `<p class="meta">Oleh <a href="tentang.html">Kang Nono (Karyono, S.T.)</a>, guru Teknik Bisnis Sepeda Motor · Diperbarui <time datetime="${tgl}">${tglId}</time></p>`;

/* Halaman statis (Ruang TeFa, Tentang, Business Center, panduan motor): satu bahasa desain dengan beranda Ruang Vokasi (css/publik.css, .rv); warna Berkarya (oranye) sebagai penanda */
const CSS_TEFA = CSS2 + ':root{--navy:#0F2A5C;--or:#EA580C;--or-t:#C2410C;--bl:#2563EB}@media(prefers-color-scheme:dark){:root{--navy:#9DB7F5;--or:#FB923C;--or-t:#FDBA74;--bl:#60A5FA;--bg:#0B1220;--sf:#121B2E;--ln:#22304A}}'
  + 'body{background:var(--bg)}header{border:0;border-bottom:1px solid var(--ln);background:var(--bg)}header .w{max-width:1000px}header a.lg{display:flex;flex:1;line-height:0}header a.lg img{height:36px;width:auto}header .btn{background:var(--navy);color:var(--bg);border-radius:99px;padding:10px 20px}'
  + 'main.tf{max-width:1000px;margin:0 auto;padding:0 18px}.tf nav.bc{padding-top:18px}.tf h1,.tf h2{font-family:Newsreader,Georgia,serif;font-weight:400}'
  + '.tf .hero{padding:26px 0 8px}.tf .hero .kk{display:block;margin:0 0 16px;font:800 13px/1 Manrope,"Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:var(--navy)}.tf .hero .kk::before{content:"";display:block;width:64px;height:4px;margin-bottom:16px;border-radius:4px;background:linear-gradient(90deg,var(--bl) 0 33.3%,var(--or) 33.3% 66.6%,var(--navy) 66.6%)}'
  + '.tf h1{font-size:clamp(38px,10vw,64px);line-height:1.04;letter-spacing:-.03em;margin:0 0 16px;text-wrap:balance}.tf .lead{max-width:36em;font-size:17px;line-height:1.7;color:var(--mu);margin:0}'
  + '.tf .pil{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 0;padding:0;list-style:none}.tf .pil li{margin:0;padding:7px 12px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);font-size:13px;font-weight:600}'
  + '.tf .meta{margin:18px 0 0}.tf h2{font-size:clamp(26px,6vw,38px);line-height:1.12;letter-spacing:-.02em;margin:56px 0 12px;padding-top:0;border-top:0;text-wrap:balance}'
  + '.tf h2::before{content:"";display:block;width:36px;height:4px;margin-bottom:14px;border-radius:4px;background:var(--or)}'
  + '.tf .toc{border-radius:18px}.tf ul.kt{list-style:none;padding:0;display:grid;gap:0;margin:18px 0 0}.tf ul.kt li{margin:0;padding:16px 0;border-top:1px solid var(--ln);color:var(--mu)}.tf ul.kt li b{display:block;margin-bottom:3px;font:400 21px/1.25 Newsreader,Georgia,serif;color:var(--ink)}'
  + '.tf ol.alur{list-style:none;counter-reset:a;margin:18px 0 0;padding:26px 20px;border-radius:26px;background:#0F2A5C;color:#F2F5FB}.tf ol.alur li{position:relative;counter-increment:a;margin:0;padding:12px 0 12px 52px;color:#C3CEE6}.tf ol.alur li::before{content:counter(a);position:absolute;left:0;top:12px;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--or);box-shadow:0 0 0 3px rgba(255,255,255,.9);color:#fff;font:700 14px/1 Manrope,"Plus Jakarta Sans",system-ui,sans-serif}.tf ol.alur li:last-child::before{background:#4F6FC4}'
  + '.tf ol.alur li:not(:last-child)::after{content:"";position:absolute;left:17px;top:54px;bottom:-12px;width:2px;background:rgba(255,255,255,.3)}.tf ol.alur li b{display:block;font:400 21px/1.25 Newsreader,Georgia,serif;color:#fff}'
  + '@media(min-width:760px){.tf ul.kt{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px}.tf ol.alur{padding:38px 40px}}@media(min-width:960px){.tf ul.kt.k4{grid-template-columns:repeat(4,minmax(0,1fr))}}'
  + '.tf .faq h3{font:700 16px/1.4 Manrope,"Plus Jakarta Sans",system-ui,sans-serif;margin:0;padding:16px 0 4px;border-top:1px solid var(--ln)}.tf .faq p{margin:0;padding-bottom:12px;color:var(--mu)}'
  + '.tf .cta{margin:56px 0 0;padding:44px 22px;border-radius:28px;border:0;background:#E7EDF8;text-align:center;color:#0E1B33}.tf .cta p{max-width:30em;margin:0 auto 18px;font-size:16.5px;line-height:1.7;color:#4F5A73}.tf .cta p b{display:block;margin-bottom:6px;font:400 clamp(24px,6vw,34px)/1.15 Newsreader,Georgia,serif;color:#0F2A5C}.tf .cta .btn{background:#0F2A5C;color:#fff;border-radius:99px;padding:13px 26px}'
  + '.tf ul.l a{font-weight:600}footer{max-width:1000px;margin:56px auto 0;padding:30px 18px 40px;text-align:center}footer .fb{display:block;margin:0 0 12px;font:800 15px/1.2 Manrope,"Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.06em;color:var(--ink)}footer .fb i{font-style:normal;font-weight:400;color:var(--mu);margin:0 .4em}footer .fb span{font:italic 400 17px Newsreader,Georgia,serif;letter-spacing:0;color:var(--mu)}'
  + '.tf .merek{border-radius:28px;padding:28px 22px;margin:26px 0 8px}.tf .merek b{font-family:Newsreader,Georgia,serif;font-weight:400}.tf .merek .mk-t{font-family:Newsreader,Georgia,serif;font-weight:400}.tf .btn.blok{border-radius:99px;max-width:360px}.tf dl.nama{margin:14px 0 0;display:grid;gap:0}.tf dl.nama dt{margin:0;padding-top:14px;border-top:1px solid var(--ln);font:700 12px/1.2 Manrope,"Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--or-t)}.tf dl.nama dd{margin:3px 0 14px}.tf ul.pil2{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:0}.tf ul.pil2 li{margin:0;padding:16px 0 16px 16px;border-left:3px solid var(--c);color:var(--mu)}.tf ul.pil2 li b{display:block;font:400 24px/1.2 Newsreader,Georgia,serif;color:var(--ink)}.tf ul.pil2 .p1{--c:var(--bl)}.tf ul.pil2 .p2{--c:var(--or)}.tf ul.pil2 .p3{--c:var(--navy)}@media(min-width:760px){.tf ul.pil2{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:28px}}'
  + '.tf.art{max-width:780px}.tf.art h1{font-size:clamp(30px,7vw,46px)}.tf .hero .meta{margin-top:14px}.tf table{display:block;max-width:100%;overflow-x:auto}.tf ul.l li b{display:block}.tf ul.l li span{display:block;font-size:14px;color:var(--mu)}'
  + '@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}';
const kepalaTefa = `<header><div class="w"><a class="lg" href="./" aria-label="Ruang Vokasi, ke beranda"><img src="assets/logo-ruang-vokasi.svg" alt="Ruang Vokasi" width="104" height="36"></a><a class="btn" href="./">Beranda</a></div></header>`;
const kakiTefa = `<footer><span class="fb">RUANG VOKASI<i>|</i><span>Ekosistem digital pendidikan vokasi.</span></span><a href="./">Beranda</a> · <a href="tefa.html">Ruang TeFa</a> · <a href="business-center.html">Business Center Otomotif</a> · <a href="tentang.html">Tentang Ruang Vokasi</a> · <a href="sitemap.xml">Peta situs</a><br>© 2026 Ruang Vokasi. Hak cipta dilindungi.<br>Supported by @pakar1501</footer>`;

function halaman(p) {
  const [file, judul, , alat] = p, url = BASE + file, [jd, desk] = SEO[file], ttl = jd + BRAND;
  /* id pada h2 dan daftar isi (tautan lompat) */
  const ids = new Set(), hs = [];
  const tambahId = (html) => html.replace(/<h2>(.*?)<\/h2>/g, (m, t) => { let id = slug(t.replace(/<[^>]+>/g, '')) || 'bagian', n = 2, b = id; while (ids.has(id)) id = b + '-' + n++; ids.add(id); hs.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const badan = tambahId(isi[file]());
  const fq = (FAQ_HAL[file] || []).map((i) => FAQ[i]).filter(Boolean);
  const faqHtml = fq.length ? tambahId('<h2>Pertanyaan umum</h2>') + `<div class="faq">${fq.map((x) => `<h3>${e(x[0])}</h3><p>${e(x[1])}</p>`).join('')}</div>` : '';
  const toc = hs.length >= 3 ? `<nav class="toc" aria-label="Isi halaman"><b>Isi halaman</b><ul>${hs.map((h) => `<li><a href="#${h[0]}">${h[1]}</a></li>`).join('')}</ul></nav>` : '';
  const terbit = TERBIT[file] || TGL_TERBIT;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': file === 'kamus-otomotif.html' ? 'DefinedTermSet' : 'Article', '@id': url + '#halaman', name: judul, headline: judul, description: desk, url, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, inLanguage: 'id', datePublished: terbit, dateModified: TGL, image: GAMBAR, isPartOf: { '@type': 'WebSite', '@id': SITUS_ID, name: 'Ruang Vokasi', url: BASE }, author: { '@id': PERSON_ID }, publisher: { '@id': ORG_ID }, ...(file === 'kamus-otomotif.html' ? { hasDefinedTerm: KM.map((k) => ({ '@type': 'DefinedTerm', name: k[0], description: k[1] })) } : {}) },
    crumbs(judul, url),
    ...(fq.length ? [{ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: fq.map((x) => ({ '@type': 'Question', name: x[0], acceptedAnswer: { '@type': 'Answer', text: x[1] } })) }] : []),
    PENULIS, ORG] };
  const lain = PAGES.filter((x) => x[0] !== file).map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('') + '<li><a href="tentang.html">Tentang Ruang Vokasi dan aplikasinya</a></li>';
  const c = CTA[file], cta = c ? `<div class="cta"><p><b>Versi interaktifnya ada di beranda.</b> Berjalan di HP.</p><a class="btn" href="${c[0]}">${c[1]}</a></div>`
    : alat ? `<div class="cta"><p><b>Lebih cepat dengan versi interaktif.</b> Tanpa login, berjalan di HP.</p><a class="btn" href="./#alat-${alat}">Buka alatnya</a></div>`
      : `<div class="cta"><p><b>Alat bantu otomotif lainnya</b> tersedia di beranda.</p><a class="btn" href="./">Buka beranda</a></div>`;
  return bungkus({
    meta: metaSeo({ url, ttl, desk, terbit, bagian: BAGIAN[file] || 'Alat hitung motor' }), ld,
    css: CSS_TEFA, kepala: kepalaTefa, kaki: kakiTefa,
    isiBody: `<main class="tf art">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › ${e(judul)}</nav>
<section class="hero"><span class="kk">${e(BAGIAN[file] || 'Alat hitung motor')}</span><h1>${e(judul)}</h1>
${bylineHtml()}</section>
${toc}
${badan}
${faqHtml}
${cta}
<h2>Panduan lainnya</h2><ul class="l">${lain}</ul>
</main>`
  });
}
for (const p of PAGES) fs.writeFileSync(path.join(root, 'public', p[0]), halaman(p));

/* tentang.html: AboutPage + penulis + dua sekolah, daftar semua panduan dari PAGES. Struktur nama mengikuti kartu identitas Ruang Vokasi. */
const TOPI = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12 60 26 32 40 4 26z"/><path d="M16 36v10c0 3 7 8 16 8s16-5 16-8V36L32 45z"/><rect x="55" y="27" width="3" height="19" rx="1.5"/></svg>';
const TAG = ['Digital Learning', 'Practical Learning', 'Assessment', 'Portfolio'];
const NAMA = [['Nama produk', 'RUANG VOKASI'], ['Nama sistem', 'Sistem Pembelajaran dan Asesmen Vokasi'], ['Singkatan', 'SIPAV'], ['Sasaran', 'SMK/MAK'], ['Identitas sekolah', 'dapat dikonfigurasi masing-masing sekolah.']];
function tentang() {
  const url = BASE + 'tentang.html', ttl = 'Tentang Ruang Vokasi SMK: Platform Belajar dan Asesmen', desk = 'Ruang Vokasi (SIPAV): platform digital pembelajaran, praktik, asesmen, dan kompetensi peserta didik SMK. Lengkap dengan alat bantu otomotif.';
  if (ttl.length > 60 || desk.length > 160) throw new Error('tentang.html: judul atau deskripsi terlalu panjang (' + ttl.length + ', ' + desk.length + ')');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'AboutPage', '@id': url + '#halaman', name: ttl, description: desk, url, inLanguage: 'id', dateModified: TGL2, isPartOf: { '@type': 'WebSite', '@id': SITUS_ID, name: 'Ruang Vokasi', url: BASE }, about: [{ '@id': ORG_ID }, { '@id': PERSON_ID }], primaryImageOfPage: GAMBAR },
    crumbs('Tentang', url), PENULIS, ORG] };
  const kartu = `<section class="merek" aria-label="Identitas Ruang Vokasi"><div class="mk-h"><span class="mk-ic">${TOPI}</span><div><b>RUANG VOKASI</b><small>INDONESIAN VOCATIONAL LEARNING PLATFORM</small></div></div><hr><p class="mk-t">Belajar. Berkarya. Berkompetensi.</p><p>Platform digital pembelajaran, praktik, asesmen, dan pengembangan kompetensi peserta didik SMK.</p><ul>${TAG.map((t) => `<li>${t}</li>`).join('')}</ul><p class="mk-f">PLATFORM PEMBELAJARAN VOKASI INDONESIA</p></section>`;
  return bungkus({
    meta: metaSeo({ url, ttl, desk, tipe: 'website' }), ld,
    css: CSS_TEFA, kepala: kepalaTefa, kaki: kakiTefa,
    isiBody: `<main class="tf">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › Tentang</nav>
<section class="hero"><span class="kk">Tentang</span><h1>Tentang Ruang Vokasi</h1>
<p class="lead">Ruang Vokasi adalah platform digital pembelajaran, praktik, asesmen, dan pengembangan kompetensi peserta didik SMK. Satu tempat untuk materi, lembar kerja, ujian, nilai, dan portofolio. Pustaka alat bantu dan panduan motor di dalamnya dibuat oleh Kang Nono (Karyono, S.T.), guru Teknik Bisnis Sepeda Motor.</p></section>
${kartu}
<p><a class="btn blok" href="./#masuk">Masuk ke Platform</a></p>
<p>Akun diberikan oleh sekolah Anda. Belum punya akun? <a href="./">Buka beranda dengan alat bantu otomotif</a>.</p>
<h2 id="pilar">Tiga pilar</h2>
<ul class="pil2"><li class="p1"><b>Belajar</b>Memahami sebelum melakukan: materi, LKPD digital, dan literasi teknologi.</li><li class="p2"><b>Berkarya</b>Belajar melalui pengalaman nyata: praktik kejuruan, Teaching Factory, dan PKL.</li><li class="p3"><b>Berkompetensi</b>Membuktikan kemampuan: asesmen, ujian, nilai, dan portofolio.</li></ul>
<h2 id="nama">Struktur nama</h2>
<dl class="nama">${NAMA.map((n) => `<dt>${e(n[0])}</dt><dd>${e(n[1])}</dd>`).join('')}</dl>
<h2 id="fitur">Satu platform, sepuluh modul</h2>
<ul class="kt">${MOD.map((m) => `<li><b>${m[0]}</b>${m[1]}</li>`).join('')}</ul>
<h2 id="tefa">Ruang TeFa</h2>
<p>Teaching Factory adalah model pembelajaran SMK berbasis produk atau jasa nyata dengan standar industri. Ruang TeFa mencatat, mengelola, dan menilai kegiatan itu. Business Center Otomotif menjadi unit usaha di Ruang TeFa, berisi layanan dan pustaka alat bantu serta panduan otomotif. <a href="tefa.html">Baca selengkapnya tentang Ruang TeFa</a>.</p>
<h2 id="infra">Infrastruktur bersama</h2>
<p>Database, penyimpanan, PWA, mode offline, dan sinkronisasi dipakai oleh semua modul. Aplikasi dapat dipasang di HP dan tetap bisa dipakai saat sinyal lemah.</p>
<h2 id="panduan">Panduan dan alat bantu</h2>
<ul class="l">${PAGES.map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('')}</ul>
</main>`
  });
}
fs.writeFileSync(path.join(root, 'public', 'tentang.html'), tentang());

/* pintu masuk sekolah: smk-medina/ dan smk-darul-fatwa/ hanya halaman pendek untuk tautan yang dibagikan.
   Pratinjau (WhatsApp, dll.) menampilkan satu sekolah dengan logonya apa adanya; saat dibuka langsung masuk ke ../?s=<sekolah>.
   noindex dan tidak masuk sitemap, jadi pencarian tetap hanya menampilkan satu merek. Nama, logo, dan parameter diambil dari SCH_LIST di js/sekolah.js (satu sumber). */
const sekSrc = fs.readFileSync(path.join(root, 'js/sekolah.js'), 'utf8');
const SC = {}; vm.createContext(SC);
vm.runInContext("var LOGO_DF='',LOGO_MEDINA='';" + sekSrc.slice(sekSrc.indexOf('var SCH_LIST='), sekSrc.indexOf('var SCH_URUT')) + ';this.L=SCH_LIST', SC);
const WARNA = { MEDINA: '#006030', DF: '#00743A' };
const PINTU = [['smk-medina', 'MEDINA'], ['smk-darul-fatwa', 'DF']];
const CSS_PINTU = ':root{color-scheme:light dark;--bg:#F2F5FA;--ink:#121C2B;--mu:#56657C;--ac:#0F2B50}@media(prefers-color-scheme:dark){:root{--bg:#0A1220;--ink:#E6EDF7;--mu:#9FB1C9;--ac:#8DB8F2}}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;text-align:center}main{padding:24px;max-width:420px}img{width:96px;height:96px;object-fit:contain}h1{font-size:22px;line-height:1.25;margin:14px 0 6px}p{margin:6px 0;color:var(--mu)}a{color:var(--ac);font-weight:700}';
function pintu(dir, kode) {
  const c = SC.L[kode], url = BASE + dir + '/', masuk = '../?s=' + c.param + '#masuk';
  const gambar = BASE + 'assets/og-' + c.param + '.jpg', logo = '../' + c.file, alt = 'Logo ' + c.nama;
  const ttl = c.nama + ': Portal Pembelajaran dan Praktik', desk = 'Portal pembelajaran dan penilaian praktik ' + c.nama + ', ' + c.kota + '. Lembar kerja digital, ujian, dan rekap nilai untuk warga sekolah.';
  if (ttl.length > 70 || desk.length < 80 || desk.length > 170) throw new Error(dir + ': judul atau deskripsi di luar batas (' + ttl.length + ', ' + desk.length + ')');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'HighSchool', '@id': url + '#sekolah', name: c.nama, url, logo: BASE + c.file, image: gambar, description: desk, address: { '@type': 'PostalAddress', streetAddress: c.a1.replace(/,$/, ''), addressLocality: c.kota, addressCountry: 'ID' }, identifier: { '@type': 'PropertyValue', propertyID: 'NPSN', value: c.npsn } },
    { '@type': 'WebPage', '@id': url + '#halaman', url, name: ttl, description: desk, inLanguage: 'id', dateModified: TGL, about: { '@id': url + '#sekolah' }, primaryImageOfPage: gambar },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: c.nama, item: url }] }] };
  const warna = WARNA[kode], peta = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.nama + ', ' + c.alamat);
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(ttl)}</title>
<meta name="description" content="${e(desk)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="id" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
<meta name="author" content="${e(c.nama)}">
<meta name="theme-color" content="${warna}">
<meta property="og:type" content="website"><meta property="og:title" content="${e(ttl)}"><meta property="og:description" content="${e(desk)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="${e(c.nama)}"><meta property="og:locale" content="id_ID">
<meta property="og:image" content="${gambar}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(ttl)}"><meta name="twitter:description" content="${e(desk)}"><meta name="twitter:image" content="${gambar}"><meta name="twitter:image:alt" content="${e(alt)}">
<link rel="icon" href="${logo}">
<link rel="apple-touch-icon" href="../${c.icon}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${CSS_PINTU.replace('#0F2B50', warna)}main{padding:28px 22px}.b{display:block;margin:18px auto 0;max-width:320px;padding:14px 18px;border-radius:12px;background:${warna};color:#fff;text-decoration:none;font-weight:700}address{font-style:normal}footer{margin-top:26px;font-size:13px;color:var(--mu)}</style>
</head>
<body>
<main>
<img src="${logo}" alt="${e(alt)}" width="96" height="96">
<h1>${e(c.nama)}</h1>
<p>Portal pembelajaran dan penilaian praktik: LKPD, latihan dan ujian, serta rekap nilai untuk warga ${e(c.nama)}.</p>
<a class="b" href="${masuk}">Masuk sebagai warga ${e(c.nama)}</a>
<p><address>${e(c.alamat)}<br>NPSN ${c.npsn}</address></p>
<p><a href="${peta}" rel="noopener">Buka peta</a></p>
<footer>© 2026 ${e(c.nama)} | supported by @pakar1501</footer>
</main>
</body>
</html>
`;
}
for (const [dir, kode] of PINTU) { fs.mkdirSync(path.join(root, dir), { recursive: true }); fs.writeFileSync(path.join(root, dir, 'index.html'), pintu(dir, kode)); }

/* 404.html: GitHub Pages memakainya untuk alamat yang tidak ada. Tautan absolut karena bisa tampil di kedalaman alamat apa pun; noindex agar tidak masuk indeks */
function halaman404() {
  const ttl = 'Halaman tidak ditemukan' + BRAND;
  const meta = `<title>${e(ttl)}</title>\n<meta name="description" content="Halaman yang Anda cari tidak ada. Buka beranda Ruang Vokasi atau pilih salah satu panduan dan alat bantu motor berikut.">\n<meta name="robots" content="noindex,follow">`;
  const ik = `<meta name="theme-color" content="#0F2B50">\n<link rel="icon" href="${BASE}assets/favicon.png">`;
  const lis = PAGES.map((x) => `<li><a href="${BASE}${x[0]}">${e(x[1])}</a></li>`).join('');
  const html = bungkus({ meta, ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Halaman tidak ditemukan', url: BASE }, ikonHtml: ik,
    isiBody: `<main class="w"><h1>Halaman tidak ditemukan</h1><p>Alamat yang Anda buka tidak ada atau sudah dipindah. Mulai dari beranda Ruang Vokasi, atau pilih panduan berikut.</p><ul class="l">${lis}</ul><p><a class="btn" href="${BASE}">Ke beranda</a></p></main>` });
  return html.replace(/href="(\.\/|tentang\.html|tefa\.html|business-center\.html|sitemap\.xml)"/g, (m, h) => `href="${BASE}${h === './' ? '' : h}"`);
}
fs.writeFileSync(path.join(root, '404.html'), halaman404());

/* tefa.html: halaman statis yang bisa diindeks untuk Ruang TeFa (versi interaktifnya di ./#tefa). Isi dari TFU, TFALUR, TFPERAN, TFFAQ di js/publik.js (satu sumber) */
function tefaStatis() {
  const file = 'tefa.html', url = BASE + file, judul = 'Ruang TeFa';
  const ttl = 'Ruang TeFa: Teaching Factory SMK' + BRAND;
  const desk = 'Ruang TeFa (Teaching Factory) di Ruang Vokasi: alur kerja dari order sampai penilaian, peran peserta didik, dan unit usaha sesuai program keahlian SMK.';
  if (ttl.length > 60 || desk.length < 110 || desk.length > 160) throw new Error('tefa.html: judul/deskripsi di luar batas (' + ttl.length + '/' + desk.length + ')');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': url + '#halaman', name: judul, headline: 'Ruang TeFa: Teaching Factory SMK', description: desk, url, inLanguage: 'id', datePublished: TGL2, dateModified: TGL2, image: GAMBAR, isPartOf: { '@type': 'WebSite', '@id': SITUS_ID, name: 'Ruang Vokasi', url: BASE }, author: { '@id': PERSON_ID }, publisher: { '@id': ORG_ID },
      about: { '@type': 'Thing', name: 'Teaching Factory', description: 'Model pembelajaran SMK berbasis produksi barang atau jasa nyata dengan standar dan prosedur kerja industri.' },
      hasPart: [{ '@type': 'CollectionPage', '@id': BASE + 'business-center.html#halaman', name: 'Business Center Otomotif', url: BASE + 'business-center.html' }] },
    crumbs(judul, url),
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: TFFAQ.map((x) => ({ '@type': 'Question', name: x[0], acceptedAnswer: { '@type': 'Answer', text: x[1] } })) },
    PENULIS, ORG] };
  const ids = new Set(), hs = [];
  const tambahId = (html) => html.replace(/<h2>(.*?)<\/h2>/g, (m, t) => { let id = slug(t.replace(/<[^>]+>/g, '')) || 'bagian', n = 2, b = id; while (ids.has(id)) id = b + '-' + n++; ids.add(id); hs.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const badan = tambahId(`<h2>Apa itu Teaching Factory?</h2>
<p>Teaching Factory (TeFa) adalah model pembelajaran SMK berbasis produksi barang atau jasa yang dikerjakan peserta didik dengan standar dan prosedur kerja industri. Berbeda dari PKL yang berlangsung di dunia usaha atau industri, TeFa berjalan di sekolah dengan suasana dan standar kerja yang meniru industri.</p>
<h2>Yang dikelola Ruang TeFa</h2>
<ul class="kt k4">${TFU.map((m) => `<li><b>${e(m[0])}:</b> ${e(m[1])}</li>`).join('')}</ul>
<h2>Alur kerja TeFa</h2>
<ol class="alur">${TFALUR.map((m) => `<li><b>${e(m[0])}.</b> ${e(m[1])}</li>`).join('')}</ol>
<h2>Peran peserta didik</h2>
<p>Contoh pembagian tugas yang dijalankan bergiliran agar semua peserta didik merasakan tiap peran.</p>
<ul class="kt k4">${TFPERAN.map((m) => `<li><b>${e(m[0])}:</b> ${e(m[1])}</li>`).join('')}</ul>
<h2>Unit usaha di dalam Ruang TeFa</h2>
<p>Unit usaha disesuaikan dengan program keahlian sekolah. Contoh di bidang otomotif adalah Business Center Otomotif. Peserta didik belajar lewat pekerjaan nyata, ditambah pustaka alat bantu hitung, ${G.length} panduan gejala, dan ${KM.length} istilah kamus otomotif. Selengkapnya ada di halaman <a href="business-center.html">Business Center Otomotif</a>.</p>`);
  const toc = `<nav class="toc" aria-label="Isi halaman"><b>Isi halaman</b><ul>${hs.map((h) => `<li><a href="#${h[0]}">${h[1]}</a></li>`).join('')}<li><a href="#pertanyaan-umum">Pertanyaan umum</a></li></ul></nav>`;
  const faq = `<h2 id="pertanyaan-umum">Pertanyaan umum</h2><div class="faq">${TFFAQ.map((x) => `<h3>${e(x[0])}</h3><p>${e(x[1])}</p>`).join('')}</div>`;
  return bungkus({ meta: metaSeo({ url, ttl, desk, terbit: TGL2, ubah: TGL2, bagian: 'Ruang TeFa' }), ld, css: CSS_TEFA, kepala: kepalaTefa, kaki: kakiTefa, isiBody: `<main class="tf">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › ${e(judul)}</nav>
<section class="hero"><span class="kk">Teaching Factory</span><h1>${e(judul)}</h1>
<p class="lead">Teaching Factory: peserta didik SMK belajar lewat produk dan jasa nyata, dengan standar dan prosedur kerja industri.</p>
<ul class="pil" aria-label="Ciri Teaching Factory"><li>Pesanan nyata</li><li>Standar industri</li><li>Dinilai kompetensinya</li></ul>
${bylineHtml(TGL2, TGL2_ID)}</section>
${toc}
${badan}
${faq}
<div class="cta"><p><b>Versi interaktifnya berjalan di HP.</b> Bisa dibuka tanpa login.</p><a class="btn" href="./#tefa">Buka Ruang TeFa</a></div>
<h2>Halaman terkait</h2>
<ul class="l"><li><a href="business-center.html">Contoh unit usaha: Business Center Otomotif</a></li><li><a href="tentang.html">Tentang Ruang Vokasi dan aplikasinya</a></li><li><a href="./">Beranda Ruang Vokasi</a></li></ul>
</main>` });
}
fs.writeFileSync(path.join(root, 'public', 'tefa.html'), tefaStatis());

/* business-center.html: halaman statis yang bisa diindeks untuk unit usaha Ruang TeFa (versi interaktifnya di ./#business-center) */
function bcStatis() {
  const file = 'business-center.html', url = BASE + file, judul = 'Business Center Otomotif';
  const ttl = 'Business Center Otomotif: Alat Bantu Motor' + BRAND;
  const desk = 'Business Center Otomotif adalah unit usaha Ruang TeFa di Ruang Vokasi: alat bantu hitung, cek gejala, kamus, dan panduan motor untuk peserta didik SMK.';
  if (ttl.length > 60 || desk.length < 110 || desk.length > 160) throw new Error('business-center.html: judul/deskripsi di luar batas (' + ttl.length + '/' + desk.length + ')');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': url + '#halaman', name: judul, headline: judul, description: desk, url, inLanguage: 'id', dateModified: TGL2, image: GAMBAR, isPartOf: { '@id': BASE + 'tefa.html#halaman' }, author: { '@id': PERSON_ID }, publisher: { '@id': ORG_ID },
      mainEntity: { '@type': 'ItemList', itemListElement: PAGES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[1], url: BASE + x[0] })) } },
    crumbs(judul, url, ['Ruang TeFa', BASE + 'tefa.html']), PENULIS, ORG] };
  const daftar = PAGES.map((x) => `<li><a href="${x[0]}"><b>${e(x[1])}</b><span>${e(x[2] || '')}</span></a></li>`).join('');
  return bungkus({ meta: metaSeo({ url, ttl, desk, terbit: TGL, ubah: TGL2, bagian: 'Ruang TeFa' }), ld, css: CSS_TEFA, kepala: kepalaTefa, kaki: kakiTefa, isiBody: `<main class="tf">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › <a href="tefa.html">Ruang TeFa</a> › ${e(judul)}</nav>
<section class="hero"><span class="kk" aria-hidden="true"></span><h1>${e(judul)}</h1>
<ul class="pil" aria-label="Isi Business Center"><li>${G.length} panduan gejala</li><li>${KM.length} istilah kamus</li><li>Alat bantu hitung</li></ul>
${bylineHtml(TGL2, TGL2_ID)}</section>
<p class="lead">Business Center Otomotif adalah unit usaha otomotif di dalam Ruang TeFa (Teaching Factory) pada Ruang Vokasi. Di sini peserta didik belajar lewat pekerjaan nyata: layanan servis yang tercatat rapi, ditambah pustaka alat bantu, panduan, dan kamus otomotif yang bisa dipakai kapan saja.</p>
<div class="cta"><p><b>Versi interaktifnya berjalan di HP.</b> Pencarian cepat, ${G.length} panduan gejala, dan ${KM.length} istilah kamus.</p><a class="btn" href="./#business-center">Buka Business Center</a></div>
<h2 id="isi">Isi Business Center</h2>
<ul class="kt"><li><b>Alat bantu hitung</b>untuk cc, rasio kompresi, BBM, aki, rasio gir, torsi, dan konversi satuan.</li><li><b>Cek gejala</b>dengan langkah periksa berurutan untuk ${G.length} keluhan motor.</li><li><b>Kamus otomotif</b>berisi ${KM.length} istilah yang dijelaskan singkat.</li><li><b>Teknologi motor</b>terbaru: injeksi, listrik, ABS, dan fitur pintar.</li></ul>
<h2 id="panduan">Panduan lengkap</h2>
<ul class="l">${daftar}</ul>
<h2 id="tefa">Tentang Ruang TeFa</h2>
<p>Teaching Factory adalah model pembelajaran SMK berbasis produksi barang atau jasa yang dikerjakan peserta didik dengan standar dan prosedur kerja industri. Ruang TeFa membantu mencatat, mengelola, dan menilai kegiatan itu dalam satu tempat. <a href="tefa.html">Baca halaman Ruang TeFa</a> atau <a href="./">kembali ke beranda Ruang Vokasi</a>.</p>
</main>` });
}
fs.writeFileSync(path.join(root, 'public', 'business-center.html'), bcStatis());
fs.writeFileSync(path.join(root, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + BASE + 'sitemap.xml\n');

/* sitemap.xml: beranda, tentang, semua panduan (404.html sengaja tidak ada) */
const urls = [BASE + 'tefa.html', BASE + 'business-center.html', BASE + 'tentang.html', ...PAGES.map((p) => BASE + p[0]), ...PINTU.map((p) => BASE + p[0] + '/')];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => ` <url><loc>${u}</loc><lastmod>${[BASE, BASE + 'tefa.html', BASE + 'business-center.html', BASE + 'tentang.html'].includes(u) ? TGL2 : TGL}</lastmod></url>`).join('\n')}\n</urlset>\n`);

/* index.html: kepala SEO, JSON-LD (penulis, FAQ, daftar panduan, halaman) dan isi <noscript> disamakan dengan data di atas. Aman dijalankan berulang */
function patchIndex() {
  const fp = path.join(root, 'index.html');
  let h = fs.readFileSync(fp, 'utf8');
  const ttl = 'Ruang Vokasi SMK: Belajar, Berkarya, Berkompetensi';
  const desk = 'Ekosistem pendidikan vokasi SMK: belajar, berkarya, dan berkompetensi lewat pembelajaran, praktik, Teaching Factory, asesmen, dan portofolio.';
  if (ttl.length > 60 || desk.length > 160) throw new Error('index.html: judul atau deskripsi terlalu panjang');
  if (!/<title>[\s\S]*?(?=<script type="application\/ld\+json">)/.test(h)) throw new Error('index.html: blok judul sampai JSON-LD tidak ditemukan');
  h = h.replace(/<title>[\s\S]*?(?=<script type="application\/ld\+json">)/, metaSeo({ url: BASE, ttl, desk, tipe: 'website' }).replace(/(rel="canonical" href=|hreflang="(?:id|x-default)" href=|og:url" content=)"[^"]*"/g, '$1"https://karyono51.github.io/"') + '\n'); /* aplikasi menunjuk ke halaman depan di akar domain */
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h);
  const j = JSON.parse(m[1]);
  const g = j['@graph'].filter((x) => !['Person', 'Organization', 'FAQPage', 'WebPage', 'HighSchool'].includes(x['@type']));
  const web = g.find((x) => x['@type'] === 'WebSite'); Object.assign(web, { alternateName: ['Ruang Vokasi SMK', 'RuangVokasi', 'karyono51.github.io'], description: desk, publisher: { '@id': ORG_ID }, author: { '@id': PERSON_ID } });
  const app = g.find((x) => x['@type'] === 'WebApplication'); Object.assign(app, { description: desk, image: OG, featureList: MOD.map((x) => x[0].replace(/&amp;/g, '&')), author: { '@id': PERSON_ID }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' } });
  const kol = g.find((x) => x['@type'] === 'CollectionPage'); kol.mainEntity.itemListElement = PAGES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[1], url: BASE + x[0] }));
  g.push({ '@type': 'WebPage', '@id': BASE + '#beranda', url: BASE, name: ttl, description: desk, inLanguage: 'id', isPartOf: { '@id': SITUS_ID }, about: { '@id': PERSON_ID }, primaryImageOfPage: GAMBAR, dateModified: TGL2, author: { '@id': PERSON_ID } },
    { '@type': 'FAQPage', '@id': BASE + '#faq', mainEntity: PFAQ.map((x) => ({ '@type': 'Question', name: x[0], acceptedAnswer: { '@type': 'Answer', text: x[1] } })) },
    PENULIS, ORG);
  /* Ruang Vokasi berdiri sendiri: tidak ada rujukan ke sekolah di data terstruktur beranda */
  { const bersih = JSON.stringify(g).replace(/,?\{\\?"@id\\?":\\?"[^"]*#(df|medina)\\?"\}/g, '').replace(/\s*untuk warga SMKS Darul Fatwa dan SMKS Medina Bandung dengan akun dari sekolah\./g, ' dengan akun dari sekolah masing-masing.');
    g.length = 0; g.push(...JSON.parse(bersih)); }
  j['@graph'] = g;
  h = h.replace(m[0], () => `<script type="application/ld+json">${JSON.stringify(j)}</script>`);
  const ul = '<ul><li><a href="tefa.html">Ruang TeFa: Teaching Factory SMK</a></li><li><a href="business-center.html">Business Center Otomotif: contoh unit usaha TeFa</a></li>' + PAGES.map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('') + '<li><a href="tentang.html">Tentang aplikasi dan sekolah</a></li></ul>';
  if (!/(<noscript><main[^>]*><h1>[^<]*<\/h1><p>[\s\S]*?<\/p>)<ul>[\s\S]*?<\/ul>/.test(h)) throw new Error('index.html: isi noscript tidak ditemukan');
  h = h.replace(/(<noscript><main[^>]*><h1>[^<]*<\/h1><p>[\s\S]*?<\/p>)<ul>[\s\S]*?<\/ul>/, (a, b) => b + ul);
  fs.writeFileSync(fp, h);
}
patchIndex();
console.log('Dibuat: ' + PAGES.map((p) => p[0]).join(', ') + ', tentang.html, 404.html, sitemap.xml, kepala SEO index.html, dan pintu ' + PINTU.map((p) => p[0] + '/').join(', '));
