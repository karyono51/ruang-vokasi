/* publik.js: Beranda publik, tampilan awal SEBELUM login (docs-PUBLIK.md). Login dibuka lewat tombol Masuk (alamat #masuk).
   Isinya alat bantu otomotif yang berguna untuk siapa saja dan berjalan penuh di perangkat (tanpa server, tanpa data pengguna).
   Memakai viewLogin() yang sudah ada sebagai layar masuk; dimuat sebelum rute.js. Lembar alat memakai state {sheet:'pb'} agar tombol back HP menutup lembar (back.js mengabaikannya). */
(function(){
var P={tool:'',tab:'cc',q:'',g:0,kc:0,sf:0,on:{},lg:0,id:''};
var IC={
 kalk:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
 siap:'<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="M9 12l2 2 4-4"/>',
 gejala:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.2-.6-.6-2.2z"/>',
 kamus:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 unduh:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
 bagi:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
 kembali:'<path d="M15 5l-7 7 7 7"/>',
 cek:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 aki:'<rect x="2.5" y="7" width="17" height="11" rx="2"/><path d="M22 11v3M8 10.5v4M6 12.5h4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 daya:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
 konv:'<path d="M7 7h12M15 3l4 4-4 4M17 17H5M9 13l-4 4 4 4"/>',
 cari:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 panah:'<path d="M9 5l7 7-7 7"/>',
 turun:'<path d="M6 9l6 6 6-6"/>',
 salin:'<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
 listrik:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
 mil:'<path d="M4 9h2l1-2h6l1 2h2v6h-2l-1 2H8l-1-2H4z"/><path d="M2 11v2M22 11v2M10 11v2"/>',
 rem:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>',
 panas:'<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>'
};
var TOOLS=[['kalk','Kalkulator mesin','cc, rasio kompresi, BBM, jadwal servis','cc bore stroke kompresi bbm konsumsi servis odometer volume silinder'],['siap','Siap berkendara','Daftar periksa sebelum jalan','periksa ban rem lampu oli berkendara touring'],['gejala','Cek gejala','Urutan periksa kerusakan umum','gejala rusak mogok brebet boros rem asap cvt'],['kamus','Kamus otomotif','Istilah mesin dan kelistrikan','istilah kamus arti busi koil cdi ecu torsi'],['aki','Cek aki dan pengisian','Tegangan aki, kiprok, starter','aki accu baterai tegangan voltase kiprok spul starter multimeter'],['gear','Gir dan kecepatan','Rasio akhir, rpm, ukuran ban','gir gear sprocket rantai rasio kecepatan rpm ban velg'],['daya','Torsi dan tenaga','Nm, rpm ke PS, HP, kW','torsi tenaga daya hp ps kw dyno nm rpm'],['konv','Konversi satuan','Nm, psi, kPa, mm, inci','konversi satuan nm kgf psi kpa bar mm inci liter'],['listrik','Hitung kelistrikan','Hukum Ohm, beban lampu, kemasan baterai','ohm hukum tegangan arus hambatan watt multimeter voltage drop beban lampu pengisian baterai lfp nmc pack seri paralel wh'],['mil','Kode kedip MIL','Arti kode lampu MIL motor Honda injeksi','mil kode kedip lampu injeksi pgm-fi ecu diagnosa cek engine sensor error'],['rem','Jarak pengereman','Jarak reaksi, rem, dan total berhenti','rem pengereman abs jarak berhenti km jam aspal basah kering reaksi'],['panas','Panas pendingin','Panas yang dibuang radiator dalam kW','pendingin radiator coolant overheat panas termostat kipas suhu aliran']];
var TIPS=[['Tekanan ban','Cek tiap minggu. Tekanan kurang membuat boros dan ban cepat aus; angkanya ada di label motor.'],['Oli sesuai jadwal','Oli lama kehilangan daya lumas dan membuat mesin cepat aus.'],['Gas dan rem halus','Tarikan kasar dan rem mendadak memboroskan BBM serta merusak komponen.'],['Panaskan sebentar','Mesin injeksi cukup dipanaskan singkat, lalu jalan pelan sampai suhu normal.'],['Jaga beban','Beban berlebih membuat mesin dan CVT bekerja lebih berat dan boros.'],['Rantai dan CVT','Rantai kering atau V-belt aus menambah beban mesin. Bersihkan dan setel berkala.']];
var SV=[['Oli mesin',3000],['Oli gardan (matic)',8000],['Busi',12000],['Filter udara',12000],['V-belt dan roller CVT',24000],['Minyak rem',20000]];
var SP=['Ban: tekanan cukup, tidak ada benjol, sobek, atau paku.','Rem depan dan belakang: tuas tidak terlalu dalam, tidak berbunyi, tidak seret.','Lampu utama, lampu rem, sein, dan klakson berfungsi.','Oli mesin: level di antara batas bawah dan atas (motor tegak).','BBM cukup untuk perjalanan.','Rantai atau V-belt: tidak kendur, terlumasi, tidak ada suara aneh.','Spion terpasang rapi; gas dan tuas kembali halus.','Starter tegas dan tidak ada kabel terkelupas.','Tidak ada tetesan oli, bensin, atau minyak rem di bawah motor.','Perlengkapan: helm berstandar SNI, jaket, sarung tangan, SIM, dan STNK.'];
var G=[
 ['Mesin sulit hidup',['Pastikan BBM cukup. Pada motor injeksi, dengarkan dengung pompa BBM sekitar 2 detik saat kunci ON.','Cek aki: tegangan sehat sekitar 12,4 sampai 12,8 V. Bersihkan terminal yang kotor atau kendur.','Cek saklar pengunci starter: standar samping, rem, dan posisi netral.','Lepas dan periksa busi: basah, hitam, atau tanpa percikan berarti perlu dibersihkan atau diganti.','Periksa filter udara yang tersumbat, kabel busi, dan koil.','Bila semuanya normal, ukur kompresi silinder dan cek celah klep.']],
 ['Mesin brebet',['Ganti atau bersihkan busi yang aus atau kotor.','Periksa filter udara yang kotor.','Curigai BBM kotor atau bercampur air; kuras tangki dan saringan.','Bersihkan injektor atau karburator (jet dan saluran).','Periksa koil, kabel busi, dan sambungan kelistrikan.','Cek celah klep dan kebocoran udara di saluran masuk.']],
 ['Boros BBM',['Cek tekanan ban sesuai label di motor.','Periksa filter udara dan busi.','Cek CVT: roller dan V-belt aus membuat mesin bekerja lebih berat.','Pastikan oli sesuai takaran dan rem tidak menyeret.','Periksa kebocoran BBM di selang, injektor, atau karburator.','Hitung konsumsi dengan kalkulator BBM sebagai pembanding.']],
 ['Rem kurang pakem',['Cek ketebalan kampas rem; ganti bila sudah mencapai batas.','Periksa level dan kondisi minyak rem. Tuas yang empuk menandakan udara di saluran (perlu bleeding).','Pastikan cakram atau tromol bersih dan tidak berminyak.','Periksa kebocoran di kaliper, selang, atau master rem.','Segera ke bengkel: rem adalah komponen keselamatan.']],
 ['Tarikan berat atau CVT bergetar',['Periksa roller CVT: aus atau peyang membuat tarikan berat.','Periksa V-belt: retak, licin, atau sudah melewati batas lebar.','Cek pegas CVT dan kampas kopling ganda.','Bersihkan rumah CVT dari debu kampas.','Getaran saat mulai berjalan sering berasal dari kampas kopling atau mangkoknya.']],
 ['Aki cepat habis',['Ukur tegangan aki saat mesin hidup di putaran sedang: umumnya sekitar 13,5 sampai 15 V.','Tegangan tidak naik berarti curigai kiprok atau spul pengisian.','Cek terminal aki: kotor, kendur, atau berkarat.','Periksa pemakaian listrik tambahan dan arus bocor saat kunci OFF.','Aki yang sudah lama bisa lemah walau pengisian normal; uji dengan beban.']],
 ['Knalpot berasap',['Asap putih tipis saat mesin dingin biasanya uap air dan normal.','Asap hitam: campuran terlalu kaya. Cek filter udara, injektor, atau karburator.','Asap biru atau putih tebal berbau oli: oli ikut terbakar. Curigai ring piston atau seal klep.','Periksa juga apakah oli mesin berlebihan.']]
];
var KM=[
 ['TMA / TMB','Titik Mati Atas dan Bawah: posisi piston tertinggi dan terendah di silinder.'],
 ['Bore dan stroke','Diameter silinder dan panjang langkah piston; menentukan kapasitas mesin.'],
 ['Rasio kompresi','Perbandingan volume silinder saat piston di TMB dengan saat di TMA.'],
 ['Torsi','Gaya putar mesin (Nm). Tenaga adalah torsi dikalikan putaran mesin.'],
 ['CVT','Transmisi otomatis motor matic: V-belt dan dua puli yang mengubah rasio sendiri.'],
 ['V-belt','Sabuk karet penghubung puli primer dan sekunder pada CVT.'],
 ['Roller CVT','Pemberat berbentuk rol yang terdorong keluar saat putaran naik dan mengubah rasio puli.'],
 ['Kampas kopling ganda','Kopling sentrifugal matic yang menyalurkan tenaga ke gardan saat putaran naik.'],
 ['Gardan','Roda gigi penerus tenaga ke roda belakang pada motor matic; memakai oli sendiri.'],
 ['Busi','Penghasil percikan api untuk membakar campuran bahan bakar dan udara.'],
 ['Koil','Penaik tegangan baterai menjadi tegangan tinggi untuk busi.'],
 ['CDI','Capacitor Discharge Ignition: pengatur waktu pengapian pada sistem lama.'],
 ['ECU','Unit kontrol elektronik yang mengatur injeksi dan pengapian pada motor injeksi.'],
 ['Injektor','Penyemprot bahan bakar yang dikendalikan ECU; pengganti karburator.'],
 ['Karburator','Pencampur udara dan bensin secara mekanik.'],
 ['TPS','Throttle Position Sensor: sensor posisi bukaan gas untuk ECU.'],
 ['Spul / ACG','Pembangkit listrik motor yang diputar mesin untuk mengisi aki.'],
 ['Kiprok','Regulator dan penyearah: mengubah listrik AC dan menjaga tegangan pengisian aki.'],
 ['Celah klep','Jarak antara pelatuk atau noken as dan klep; harus sesuai spesifikasi pabrikan.'],
 ['Noken as','Poros bergerigi pembuka klep (camshaft).'],
 ['Kruk as','Poros engkol yang mengubah gerak naik turun piston menjadi putaran.'],
 ['Ring piston','Cincin penyekat kompresi dan pengatur lapisan oli di dinding silinder.'],
 ['Oktan (RON)','Ukuran ketahanan bahan bakar terhadap ketukan; makin tinggi, makin tahan.'],
 ['JASO MA / MB','Klasifikasi oli motor: MA untuk kopling basah (manual), MB untuk matic.'],
 ['SAE 10W-30','Kekentalan oli: angka depan W untuk kondisi dingin, angka belakang kondisi panas.'],
 ['DOT 3 / DOT 4','Jenis minyak rem berbasis glikol; DOT 4 bertitik didih lebih tinggi. Jangan dicampur dengan DOT 5.'],
 ['Tubeless','Ban tanpa ban dalam; bocor halus lebih lambat kempis.'],
 ['Overheat','Suhu mesin berlebih akibat pendinginan atau pelumasan bermasalah.'],
 ['Idle','Putaran stasioner: mesin hidup tanpa gas.']
];
var PAGES=[['teknologi-motor.html','Teknologi motor terbaru: injeksi, listrik, ABS, fitur pintar','Cara kerja injeksi, motor listrik, ABS, dan fitur pintar, plus catatan buat bengkel.',''],['kalkulator-motor.html','Kalkulator mesin motor: cc, rasio kompresi, BBM, servis','Hitung kapasitas mesin, rasio kompresi, konsumsi BBM, dan jadwal servis motor.','kalk'],['cek-gejala-motor.html','Cek gejala kerusakan motor','Langkah periksa berurutan untuk motor sulit hidup, brebet, boros, rem kurang pakem, dan lainnya.','gejala'],['siap-berkendara.html','Daftar periksa sebelum berkendara','Sepuluh butir pemeriksaan singkat agar motor siap dan aman dipakai.','siap'],['kamus-otomotif.html','Kamus istilah otomotif sepeda motor','Istilah mesin, CVT, kelistrikan, dan oli dijelaskan singkat.','kamus'],['cek-aki-motor.html','Cek aki dan pengisian motor: batas tegangan normal','Cara mengukur tegangan aki motor dengan multimeter saat mesin mati, hidup, dan starter, beserta arti angkanya.','aki'],['rasio-gir-motor.html','Rasio gir motor dan kecepatan: cara menghitung','Hitung rasio akhir gir depan dan belakang, keliling ban, serta kecepatan pada rpm tertentu untuk motor berantai.','gear'],['torsi-tenaga-motor.html','Torsi dan tenaga motor: rumus Nm ke PS, HP, kW','Rumus mengubah torsi (Nm) dan rpm menjadi tenaga PS, HP, dan kW, lengkap dengan contoh hitung dan sebaliknya.','daya'],['konversi-satuan-motor.html','Konversi satuan motor: Nm, kgf·m, psi, kPa, inci','Tabel konversi torsi, tekanan ban, panjang, dan volume yang sering dipakai di bengkel sepeda motor.','konv'],['tips-rawat-motor.html','Tips rawat dan hemat BBM motor','Enam kebiasaan sederhana agar motor awet dan irit.',''],['motor-listrik-baterai.html','Motor listrik dan baterai: komponen, LFP vs NMC, hitung pack','Komponen motor listrik, beda baterai LFP dan NMC, dan cara menghitung kemasan baterai.','listrik'],['diagnosis-injeksi-ecu.html','Diagnosis injeksi dan ECU: membaca kode kedip MIL Honda','Cara membaca kedipan lampu MIL motor Honda PGM-FI dan urutan diagnosis sistem injeksi.','mil'],['cvt-motor-matik.html','CVT motor matik: cara kerja, komponen, gejala rusak','Cara kerja CVT, tanda aus roller, sabuk, dan kampas kopling, serta gejala umum.',''],['sistem-abs-motor.html','Sistem ABS motor: cara kerja, gejala, jarak pengereman','Komponen ABS, gejala lampu ABS menyala, dan hitungan jarak pengereman.','rem'],['diagnosis-multimeter-motor.html','Diagnosis kelistrikan motor dengan multimeter dan hukum Ohm','Pengukuran tegangan, hambatan, voltage drop, dan hukum Ohm untuk menelusuri kerusakan.','listrik'],['sistem-pengisian-pengapian-motor.html','Sistem pengisian dan pengapian motor: spul, kiprok, CDI, busi','Cara kerja spul, kiprok, aki, koil, dan busi, hitungan beban listrik, serta gejala dan urutan pemeriksaan.','listrik'],['sistem-pendingin-motor.html','Sistem pendingin motor: radiator, termostat, overheat','Cara kerja pendingin cairan, gejala overheat, perawatan cairan pendingin, dan contoh hitung panas.','panas']];
var FAQ=[['Bagaimana cara menghitung rasio kompresi motor?','Rasio kompresi dihitung dengan rumus (Vs + Vc) / Vc, dengan Vs volume langkah silinder dan Vc volume ruang bakar. Misalnya Vs 124,8 cc dan Vc 13,3 cc menghasilkan sekitar 10,4 : 1.'],['Bagaimana menghitung kapasitas mesin (cc)?','Kalikan luas lingkaran silinder dengan langkah piston dan jumlah silinder: π/4 × bore² × stroke × jumlah silinder. Bore 52,4 mm dan stroke 57,9 mm memberi sekitar 124,9 cc.'],['Motor sulit hidup, apa yang diperiksa lebih dulu?','Mulai dari yang paling mudah: BBM, tegangan aki, saklar pengaman (standar samping, rem, netral), lalu busi dan filter udara. Urutan lengkapnya ada di panduan cek gejala.'],['Apa beda oli JASO MA dan MB?','MA untuk motor berkopling basah (umumnya motor manual), MB untuk motor matic. Pilih sesuai buku manual motor Anda.'],['Berapa tegangan aki motor yang normal?','Aki 12 V yang sehat menunjukkan sekitar 12,6 V atau lebih saat mesin mati. Saat mesin hidup di putaran sedang, pengisian normal sekitar 13,5 sampai 15 V. Ukur dengan multimeter DC dan bandingkan dengan buku manual motor Anda.'],['Bagaimana menghitung rasio gir motor?','Rasio akhir adalah jumlah gigi gir belakang dibagi gir depan. Gir depan 14 dan belakang 42 memberi 3 : 1. Rasio lebih besar menambah tarikan tetapi menurunkan kecepatan puncak, rasio lebih kecil sebaliknya.'],['Bagaimana mengubah torsi dan rpm menjadi tenaga?','Tenaga (kW) = torsi (Nm) × rpm / 9.549. Kalikan kW dengan 1,36 untuk PS atau 1,34 untuk HP. Torsi 10 Nm pada 6.000 rpm menghasilkan sekitar 6,3 kW atau 8,5 PS.'],['Siapa yang boleh memakai aplikasi ini?','Alat bantu otomotif terbuka untuk umum tanpa login. Aplikasi praktik (LKPD, UKK, CBT, PKL) untuk warga SMKS Darul Fatwa dan SMKS Medina Bandung dengan akun dari sekolah.']];
var PFAQ=[['Apa itu Ruang Vokasi?','Ruang Vokasi adalah platform digital pembelajaran, praktik, asesmen, dan pengembangan kompetensi peserta didik SMK. Materi, lembar kerja, ujian, nilai, dan portofolio ada dalam satu tempat.'],['Siapa yang bisa memakai Ruang Vokasi?','Peserta didik, guru, dan pengelola sekolah. Setiap sekolah memiliki portal dan akun sendiri, sehingga data tiap sekolah terpisah.'],['Bagaimana cara mendapatkan akun?','Akun dibuat dan dibagikan oleh sekolah. Buka portal sekolah Anda, lalu masuk dengan akun tersebut.'],['Apa maksud Belajar, Berkarya, Berkompetensi?','Tiga tahap belajar vokasi. Belajar: memahami konsep lewat materi dan LKPD digital. Berkarya: mengerjakan praktik kejuruan, TeFa, dan PKL dengan bukti kerja berfoto. Berkompetensi: membuktikan kemampuan lewat asesmen, observasi, dan UKK yang mengacu SKKNI.'],['Apa itu Ruang TeFa?','Ruang TeFa adalah ruang untuk kegiatan Teaching Factory, yaitu pembelajaran berbasis produk atau jasa nyata yang dikerjakan peserta didik dengan standar dan prosedur industri.'],['Apakah bisa dipakai saat sinyal lemah?','Bisa. Ruang Vokasi dapat dipasang di HP seperti aplikasi. Data tersimpan di perangkat, lalu tersinkron otomatis saat koneksi kembali.']];
var MOD=[['Dashboard','Ringkasan aktivitas dan capaian belajar dalam satu layar.','dash'],['Pembelajaran','Materi, tujuan pembelajaran, dan alur belajar yang terstruktur.','buku'],['LKPD Digital','Lembar kerja peserta didik yang dikerjakan dan dinilai di layar.','lkpd'],['Praktik &amp; TeFa','Penilaian praktik kejuruan dan kegiatan Teaching Factory.','kunci'],['Asesmen &amp; Ujian','Asesmen formatif sampai ujian berbasis komputer.','ujian'],['Rekap Nilai','Nilai terkumpul otomatis, siap dicetak atau diekspor.','nilai'],['Portofolio','Bukti karya dan kompetensi peserta didik terkumpul rapi.','map'],['Manajemen Pengguna','Akun guru dan peserta didik beserta peran aksesnya.','user'],['Manajemen Sekolah','Data sekolah, kelas, dan program keahlian.','gdg'],['Pengaturan Sistem','Konfigurasi platform, sinkronisasi, dan keamanan.','atur']];
var TFU=[['Produk dan jasa','Daftar layanan atau produk yang dikerjakan peserta didik.','kunci'],['Alur kerja','Dari penerimaan order sampai penyerahan hasil, sesuai prosedur industri.','lkpd'],['Peran dan rotasi','Pembagian tugas peserta didik dan pembimbing.','user'],['Penilaian kompetensi','Hasil kerja nyata dinilai, lalu masuk rekap dan portofolio.','nilai']];
var TFALUR=[['Terima order','Pemesan menyampaikan kebutuhan. Order dicatat lengkap supaya mudah ditelusuri.'],['Rencanakan pekerjaan','Peserta didik menentukan langkah, alat, bahan, dan perkiraan waktu bersama pembimbing.'],['Kerjakan sesuai prosedur','Pekerjaan mengikuti SOP dan keselamatan kerja (K3) seperti di industri.'],['Periksa mutu','Hasil dicek terhadap standar sebelum diserahkan. Bila belum sesuai, diperbaiki.'],['Serahkan dan catat','Hasil diserahkan ke pemesan, lalu pekerjaan dicatat sebagai bukti kerja.'],['Nilai kompetensi','Pembimbing menilai kinerja dan hasil kerja, lalu masuk rekap nilai dan portofolio.']];
var TFPERAN=[['Penerima order','Menyambut pelanggan, mencatat keluhan atau pesanan, dan menjelaskan estimasi.'],['Pelaksana pekerjaan','Mengerjakan servis atau produksi sesuai prosedur dan keselamatan kerja.'],['Pemeriksa mutu','Memastikan hasil memenuhi standar sebelum diserahkan.'],['Administrasi','Mencatat order, bahan, dan biaya, lalu menyiapkan bukti penyerahan.']];
var TFFAQ=[['Apa itu Teaching Factory (TeFa)?','TeFa adalah model pembelajaran SMK yang memakai produksi barang atau jasa nyata, dengan standar dan prosedur industri, sebagai sarana belajar. Peserta didik mengerjakan pesanan sungguhan, bukan hanya latihan.'],['Apa bedanya TeFa dengan PKL?','PKL dilaksanakan di dunia usaha atau dunia industri. TeFa dilaksanakan di sekolah, dengan suasana dan standar kerja yang meniru industri.'],['Apa isi Ruang TeFa di Ruang Vokasi?','Ruang TeFa membantu mencatat, mengelola, dan menilai kegiatan TeFa. Unit usahanya disesuaikan dengan program keahlian sekolah. Contohnya Business Center Otomotif di bidang otomotif.'],['Apakah perlu login untuk membukanya?','Halaman Ruang TeFa bisa dibuka tanpa login. Login diperlukan untuk fitur pembelajaran dan penilaian di sekolah.']];
var MIL=[[1,'Sensor MAP','Kevakuman intake tidak stabil; akselerasi kurang, tenaga putaran atas berkurang'],[7,'Sensor ECT atau EOT','Sulit hidup saat dingin, mesin cepat panas'],[8,'Sensor TP','Akselerasi kurang, boros, mesin bisa mati mendadak'],[9,'Sensor IAT','Suhu udara masuk tidak terbaca benar'],[11,'Sensor kecepatan (VS)','Sinyal kecepatan kendaraan bermasalah'],[12,'Sirkuit injektor','Periksa konektor dan kabel dulu'],[21,'Sensor oksigen (O2)','Mesin sering mati, stasioner kasar, akselerasi kurang'],[29,'Sirkuit IACV','Pengatur udara stasioner bermasalah'],[33,'ECM','Mesin bisa tidak hidup; pastikan kabel dan ground baik dulu'],[52,'Sensor CKP','Posisi poros engkol tidak terbaca; mesin bisa mati atau tidak hidup'],[54,'Sensor sudut kemiringan (BAS)','Soket longgar setelah motor jatuh; mesin bisa mati']];
var SF=[['0','Aspal kering',.75],['1','Aspal basah',.45],['2','Licin (pasir, minyak)',.25]];
function f(x,d){return x.toLocaleString('id-ID',{maximumFractionDigits:d==null?2:d})}
function nm(s){var v=parseFloat(String(s).replace(',','.'));return isFinite(v)?v:NaN}
function inp(k,l,ph){return '<label class="f">'+l+'<input inputmode="decimal" data-k="'+k+'" placeholder="'+ph+'" autocomplete="off"></label>'}
function chips(arr,cur,a){return '<div class="chips pb-chips" role="group">'+arr.map(function(x){return '<button type="button" data-pb="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}

var KV=[['Torsi',[['Nm',1],['kgf·m',9.80665],['kgf·cm',.0980665],['lb·ft',1.3558179]],'Torsi baut dan mesin sering diberi dalam Nm atau kgf·m; pastikan satuan sebelum mengencangkan.'],['Tekanan',[['kPa',1],['psi',6.894757],['bar',100],['kgf/cm²',98.0665]],'Tekanan ban yang benar tertera di label motor; ukur saat ban dingin.'],['Panjang',[['mm',1],['cm',10],['inci',25.4]],'Ukuran velg dan ban umumnya dalam inci, bore dan stroke dalam mm.'],['Volume',[['cc atau ml',1],['liter',1000]],'1 cc sama dengan 1 ml.']];
function angka(x){return x.toLocaleString('id-ID',{maximumFractionDigits:4,useGrouping:false})}
function konvAll(c,i,txt){var u=KV[c][1],v=nm(txt);if(!isFinite(v))return u.map(function(){return ''});var base=v*u[i][1];return u.map(function(x,j){return j===i?String(txt):angka(base/x[1])})}
function salinBtn(){return '<button type="button" class="btn small pb-salin" data-pb="salin">'+svg(IC.salin,16)+'Salin hasil</button>'}
function tabAwal(t){return t==='kalk'?'cc':t==='daya'?'tq':t==='listrik'?'ohm':t==='aki'||t==='gear'||t==='mil'||t==='rem'||t==='panas'?t:P.tab}
/* ---------- isi lembar ---------- */
function bodyKalk(){
 var T=[['cc','Volume cc'],['kr','Kompresi'],['bbm','BBM'],['sv','Servis']],h=chips(T,P.tab,'tab'),b='';
 if(P.tab==='cc')b=inp('b','Diameter silinder / bore (mm)','mis. 52,4')+inp('s','Langkah piston / stroke (mm)','mis. 57,9')+inp('n','Jumlah silinder','1');
 else if(P.tab==='kr')b=inp('vs','Volume langkah Vs (cc)','mis. 124,8')+inp('vc','Volume ruang bakar Vc (cc)','mis. 12,5');
 else if(P.tab==='bbm')b=inp('km','Jarak tempuh (km)','mis. 180')+inp('l','BBM terpakai, isi penuh ke penuh (liter)','mis. 3,2')+inp('hg','Harga per liter, opsional (Rp)','mis. 13000');
 else b=inp('now','Odometer sekarang (km)','mis. 15200')+inp('last','Odometer saat servis terakhir (km)','mis. 12000');
 return h+'<div class="pb-form">'+b+'</div><div class="pb-out" id="pb-out" aria-live="polite">Isi data di atas untuk melihat hasil.</div>'+salinBtn()+
  (P.tab==='sv'?'<p class="note">Interval hanya acuan umum, bukan angka pabrikan. Ikuti buku manual motor Anda.</p>':'')
}
function hitung(){
 var o=document.getElementById('pb-out');if(!o)return;
 var v=function(k){var e=document.querySelector('[data-k="'+k+'"]');return e?nm(e.value):NaN},h='';
 if(P.tab==='cc'){var b=v('b'),s=v('s'),n=isFinite(v('n'))&&v('n')>0?v('n'):1;
  if(b>0&&s>0)h='<div class="pb-big">'+f(Math.PI/4*b*b*s*n/1000,1)+' cc</div><div>Bore dibanding stroke: '+f(b/s)+(b>s*1.02?' (oversquare, karakter putaran tinggi)':b<s*.98?' (undersquare, karakter torsi bawah)':' (square)')+'</div>'}
 else if(P.tab==='kr'){var vs=v('vs'),vc=v('vc');
  if(vs>0&&vc>0)h='<div class="pb-big">'+f((vs+vc)/vc)+' : 1</div><div>Rumus (Vs + Vc) / Vc. Makin tinggi rasio, makin besar tenaga, tetapi bahan bakar harus beroktan sesuai.</div>'}
 else if(P.tab==='bbm'){var km=v('km'),l=v('l'),hg=v('hg');
  if(km>0&&l>0)h='<div class="pb-big">'+f(km/l)+' km/liter</div><div>'+f(l/km*100)+' liter per 100 km'+(hg>0?'<br>Biaya sekitar Rp '+f(hg*l/km,0)+' per km, Rp '+f(hg*l/km*100,0)+' per 100 km':'')+'</div>'}
 else if(P.tab==='aki'){var vo=v('vo'),vn=v('vn'),vs=v('vst'),r=[];
  if(vo>0)r.push(['Aki mesin mati',f(vo,2)+' V',vo>=12.6?'ok':vo>=12.4?'ok':vo>=12?'warn':'bad',vo>=12.6?'Penuh':vo>=12.4?'Cukup':vo>=12?'Lemah, isi ulang':'Kosong atau rusak']);
  if(vn>0)r.push(['Mesin hidup (putaran sedang)',f(vn,2)+' V',vn>15?'bad':vn>=13.5?'ok':vn>=12.8?'warn':'bad',vn>15?'Terlalu tinggi, curigai kiprok':vn>=13.5?'Pengisian normal':vn>=12.8?'Pengisian kurang':'Tidak mengisi']);
  if(vs>0)r.push(['Saat starter ditekan',f(vs,2)+' V',vs>=9.6?'ok':vs>=9?'warn':'bad',vs>=9.6?'Kuat':vs>=9?'Mulai lemah':'Jatuh, aki lemah']);
  h=r.map(function(x){return '<div class="pb-row"><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span><span class="pill '+x[2]+'">'+x[3]+'</span></div>'}).join('');
  if(r.some(function(x){return x[2]==='bad'}))h+='<p class="note">Ada nilai di luar batas. Bersihkan terminal, uji ulang, lalu cek aki, kiprok, dan spul sesuai panduan Aki cepat habis.</p>'}
 else if(P.tab==='gear'){var gd=v('gd'),gb=v('gb'),rt=isFinite(v('rt'))&&v('rt')>0?v('rt'):1,lb=v('lb'),pr=v('pr'),vg=v('vg'),rp=v('rpm');
  if(gd>0&&gb>0){var ra=gb/gd;h='<div class="pb-big">'+f(ra,3)+' : 1</div><div>Rasio akhir (gir belakang / gir depan). Makin besar, tarikan makin ringan tetapi kecepatan puncak turun.</div>';
   if(lb>0&&pr>0&&vg>0){var kl=Math.PI*(vg*25.4+2*lb*pr/100)/1000,rw=rt*ra;h+='<div class="pb-row"><span><b>Keliling ban</b></span><span>'+f(kl,3)+' m</span></div><div class="pb-row"><span><b>Putaran mesin pada 60 km/jam</b></span><span>'+f(60000/60/kl*rw,0)+' rpm</span></div>';
    if(rp>0)h+='<div class="pb-row"><span><b>Kecepatan pada '+f(rp,0)+' rpm</b></span><span>'+f(rp/rw*kl*60/1000,1)+' km/jam</span></div>'}}}
 else if(P.tab==='tq'){var tq=v('tq'),rr=v('rpm');
  if(tq>0&&rr>0){var kw=tq*rr/9549.3;h='<div class="pb-big">'+f(kw*1.35962,1)+' PS</div><div>'+f(kw,2)+' kW · '+f(kw*1.34102,1)+' HP<br>Rumus: tenaga (kW) = torsi (Nm) × rpm / 9.549</div>'}}
 else if(P.tab==='pw'){var ps=v('ps'),rq=v('rpm');
  if(ps>0&&rq>0){var kw2=ps/1.35962;h='<div class="pb-big">'+f(kw2*9549.3/rq,1)+' Nm</div><div>'+f(kw2,2)+' kW · '+f(kw2*1.34102,1)+' HP pada '+f(rq,0)+' rpm</div>'}}
 else if(P.tab==='ohm'){var ov=v('ov'),oi=v('oi'),or=v('or'),kd='';
  if(ov>0&&oi>0){or=ov/oi;kd='R'}else if(ov>0&&or>0){oi=ov/or;kd='I'}else if(oi>0&&or>0){ov=oi*or;kd='V'}
  if(kd){h='<div class="pb-big">'+(kd==='R'?f(or,3)+' ohm':kd==='I'?f(oi,3)+' A':f(ov,3)+' V')+'</div>'+[['Tegangan',f(ov,3)+' V'],['Arus',f(oi,3)+' A'],['Hambatan',f(or,3)+' ohm'],['Daya',f(ov*oi,2)+' W']].map(function(x){return '<div class="pb-row"><span><b>'+x[0]+'</b></span><span>'+x[1]+'</span></div>'}).join('')+'<p class="note">Rumus: I = V / R dan P = V × I.</p>'}}
 else if(P.tab==='beban'){var tw=0;['w1','w2','w3'].forEach(function(k){if(v(k)>0)tw+=v(k)});var vb=v('vb')>0?v('vb'):14,ak=v('ak');
  if(tw>0){var ia=tw/vb;h='<div class="pb-big">'+f(ia,1)+' A</div><div class="pb-row"><span><b>Total beban</b></span><span>'+f(tw,0)+' W pada '+f(vb,1)+' V</span></div>';
   if(ak>0)h+='<div class="pb-row"><span><b>Kemampuan pengisian</b><small>'+f(ak,1)+' A</small></span><span class="pill '+(ak>=ia?'ok':'bad')+'">'+(ak>=ia?'Cukup, sisa '+f(ak-ia,1)+' A':'Kurang '+f(ia-ak,1)+' A, aki terkuras')+'</span></div>';
   h+='<p class="note">Arus = daya / tegangan. Kemampuan pengisian spul dan kiprok ada di buku servis.</p>'}}
 else if(P.tab==='pack'){var ps2=v('sk'),pl=v('pl'),vc=v('vc'),ac=v('ac'),pw2=v('pw');
  if(ps2>0&&pl>0&&vc>0&&ac>0){var vp=ps2*vc,ap=pl*ac,wh=vp*ap;h='<div class="pb-big">'+f(wh,0)+' Wh</div>'+[['Jumlah sel',f(ps2*pl,0)+' sel'],['Tegangan pack',f(vp,1)+' V'],['Kapasitas pack',f(ap,1)+' Ah']].map(function(x){return '<div class="pb-row"><span><b>'+x[0]+'</b></span><span>'+x[1]+'</span></div>'}).join('');
   if(pw2>0)h+='<div class="pb-row"><span><b>Arus pada '+f(pw2,0)+' W</b></span><span>'+f(pw2/vp,1)+' A</span></div><div class="pb-row"><span><b>Waktu pakai</b><small>80% kapasitas terpakai</small></span><span>'+f(wh*.8/pw2*60,0)+' menit</span></div>';
   h+='<p class="note">Tegangan = S × V sel, kapasitas = P × Ah sel, energi = V × Ah. Angka sel ada di lembar data sel.</p>'}}
 else if(P.tab==='mil'){var pj=v('pj'),pd=v('pd');
  if(isFinite(pj)||isFinite(pd)){pj=isFinite(pj)?Math.floor(pj):0;pd=isFinite(pd)?Math.floor(pd):0;var kode=pj*10+pd,m=MIL.filter(function(x){return x[0]===kode})[0];
   if(pj<0||pd<0||pj>9||pd>9||kode<1)h='<div>Isi kedipan panjang 0 sampai 9 dan kedipan pendek 0 sampai 9.</div>';
   else h='<div class="pb-big">Kode '+kode+'</div>'+(m?'<div class="pb-row"><span><b>'+m[1]+'</b><small>'+m[2]+'</small></span></div>':'<div>Kode '+kode+' tidak ada di daftar umum ini. Cocokkan dengan buku servis model motornya.</div>')+'<p class="note">Kedipan panjang bernilai 10 dan kedipan pendek bernilai 1. Daftar kode tiap model bisa berbeda; cocokkan dengan buku servis.</p>'}}
 else if(P.tab==='rem'){var sp=v('sp'),tr=v('tr')>0?v('tr'):1.2;
  if(sp>0){var mu=SF[P.sf][2],vm=sp/3.6,jr=vm*tr,jb=vm*vm/(2*mu*9.81);h='<div class="pb-big">'+f(jr+jb,0)+' m</div>'+[['Jarak reaksi',f(jr,1)+' m'],['Jarak rem',f(jb,1)+' m'],['Permukaan',SF[P.sf][1]+' (μ '+f(mu,2)+')']].map(function(x){return '<div class="pb-row"><span><b>'+x[0]+'</b></span><span>'+x[1]+'</span></div>'}).join('')+'<p class="note">Perkiraan ideal tanpa kemiringan jalan. ABS menjaga roda tidak terkunci, tetapi jarak tetap ditentukan kecepatan dan cengkeraman ban.</p>'}}
 else if(P.tab==='panas'){var fl=v('fl'),dt=v('dt'),kj=v('kj')>0?v('kj'):3.5,rj=v('rj')>0?v('rj'):1.05;
  if(fl>0&&dt>0){var ma=fl*rj/60;h='<div class="pb-big">'+f(ma*kj*dt,1)+' kW</div><div class="pb-row"><span><b>Massa alir</b></span><span>'+f(ma,2)+' kg/detik</span></div><p class="note">Panas = massa alir × kalor jenis × kenaikan suhu. Bawaan: kalor jenis 3,5 kJ/kg·K dan massa jenis 1,05 kg/liter (campuran air dan antibeku). Ini ilustrasi, bukan data model tertentu.</p>'}}
 else{var now=v('now'),ls=v('last');
  if(now>=0&&ls>=0&&now>=ls)h=SV.map(function(x){var due=ls+x[1],sisa=due-now,c=sisa<0?'bad':sisa<=500?'warn':'ok',t=sisa<0?'Lewat '+f(-sisa,0)+' km':sisa<=500?'Segera, '+f(sisa,0)+' km':'Sisa '+f(sisa,0)+' km';
   return '<div class="pb-row"><span><b>'+x[0]+'</b><small>ganti di '+f(due,0)+' km</small></span><span class="pill '+c+'">'+t+'</span></div>'}).join('')}
 o.innerHTML=h||'Isi data di atas untuk melihat hasil.';
}
function nSiap(){var k=0;SP.forEach(function(_,i){if(P.on['s'+i])k++});return k}
function ketSiap(){var k=nSiap();return k===SP.length?'Siap berkendara. Selamat jalan dan hati-hati!':k+' dari '+SP.length+' butir diperiksa'}
function bodySiap(){
 var k=nSiap();
 return '<div><p class="note" id="pb-gp">'+ketSiap()+'</p><div class="meter" aria-hidden="true"><i id="pb-bar" style="width:'+Math.round(k/SP.length*100)+'%"></i></div></div><div class="pb-list">'+SP.map(function(x,i){var id='s'+i;
  return '<label class="pb-step"><input type="checkbox" data-st="'+id+'"'+(P.on[id]?' checked':'')+'><span><em>'+(i+1)+'</em>'+x+'</span></label>'}).join('')+'</div><button type="button" class="btn small" data-pb="ulang">Mulai ulang daftar</button><p class="note">Lakukan sebelum berangkat, terutama untuk perjalanan jauh. Bila ada butir yang meragukan, periksakan ke bengkel dulu.</p>'
}
function bodyGejala(){
 var g=G[P.g],T=G.map(function(x,i){return [String(i),x[0]]}),k=0;
 g[1].forEach(function(_,i){if(P.on['g'+P.g+'-'+i])k++});
 return chips(T,String(P.g),'gej')+'<p class="note" id="pb-gp">'+k+' dari '+g[1].length+' langkah diperiksa</p><div class="pb-list">'+g[1].map(function(s,i){
  var id='g'+P.g+'-'+i;return '<label class="pb-step"><input type="checkbox" data-st="'+id+'"'+(P.on[id]?' checked':'')+'><span><em>'+(i+1)+'</em>'+s+'</span></label>'}).join('')+'</div><p class="note">Urutan dari penyebab yang paling sering dan paling mudah dicek. Untuk bagian yang berisiko, percayakan pada mekanik.</p>'
}
function listKamus(q){
 q=String(q||'').toLowerCase().trim();
 var r=KM.filter(function(x){return !q||(x[0]+' '+x[1]).toLowerCase().indexOf(q)>-1});
 return r.length?r.map(function(x){return '<div class="pb-li"><div><b>'+x[0]+'</b><p>'+x[1]+'</p></div></div>'}).join(''):'<p class="muted">Istilah tidak ditemukan.</p>'
}
function bodyKamus(){return '<label class="f">Cari istilah<input id="pb-q" type="search" placeholder="mis. CVT, busi, torsi" autocomplete="off" value="'+esc(P.q)+'"></label><div class="pb-list" id="pb-kl">'+listKamus(P.q)+'</div>'}
function outBox(){return '<div class="pb-out" id="pb-out" aria-live="polite">Isi data di atas untuk melihat hasil.</div>'+salinBtn()}
function bodyAki(){return '<p class="note">Ukur dengan multimeter DC. Aki diistirahatkan minimal satu jam sebelum mengukur tegangan mesin mati. Isi yang Anda punya saja.</p><div class="pb-form">'+inp('vo','Tegangan aki, mesin mati (V)','mis. 12,6')+inp('vn','Tegangan aki, mesin hidup di putaran sedang (V)','mis. 14,2')+inp('vst','Tegangan terendah saat starter ditekan (V)','mis. 10,1')+'</div>'+outBox()+'<p class="note">Batas ini acuan umum aki motor 12 V, bukan angka pabrikan.</p>'}
function bodyGear(){return '<p class="note">Untuk motor berantai atau bergir. Rasio transmisi total (primer dikali gigi) opsional; kosongkan bila tidak tahu.</p><div class="pb-form">'+inp('gd','Jumlah gigi depan (gir sproket)','mis. 14')+inp('gb','Jumlah gigi belakang (gir roda)','mis. 42')+inp('lb','Lebar ban (mm)','mis. 80')+inp('pr','Profil ban (%)','mis. 90')+inp('vg','Diameter velg (inci)','mis. 17')+inp('rt','Rasio transmisi total, opsional','mis. 1')+inp('rpm','Putaran mesin, opsional (rpm)','mis. 8000')+'</div>'+outBox()+'<p class="note">Hasil teoretis, tanpa selip dan tanpa perubahan diameter ban saat melaju.</p>'}
function bodyDaya(){var T=[['tq','Torsi ke tenaga'],['pw','Tenaga ke torsi']];return chips(T,P.tab,'tab')+'<div class="pb-form">'+(P.tab==='tq'?inp('tq','Torsi (Nm)','mis. 10,4'):inp('ps','Tenaga (PS)','mis. 9,5'))+inp('rpm','Putaran mesin (rpm)','mis. 6500')+'</div>'+outBox()+'<p class="note">1 PS = 0,7355 kW. 1 HP = 0,7457 kW.</p>'}
function bodyKonv(){var k=KV[P.kc],T=KV.map(function(x,i){return [String(i),x[0]]});return chips(T,String(P.kc),'kat')+'<div class="pb-form">'+k[1].map(function(u,i){return '<label class="f">'+u[0]+'<input inputmode="decimal" data-kc="'+i+'" placeholder="0" autocomplete="off"></label>'}).join('')+'</div><p class="note">Ketik di kolom mana pun, kolom lain mengikuti. '+k[2]+'</p>'}
function bodyListrik(){var T=[['ohm','Hukum Ohm'],['beban','Beban lampu'],['pack','Baterai']],b='';
 if(P.tab==='ohm')b='<p class="note">Isi dua kolom, kolom ketiga dihitung.</p>'+inp('ov','Tegangan (V)','mis. 12')+inp('oi','Arus (A)','mis. 5')+inp('or','Hambatan (ohm)','mis. 2,4');
 else if(P.tab==='beban')b=inp('w1','Lampu depan (W)','mis. 35')+inp('w2','Lampu rem dan belakang (W)','mis. 21')+inp('w3','Beban lain, panel dan klakson (W)','mis. 5')+inp('vb','Tegangan pengisian (V), kosong = 14','mis. 14')+inp('ak','Kemampuan pengisian dari buku servis (A), opsional','mis. 8');
 else b=inp('sk','Jumlah sel seri (S)','mis. 13')+inp('pl','Jumlah sel paralel (P)','mis. 8')+inp('vc','Tegangan nominal sel (V)','mis. 3,6')+inp('ac','Kapasitas sel (Ah)','mis. 2,6')+inp('pw','Daya motor, opsional (W)','mis. 2000');
 return chips(T,P.tab,'tab')+'<div class="pb-form">'+b+'</div>'+outBox()}
function bodyMil(){return '<p class="note">Hitung kedipan lampu MIL motor Honda injeksi (PGM-FI). Cara menampilkan kode berbeda per model, ikuti buku servis.</p><div class="pb-form">'+inp('pj','Kedipan panjang (bernilai 10)','mis. 2')+inp('pd','Kedipan pendek (bernilai 1)','mis. 1')+'</div>'+outBox()}
function bodyRem(){return '<p class="note">Pilih permukaan jalan, lalu isi kecepatan.</p>'+chips(SF,String(P.sf),'sf')+'<div class="pb-form">'+inp('sp','Kecepatan (km/jam)','mis. 60')+inp('tr','Waktu reaksi (detik), kosong = 1,2','mis. 1,2')+'</div>'+outBox()}
function bodyPanas(){return '<p class="note">Untuk mesin berpendingin cairan. Kalor jenis dan massa jenis boleh dikosongkan.</p><div class="pb-form">'+inp('fl','Aliran cairan (liter/menit)','mis. 8')+inp('dt','Kenaikan suhu di mesin (°C)','mis. 8')+inp('kj','Kalor jenis (kJ/kg·K), kosong = 3,5','mis. 3,5')+inp('rj','Massa jenis (kg/liter), kosong = 1,05','mis. 1,05')+'</div>'+outBox()}
function isi(){var t=P.tool;return t==='kalk'?bodyKalk():t==='siap'?bodySiap():t==='gejala'?bodyGejala():t==='aki'?bodyAki():t==='gear'?bodyGear():t==='daya'?bodyDaya():t==='konv'?bodyKonv():t==='listrik'?bodyListrik():t==='mil'?bodyMil():t==='rem'?bodyRem():t==='panas'?bodyPanas():bodyKamus()}
function sheet(){
 if(!P.tool)return '';
 var T=TOOLS.filter(function(x){return x[0]===P.tool})[0];
 return '<div class="pb-scrim" data-pb="tutup"></div><section class="pb-sheet" role="dialog" aria-modal="true" aria-label="'+T[1]+'"><div class="pb-grab" aria-hidden="true"><i></i></div><div class="pb-sh"><span class="pb-ic">'+svg(IC[T[0]],22)+'</span><div><b>'+T[1]+'</b><small>'+T[2]+'</small></div><button type="button" class="pb-x" data-pb="tutup" aria-label="Tutup">'+svg(IC.x,20)+'</button></div><div class="pb-body" id="pb-body">'+isi()+'</div></section>'
}

/* ---------- teknologi dan profil (beranda tanpa ?s=) ---------- */
var TEK=[["injeksi", "Injeksi bahan bakar (EFI)", "ECU membaca sensor lalu menentukan berapa lama injektor menyemprot bensin. Campurannya lebih pas, lebih irit, dan emisinya lebih bersih daripada karburator.", "tidak ada lagi setelan jarum atau skrup pilot. Yang diperiksa adalah sensor, kelistrikan, dan kebersihan sistem."], ["injeksi", "Sensor: mata dan telinga ECU", "Sensor posisi gas (TPS), tekanan udara (MAP), dan suhu mesin memberi tahu ECU kondisi mesin. Saat mesin dingin, bensin ditambah otomatis, jadi tidak perlu choke.", "brebet atau susah hidup sering berasal dari sensor atau konektor longgar. Ukur dulu pakai multimeter sebelum membongkar mesin."], ["injeksi", "Sensor oksigen", "Membaca sisa oksigen di knalpot supaya ECU bisa menjaga campuran bensin dan udara tetap ideal.", "sensor yang melemah bikin boros dan napas mesin kasar. Jangan asal dicopot."], ["injeksi", "Pompa bensin dan tekanan", "Injektor butuh tekanan bensin yang stabil. Pompa listrik bekerja di dalam tangki.", "bensin kotor dan filter mampet membuat tekanan turun. Periksa sesuai spesifikasi pabrikan."], ["injeksi", "Diagnosa dengan alat scan", "ECU menyimpan kode gangguan, dan lampu indikator mesin menyala saat ada masalah.", "baca kodenya dulu, baru ganti komponen. Hemat waktu dan biaya."], ["injeksi", "Throttle by wire dan idling stop", "Gas diatur sensor dan komputer, bukan kabel. Idling stop mematikan mesin saat berhenti dan menghidupkannya lagi begitu gas diputar.", "idling stop membuat aki dan starter bekerja lebih sering, jadi cek aki lebih rutin."], ["listrik", "Motor listrik dan baterai", "Digerakkan motor listrik dan baterai lithium-ion. Banyak model masih punya aki 12 V kecil untuk lampu, klakson, dan kontrol.", "pelajari keselamatan tegangan tinggi dulu. Jangan bongkar kabel atau baterai di luar prosedur pabrikan."], ["listrik", "BMS: penjaga baterai", "Battery Management System memantau tegangan, suhu, dan arus tiap sel supaya baterai awet dan aman.", "baterai yang panas, menggembung, atau berbau bukan untuk dipakai lagi. Serahkan ke teknisi yang berwenang."], ["listrik", "Pengisian dan tukar baterai", "Ada yang diisi dari colokan rumah, ada pula yang baterainya bisa ditukar di stasiun, jadi tidak perlu menunggu penuh.", "cek kabel dan colokan charger dari panas berlebih."], ["listrik", "Rem regeneratif", "Saat gas dilepas atau rem ditarik, motor listrik berbalik jadi generator dan mengisi baterai sedikit demi sedikit.", "kampas rem bisa lebih awet, tapi tetap diperiksa berkala."], ["injeksi listrik", "Hybrid ringan", "Motor generator kecil membantu menyalakan mesin dan menambah tenaga saat akselerasi. Jembatan antara motor injeksi dan motor listrik.", "ada komponen kelistrikan khusus, jadi ikuti prosedur dari pabrikan."], ["keselamatan", "ABS dan traction control", "ABS mencegah roda terkunci saat rem mendadak. Traction control mencegah ban selip saat gas ditarik.", "sensor roda yang kotor dan minyak rem yang lama bisa mengganggu kerja ABS."], ["keselamatan pintar", "Sensor kemiringan (IMU)", "Membaca sudut motor saat menikung, lalu menyesuaikan rem dan traksi. Umumnya ada di motor kelas menengah ke atas.", "kalibrasi biasanya butuh alat diagnosa pabrikan."], ["pintar", "Kopling otomatis (E-Clutch dan DCT)", "Pindah gigi tanpa menarik tuas kopling. Pada E-Clutch, pengendara masih bisa memindah gigi manual kalau mau.", "oli dan minyak kopling harus sesuai spesifikasi, dan jadwal servisnya jangan terlewat."], ["pintar", "Dasbor TFT dan konektivitas", "Layar warna yang tersambung ke HP untuk navigasi, notifikasi, dan catatan servis.", "pembaruan perangkat lunak dan pembacaan kode gangguan lewat alat diagnosa."], ["pintar", "Smart key", "Kunci tidak perlu dimasukkan. Sensor mendeteksi remote yang ada di saku.", "baterai remote yang lemah sering dikira motor rusak. Cek itu dulu."]];
function tekHtml(){
 var C=[['','Semua'],['injeksi','Injeksi'],['listrik','Listrik'],['keselamatan','Keselamatan'],['pintar','Pintar']];
 return '<h2 class="pb-h" id="teknologi">Bedah teknologinya<small>Semuanya berpusat pada komputer dan sensor yang mengatur kerja motor. Ini yang paling mengubah cara kerja bengkel, dan apa yang perlu Anda tahu.</small></h2><div class="pb-tkc" role="group" aria-label="Saring teknologi">'+C.map(function(c,i){return '<button type="button" data-pb="tkf" data-v="'+c[0]+'" aria-pressed="'+(i===0)+'">'+c[1]+'</button>'}).join('')+'</div><div class="pb-tkl ring" id="tkl">'+TEK.map(function(t){return '<article class="pb-tk" data-c="'+t[0]+'"><h3>'+t[1]+'</h3><p>'+t[2]+'</p><p class="bn"><b>Buat bengkel:</b> '+t[3]+'</p></article>'}).join('')+'</div><button type="button" class="btn small pb-tkm" data-pb="tkall">Tampilkan semua '+TEK.length+' topik</button><p class="note">Ringkasan umum. Fitur beda-beda tiap model dan tahun, dan belum tentu memuat rilis paling baru. Untuk yang pasti, cek buku manual atau dealer resmi.</p>';
}
/* form masuk di beranda profil utama (tanpa ?s=): popup ringkas (email + sandi), memakai penangan submit login yang sama dengan layar masuk lama.
   P.lg: 0 tertutup, 1 baru dibuka (beranimasi), 2 terbuka (render ulang, mis. setelah galat, tanpa animasi masuk ulang) */
function vvStyle(){var v=window.visualViewport;return v?' style="top:'+Math.round(v.offsetTop)+'px;height:'+Math.round(v.height)+'px;bottom:auto"':''}
function fitLg(){var w=document.querySelector('.pb-lgw'),v=window.visualViewport;if(!w||!v)return;w.style.top=Math.round(v.offsetTop)+'px';w.style.height=Math.round(v.height)+'px';w.style.bottom='auto'}
function loginModal(){
 var c=!!(window.Cloud&&Cloud.on),an=P.lg===1;P.lg=2;
 return '<div class="pb-lgw pb-pribadi'+(an?'':' still')+'"'+vvStyle()+'><div class="pb-lgs"></div><div class="pb-mdl'+(A.err?' shake':'')+'" role="dialog" aria-modal="true" aria-labelledby="pb-lgt"><div class="pb-mh"><h2 id="pb-lgt">Masuk</h2><button type="button" class="pb-mx" data-pb="lgx" aria-label="Tutup">'+svg(IC.x,20)+'</button></div>'+
  '<form class="pb-lf" id="pb-login" data-form="login"><label class="f">'+(c?'Email':'Username atau email')+'<input name="id" '+(c?'type="email" inputmode="email" ':'')+'value="'+esc(P.id||'')+'" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label class="f">Kata sandi<input name="pw" type="password" required autocomplete="current-password"></label>'+(A.err?'<p class="err" role="alert">'+esc(A.err)+'</p>':'')+'<button class="btn primary" type="submit"><span>Masuk</span></button></form></div></div>';
}
/* ---------- beranda ---------- */
function terpasang(){try{return !!((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||(typeof navigator!=='undefined'&&navigator.standalone))}catch(e){return false}}
var MIC={dash:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',buku:'M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z',lkpd:'M9 3h6v3H9zM7 5H5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2M8 12h8M8 16h5',kunci:'M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z',ujian:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 14l2 2 4-4',nilai:'M4 20V10M10 20V4M16 20v-7M22 20H2',map:'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',user:'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8',gdg:'M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M2 21h20M8 8h2M8 12h2M8 16h2',atur:'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4'};
function micon(k){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+MIC[k]+'"/></svg>'}
var MOD_SEKOLAH=['Pembelajaran','LKPD Digital','Praktik &amp; TeFa','Asesmen &amp; Ujian','Rekap Nilai','Portofolio'];
function modList(only){return '<ul class="pb-mod">'+MOD.filter(function(m){return !only||only.indexOf(m[0])>=0}).map(function(m){return '<li><i class="pb-mi">'+micon(m[2])+'</i><b>'+m[0]+'</b><small>'+m[1]+'</small></li>'}).join('')+'</ul>'}
function stepList(a){return '<ol class="pb-steps">'+a.map(function(x,i){return '<li><em>'+(i+1)+'</em><div><b>'+x[0]+'</b><span>'+x[1]+'</span></div></li>'}).join('')+'</ol>'}
function faqHtml(a){return '<div class="pb-faq">'+a.map(function(x){return '<details class="pb-fq" name="pb-faq"><summary><span>'+x[0]+'</span><i class="pb-pl" aria-hidden="true"></i></summary><p>'+x[1]+'</p></details>'}).join('')+'</div>'}
/* tiga pilar. Acuan: Master Prompt Redesain Halaman Utama Ruang Vokasi (docs/acuan). Tautan langsung: #belajar #berkarya #berkompetensi */
var PIL=[
 {id:'belajar',n:'Belajar',no:'01',t:'Memahami sebelum melakukan.',d:'Proses membangun pengetahuan, memahami konsep teknologi, mengembangkan wawasan, dan mempelajari dasar-dasar keahlian.',c:['Pembelajaran teori','Materi kejuruan','Sumber belajar digital','Literasi teknologi','Pemahaman konsep dan prosedur kerja'],p:'Pengetahuan menjadi fondasi kompetensi.',f:'assets/pilar-belajar.jpg',k:'Pengetahuan dan pemahaman.',a:'Dua peserta didik SMK merakit rangkaian elektronik dan membuka laptop di laboratorium, didampingi guru'},
 {id:'berkarya',n:'Berkarya',no:'02',t:'Belajar melalui pengalaman nyata.',d:'Mengembangkan kemampuan melalui praktik, eksperimen, pemecahan masalah, proyek produktif, dan pengalaman kerja berbasis dunia industri.',c:['Praktik kejuruan','LKPD Digital','Teaching Factory','Business Center','Project Based Learning','Produk dan karya peserta didik'],p:'Kompetensi tumbuh melalui pengalaman dan karya nyata.',f:'assets/pilar-berkarya.jpg',k:'Praktik dan menghasilkan karya.',a:'Peserta didik SMK membongkar komponen mesin sepeda motor di bengkel praktik'},
 {id:'berkompetensi',n:'Berkompetensi',no:'03',t:'Membuktikan kemampuan secara profesional.',d:'Proses mengukur, mengevaluasi, mendokumentasikan, dan mengembangkan kemampuan peserta didik berdasarkan standar kompetensi yang relevan.',c:['Asesmen kompetensi','Ujian teori dan praktik','Penilaian kinerja','Rekapitulasi capaian','Portofolio kompetensi','Evaluasi dan pengembangan diri'],p:'Kompetensi harus dapat dibuktikan.',f:'assets/pilar-berkompetensi.jpg',k:'Asesmen dan pembuktian kompetensi.',a:'Peserta didik dan pendamping di bengkel sepeda motor, dengan sepeda motor terangkat di atas lift'}
];
/* ekosistem: alur dari pengetahuan sampai kesiapan kerja; kelas warna mengikuti pilar */
var EKO=[['Pengetahuan','belajar','Belajar'],['Pembelajaran','belajar','Belajar'],['Praktik','berkarya','Berkarya'],['Produksi dan Proyek','berkarya','Berkarya'],['Asesmen','berkompetensi','Berkompetensi'],['Portofolio Kompetensi','berkompetensi','Berkompetensi'],['Kesiapan Kerja','akhir','Tujuan']];
var TFR=[['Pembelajaran berbasis produksi','Peserta didik belajar dari pekerjaan yang menghasilkan produk atau jasa.'],['Teaching Factory','Pesanan nyata dikerjakan di sekolah dengan standar dan prosedur kerja industri.'],['Pengalaman kerja nyata','Praktik dan PKL meninggalkan bukti kerja berfoto yang tercatat.'],['Pengembangan produk dan jasa','Unit usaha sekolah, seperti Business Center Otomotif, menjadi tempat berlatih melayani pelanggan.'],['Budaya kerja profesional','Prosedur kerja, K3, dan tanggung jawab dibiasakan seperti di tempat kerja.'],['Keterhubungan sekolah dengan industri','Dunia usaha hadir lewat PKL dan penguji dari industri pada uji kompetensi.']];
function pilHash(){var h=location.hash.slice(1);for(var i=0;i<PIL.length;i++)if(PIL[i].id===h)return i;return -1}
function pilarHtml(){
 var alur='<p class="rv-alur" aria-label="Alur belajar: Belajar, Berkarya, Berkompetensi">'+PIL.map(function(p,i){return '<span class="rv-a rv-'+p.id+'">'+p.n+'</span>'+(i<PIL.length-1?'<i aria-hidden="true">'+svg(IC.panah,16)+'</i>':'')}).join('')+'</p>';
 return '<section class="rv-sec rv-pilar" id="pilar" aria-labelledby="rv-pj"><p class="rv-kk">Tiga pilar Ruang Vokasi</p><h2 class="rv-h" id="rv-pj">Satu perjalanan, tiga pilar.</h2><p class="rv-sub">Pengetahuan, karya, dan kompetensi tumbuh berurutan dan saling menguatkan. Begitulah peserta didik SMK berkembang.</p>'+alur+
  '<ol class="rv-pl">'+PIL.map(function(p){return '<li><article class="rv-p rv-'+p.id+'" id="'+p.id+'"><span class="rv-no" aria-hidden="true">'+p.no+'</span><h3><small>Pilar '+p.no+'</small>'+p.n+'</h3><p class="rv-pt">'+p.t+'</p><p class="rv-pd">'+p.d+'</p><ul class="rv-cv" aria-label="Cakupan '+p.n+'">'+p.c.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><p class="rv-ps">'+p.p+'</p></article></li>'}).join('')+'</ol></section>'
}
function ekosistemHtml(){
 return '<section class="rv-sec rv-eko" id="ekosistem" aria-labelledby="rv-ej"><div class="rv-ekt"><p class="rv-kk">Ekosistem pendidikan vokasi</p><h2 class="rv-h" id="rv-ej">Dari pengetahuan sampai kesiapan kerja.</h2><p class="rv-sub">Tiga pilar saling terhubung dalam satu alur. Pengetahuan melahirkan praktik, praktik menghasilkan karya, dan karya dibuktikan lewat asesmen dan portofolio.</p><p class="rv-tegas">Ruang Vokasi bukan sekadar aplikasi administrasi sekolah. Ia adalah platform pendukung proses pembelajaran dan pengembangan kompetensi vokasi.</p></div><ol class="rv-fl" aria-label="Alur ekosistem">'+EKO.map(function(x,i){return '<li class="rv-f rv-'+x[1]+'"><em aria-hidden="true">'+(i+1)+'</em><div><b>'+x[0]+'</b><small>'+x[2]+'</small></div></li>'}).join('')+'</ol></section>'
}
function industriHtml(){
 return '<section class="rv-sec rv-ind" id="industri" aria-labelledby="rv-ij"><p class="rv-kk">Ruang TeFa dan dunia industri</p><h2 class="rv-h" id="rv-ij">Sekolah yang belajar seperti bekerja.</h2><p class="rv-sub">Ruang TeFa adalah wujud nyata pilar Berkarya: peserta didik belajar lewat produk dan jasa yang sungguh dikerjakan, dengan standar yang dikenal dunia usaha dan dunia industri.</p><ul class="rv-tr">'+TFR.map(function(x){return '<li><b>'+x[0]+'</b><p>'+x[1]+'</p></li>'}).join('')+'</ul><div class="pb-cta"><a class="btn pb-w" href="tefa.html" data-pb="tefa">Kenali Ruang TeFa'+svg(IC.panah,16)+'</a><a class="btn pb-more" href="business-center.html" data-pb="bc">Business Center Otomotif</a></div></section>'
}
function penutupHtml(){
 return '<section class="rv-sec rv-cta" aria-labelledby="rv-cj"><h2 id="rv-cj">Masa Depan Vokasi Dimulai dari Kompetensi.</h2><p>Bangun pengalaman belajar yang bermakna, hasilkan karya yang bernilai, dan kembangkan kompetensi untuk menghadapi dunia kerja.</p><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="masuk">Mulai Jelajahi Ruang Vokasi'+svg(IC.panah,16)+'</button></div></section>'
}
function platformHtml(){
 return pilarHtml()+ekosistemHtml()+industriHtml()+penutupHtml()+
  '<section class="rv-sec rv-tn" id="tanya" aria-labelledby="rv-qj"><h2 class="rv-h2" id="rv-qj">Pertanyaan umum</h2>'+faqHtml(PFAQ)+'</section>'
}
function rvMenuTutup(){var n=document.getElementById('rv-nav'),m=document.querySelector('.rv-mb');if(n&&n.classList.contains('on')){n.classList.remove('on');if(m){m.setAttribute('aria-expanded','false');m.setAttribute('aria-label','Buka menu')}}}
/* beranda utama (tanpa ?s=): navbar, hero, enam bagian, kaki halaman. Portal sekolah (?s=) tetap memakai sekolahHtml. */
function rvBeranda(pasang){
 var nav='<button type="button" class="rv-mb" data-pb="menu" aria-expanded="false" aria-controls="rv-nav" aria-label="Buka menu"><span aria-hidden="true"></span></button><nav class="rv-nav" id="rv-nav" aria-label="Navigasi utama"><button type="button" data-pb="atas">Beranda</button><button type="button" data-pb="lompat" data-v="pilar">Tiga Pilar</button><a href="tefa.html" data-pb="tefa">Ruang TeFa</a><a href="tentang.html">Tentang</a></nav>';
 var trio=PIL.map(function(p){return '<li><button type="button" class="rv-tk rv-'+p.id+'" data-pb="lompat" data-v="'+p.id+'"><img src="'+p.f+'" width="190" height="150" alt="'+p.a+'" decoding="async"><em>'+p.no+'</em><b>'+p.n+'</b><span>'+p.k+'</span></button></li>'}).join('');
 return '<div class="pb pb-pribadi rv"><div class="pb-top" id="pb-top"><div class="pb-topin"><span class="pb-topb pb-rv"><img src="assets/logo-ruang-vokasi.svg" alt="Ruang Vokasi" width="110" height="38" decoding="async"></span>'+nav+'<button type="button" class="btn small primary" data-pb="masuk">Masuk</button></div></div><main>'+
  '<section class="pb-hero rv-hero" id="beranda" aria-labelledby="pb-jd"><h1 id="pb-jd"><span class="rv-nm">Ruang Vokasi</span><span class="rv-tg">Belajar. Berkarya. Berkompetensi.</span></h1><p class="rv-lead">Ekosistem digital pendidikan vokasi yang menghubungkan pembelajaran, pengalaman berkarya, dan pengembangan kompetensi peserta didik SMK untuk menghadapi dunia kerja dan masa depan.</p><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="lompat" data-v="pilar">Jelajahi Tiga Pilar'+svg(IC.turun,16)+'</button><button type="button" class="btn pb-more" data-pb="masuk">Masuk ke Platform</button></div><ol class="rv-trio" aria-label="Tiga pilar">'+trio+'</ol></section>'+
  platformHtml()+'</main>'+
  '<footer class="pb-ft rv-ft"><p class="rv-fb"><b>RUANG VOKASI</b><i aria-hidden="true">|</i><span>Ekosistem digital pendidikan vokasi.</span></p><nav class="rv-fl2" aria-label="Tautan layanan"><a href="tentang.html">Tentang Ruang Vokasi</a><a href="tefa.html" data-pb="tefa">Ruang TeFa</a><a href="business-center.html" data-pb="bc">Business Center Otomotif</a></nav><p class="rv-fc">© 2026 Ruang Vokasi. Hak cipta dilindungi.</p><p class="rv-fc">Supported by @pakar1501</p>'+(pasang?'<div class="pb-act">'+pasang+'</div>':'')+'</footer></div>'+sheet()+(P.lg?loginModal():'')
}
function sekolahHtml(k){
 return '<section class="rv-sec" id="fitur" aria-labelledby="sk-lj"><p class="rv-kk">Layanan aplikasi</p><h2 class="rv-h" id="sk-lj">Yang tersedia untuk warga '+k.nama+'.</h2>'+modList(MOD_SEKOLAH)+'</section>'+
  '<section class="rv-sec" id="cara-masuk" aria-labelledby="sk-cj"><p class="rv-kk">Cara masuk</p><h2 class="rv-h" id="sk-cj">Tiga langkah singkat.</h2>'+stepList([['Dapatkan akun','Akun dibagikan oleh '+k.nama+'.'],['Masuk','Ketuk Masuk di atas, lalu isi akun Anda.'],['Mulai belajar','Buka lembar kerja, ujian, dan lihat nilai Anda.']])+'</section>'
}
/* beranda portal sekolah (?s=df atau ?s=medina): susunan sama dengan beranda utama (rvBeranda): navbar, hero tiga pilar, isi, penutup, kaki halaman.
   Yang berbeda hanya identitas: logo dan nama sekolah, isi bagian, dan profil sekolah. */
function rvSekolah(k,sp,pasang){
 var nav='<button type="button" class="rv-mb" data-pb="menu" aria-expanded="false" aria-controls="rv-nav" aria-label="Buka menu"><span aria-hidden="true"></span></button><nav class="rv-nav" id="rv-nav" aria-label="Navigasi utama"><button type="button" data-pb="atas">Beranda</button><button type="button" data-pb="lompat" data-v="fitur">Layanan</button><button type="button" data-pb="lompat" data-v="pilar">Tiga Pilar</button><button type="button" data-pb="lompat" data-v="profil">Profil Sekolah</button><a href="./">Ruang Vokasi</a></nav>';
 var trio=PIL.map(function(p){return '<li><button type="button" class="rv-tk rv-'+p.id+'" data-pb="lompat" data-v="'+p.id+'"><img src="'+p.f+'" width="190" height="150" alt="'+p.a+'" decoding="async"><em>'+p.no+'</em><b>'+p.n+'</b><span>'+p.k+'</span></button></li>'}).join('');
 var sek='<article class="pb-sk"><img class="logo" src="'+k.logo+'" alt="" loading="lazy"><div><b>'+k.nama+'</b><address>'+esc(k.alamat)+'</address><p class="note">NPSN '+k.npsn+'</p><div class="pb-act"><a class="btn small" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(k.nama+', '+k.alamat)+'" target="_blank" rel="noopener">'+svg(IC.pin,16)+'Buka peta</a></div></div></article>';
 return '<div class="pb pb-pribadi rv pb-sekolah pb-'+sp+'"><div class="pb-top" id="pb-top"><div class="pb-topin"><span class="pb-topb pb-sch"><img src="'+k.logo+'" alt="" width="28" height="28">'+k.nama+'</span>'+nav+'<button type="button" class="btn small primary" data-pb="masuk">Masuk</button></div></div><main>'+
  '<section class="pb-hero rv-hero" id="beranda" aria-labelledby="pb-jd"><h1 id="pb-jd"><img class="pb-hlogo" src="'+k.logo+'" alt="Logo '+k.nama+'" width="76" height="76" decoding="async"><span class="rv-nm rv-sk">'+k.nama+'</span><span class="rv-tg">Belajar. Berkarya. Berkompetensi.</span></h1><p class="rv-lead">Portal belajar dan penilaian praktik '+k.nama+' di Ruang Vokasi, ekosistem digital pendidikan vokasi. Masuk untuk membuka lembar kerja, ujian, dan nilai Anda.</p><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="masuk">Masuk ke Platform</button><button type="button" class="btn pb-more" data-pb="lompat" data-v="fitur">Lihat layanan'+svg(IC.turun,16)+'</button></div><ol class="rv-trio" aria-label="Tiga pilar">'+trio+'</ol></section>'+
  sekolahHtml(k)+pilarHtml()+
  '<section class="rv-sec" id="profil" aria-labelledby="sk-pj"><p class="rv-kk">Profil sekolah</p><h2 class="rv-h" id="sk-pj">'+k.nama+'</h2>'+sek+'</section>'+
  '<section class="rv-sec rv-cta" aria-labelledby="sk-cta"><h2 id="sk-cta">Belajar, berkarya, dan buktikan kompetensi Anda.</h2><p>Masuk ke Ruang Vokasi dengan akun dari '+k.nama+'.</p><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="masuk">Masuk ke Platform'+svg(IC.panah,16)+'</button></div></section></main>'+
  '<footer class="pb-ft rv-ft"><p class="rv-fb"><b>RUANG VOKASI</b><i aria-hidden="true">|</i><span>Ekosistem digital pendidikan vokasi.</span></p><nav class="rv-fl2" aria-label="Tautan layanan"><a href="tentang.html">Tentang Ruang Vokasi</a><a href="./">Beranda Ruang Vokasi</a></nav><p class="rv-fc">© 2026 '+k.nama+'. Hak cipta dilindungi.</p><p class="rv-fc">Supported by @pakar1501</p><div class="pb-act"><button type="button" class="btn small" data-pb="bagi">'+svg(IC.bagi,16)+'Bagikan</button>'+pasang+'</div></footer></div>'+sheet()+(P.lg?loginModal():'')
}
function pubBeranda(){
 var sp=schParam(),k=sp?SCH_LIST[sp]:null;
 var pasang=terpasang()?'':'<button type="button" class="btn small" data-pb="pasang">'+svg(IC.unduh,16)+'Pasang di HP</button>';
 return k?rvSekolah(k,sp,pasang):rvBeranda(pasang);
}


/* ---------- halaman Business Center Otomotif (#business-center) ---------- */
var BC_URL='https://business-center-tbsm-smk-df.appwrite.network/';
function bcTaut(k){return '<a class="btn '+k+'" href="'+BC_URL+'" target="_blank" rel="noopener noreferrer" aria-label="Buka layanan servis Service Point, terbuka di tab baru">Layanan servis<span aria-hidden="true">&nbsp;&#8599;</span></a>'}
var MOTO_SVG='<svg class="moto" viewBox="0 0 170 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="66" r="19"/><circle cx="138" cy="66" r="19"/><circle cx="32" cy="66" r="5"/><circle cx="138" cy="66" r="5"/><path d="M32 66 56 42h40l14 24M96 42l12-22h16M108 20 138 66M60 42l-6-8h24M62 66h32l8-14"/></svg>';
function bcStat(){return [[TOOLS.length,'alat bantu'],[G.length,'panduan gejala'],[KM.length,'istilah kamus']]}
function bcKartu(){
 return '<article class="pb-sub pb-bcc" id="unit">'+MOTO_SVG+'<b>Business Center Otomotif</b><p>Unit usaha otomotif di dalam Ruang TeFa: layanan servis Service Point, ditambah alat bantu hitung, panduan gejala, dan kamus otomotif.</p><ul class="pb-bcs">'+bcStat().map(function(x){return '<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>'}).join('')+'</ul><a class="btn pb-bcb" href="business-center.html" data-pb="bc">Buka Business Center'+svg(IC.panah,18)+'</a>'+bcTaut('pb-bcx')+'</article>'
}
function bcBody(){
 var saran=['busi','aki','torsi','CVT','rem'].map(function(x){return '<button type="button" data-pb="saran" data-v="'+x+'">'+x+'</button>'}).join('');
 var alat='<h2 class="pb-h" id="alat">Alat bantu otomotif<small>Tanpa login. Hasil dihitung di HP Anda.</small></h2><label class="pb-find">'+svg(IC.cari,18)+'<input id="pb-cari" type="search" placeholder="Cari alat atau istilah: busi, aki, torsi" autocomplete="off" aria-label="Cari alat atau istilah"></label><div class="pb-saran" aria-label="Contoh pencarian"><span>Coba:</span>'+saran+'</div><div id="pb-hasil" class="pb-hasil" aria-live="polite"></div><div class="pb-grid">'+TOOLS.map(function(t,i){return '<button type="button" class="pb-tc" style="--i:'+i+'" data-pb="tool" data-v="'+t[0]+'" data-cari="'+(t[1]+' '+t[2]+' '+t[3]).toLowerCase()+'"><span class="pb-ic">'+svg(IC[t[0]],24)+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small><span class="pb-go" aria-hidden="true">'+svg(IC.panah,16)+'</span></button>'}).join('')+'</div>';
 var gej='<h2 class="pb-h" id="gejala">Motor bermasalah?<small>Pilih gejala, langkah periksa langsung muncul</small></h2><div class="pb-gj" role="group" aria-label="Pilih gejala">'+G.map(function(g,i){return '<button type="button" data-pb="gj" data-v="'+i+'">'+g[0]+'</button>'}).join('')+'</div>';
 var tips='<h2 class="pb-h" id="tips">Tips rawat dan hemat BBM<small>Geser untuk melihat semua. Praktis untuk sehari-hari.</small></h2><ul class="pb-tips">'+TIPS.map(function(x,i){return '<li><em>'+(i+1)+'</em><b>'+x[0]+'</b><span>'+x[1]+'</span></li>'}).join('')+'</ul>';
 var pan='<h2 class="pb-h" id="panduan">Panduan lengkap<small>Bisa dibaca tanpa login</small></h2><ul class="pb-nav">'+PAGES.map(function(x){return '<li><a href="'+x[0]+'"><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+svg(IC.panah,18)+'</a></li>'}).join('')+'</ul>';
 var faq='<h2 class="pb-h" id="tanya-oto">Pertanyaan seputar otomotif</h2><div class="pb-faq">'+FAQ.map(function(x){return '<details class="pb-fq" name="pb-faq"><summary><span>'+x[0]+'</span><i class="pb-pl" aria-hidden="true"></i></summary><p>'+x[1]+'</p></details>'}).join('')+'</div>';
 var lompat=[['alat','Alat bantu'],['gejala','Gejala'],['tips','Tips rawat'],['teknologi','Teknologi'],['panduan','Panduan'],['tanya-oto','FAQ']];
 var nav='<nav class="pb-jump" aria-label="Lompat ke bagian">'+lompat.map(function(x){return '<button type="button" data-pb="lompat" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</nav>';
 return nav+alat+gej+tips+tekHtml()+pan+faq;
}
function bcPage(){
 var pasang=terpasang()?'':'<button type="button" class="btn small" data-pb="pasang">'+svg(IC.unduh,16)+'Pasang di HP</button>';
 var nav='<button type="button" class="rv-mb" data-pb="menu" aria-expanded="false" aria-controls="rv-nav" aria-label="Buka menu"><span aria-hidden="true"></span></button><nav class="rv-nav" id="rv-nav" aria-label="Navigasi utama"><a href="./" data-pb="beranda">Beranda</a><button type="button" data-pb="tefabalik">Ruang TeFa</button><button type="button" data-pb="atas" aria-current="page">Business Center Otomotif</button><button type="button" data-pb="lompat" data-v="alat">Alat Bantu</button><button type="button" data-pb="lompat" data-v="panduan">Panduan</button><a href="tentang.html">Tentang</a></nav>';
 return '<div class="pb pb-pribadi rv rv-bc"><div class="pb-top" id="pb-top"><div class="pb-topin"><a class="pb-topb pb-rv" href="./" data-pb="beranda" aria-label="Ruang Vokasi, ke beranda"><img src="assets/logo-ruang-vokasi.svg" alt="Ruang Vokasi" width="110" height="38" decoding="async"></a>'+nav+'<button type="button" class="btn small primary" data-pb="masuk">Masuk</button></div></div><main>'+
  '<section class="pb-hero rv-hero" aria-labelledby="pb-jd"><p class="pb-crumb"><a href="./" data-pb="beranda">Ruang Vokasi</a><i aria-hidden="true">/</i><a href="tefa.html" data-pb="tefa">Ruang TeFa</a></p><h1 id="pb-jd"><span class="rv-nm" aria-hidden="true"></span><span class="rv-tg">Business Center Otomotif</span></h1><p class="rv-lead">Unit usaha otomotif di dalam Ruang TeFa. Servis motor lewat Service Point kerja sama AHASS, serta pustaka alat bantu, panduan, dan kamus otomotif.</p><ul class="rv-cv" aria-label="Isi halaman">'+bcStat().map(function(x){return '<li><b>'+x[0]+'</b>&nbsp;'+x[1]+'</li>'}).join('')+'</ul><div class="pb-cta">'+bcTaut('pb-w')+'<button type="button" class="btn pb-more" data-pb="alat">Coba alat bantu'+svg(IC.turun,16)+'</button></div><p class="note pb-bcn">Layanan servis dikelola SMKS Darul Fatwa dan terbuka di tab baru.</p></section>'+
  bcBody()+'</main>'+
  '<footer class="pb-ft rv-ft"><p class="rv-fb"><b>RUANG VOKASI</b><i aria-hidden="true">|</i><span>Ekosistem digital pendidikan vokasi.</span></p><nav class="rv-fl2" aria-label="Tautan layanan"><a href="tentang.html">Tentang Ruang Vokasi</a><a href="tefa.html" data-pb="tefa">Ruang TeFa</a><a href="business-center.html" data-pb="bc">Business Center Otomotif</a></nav><p class="rv-fc">© 2026 Ruang Vokasi. Hak cipta dilindungi.</p><p class="rv-fc">Supported by @pakar1501</p><div class="pb-act"><button type="button" class="btn small" data-pb="bagi">'+svg(IC.bagi,16)+'Bagikan</button>'+pasang+'</div></footer></div>'+sheet()+(P.lg?loginModal():'')
}

/* ---------- halaman Ruang TeFa (#tefa) ---------- */
function tefaPage(){
 var pasang=terpasang()?'':'<button type="button" class="btn small" data-pb="pasang">'+svg(IC.unduh,16)+'Pasang di HP</button>';
 var nav='<button type="button" class="rv-mb" data-pb="menu" aria-expanded="false" aria-controls="rv-nav" aria-label="Buka menu"><span aria-hidden="true"></span></button><nav class="rv-nav" id="rv-nav" aria-label="Navigasi utama"><a href="./" data-pb="beranda">Beranda</a><button type="button" data-pb="atas" aria-current="page">Ruang TeFa</button><button type="button" data-pb="lompat" data-v="tf-alur">Alur Kerja</button><button type="button" data-pb="lompat" data-v="unit">Unit Usaha</button><a href="tentang.html">Tentang</a></nav>';
 var chips=['Pesanan nyata','Standar industri','Dinilai kompetensinya'];
 var kolom=function(a){return '<ul class="rv-tr rv-tr4">'+a.map(function(x){return '<li><b>'+x[0]+'</b><p>'+x[1]+'</p></li>'}).join('')+'</ul>'};
 var alur='<ol class="rv-fl" aria-label="Enam langkah alur kerja TeFa">'+TFALUR.map(function(x,i){return '<li class="rv-f rv-'+(i===TFALUR.length-1?'berkompetensi':'berkarya')+'"><em aria-hidden="true">'+(i+1)+'</em><div><b>'+x[0]+'</b><span class="rv-fd">'+x[1]+'</span></div></li>'}).join('')+'</ol>';
 return '<div class="pb pb-pribadi rv rv-tf"><div class="pb-top" id="pb-top"><div class="pb-topin"><a class="pb-topb pb-rv" href="./" data-pb="beranda" aria-label="Ruang Vokasi, ke beranda"><img src="assets/logo-ruang-vokasi.svg" alt="Ruang Vokasi" width="110" height="38" decoding="async"></a>'+nav+'<button type="button" class="btn small primary" data-pb="masuk">Masuk</button></div></div><main>'+
  '<section class="pb-hero rv-hero" aria-labelledby="pb-jd"><h1 id="pb-jd"><span class="rv-nm">Ruang TeFa</span><span class="rv-tg">Belajar lewat pekerjaan nyata.</span></h1><p class="rv-lead">Teaching Factory: peserta didik SMK belajar lewat produk dan jasa nyata, dengan standar dan prosedur kerja industri.</p><ul class="rv-cv" aria-label="Ciri Teaching Factory">'+chips.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="lompat" data-v="tf-alur">Lihat alur kerja'+svg(IC.turun,16)+'</button><button type="button" class="btn pb-more" data-pb="masuk">Masuk ke Platform</button></div></section>'+
  '<section class="rv-sec" id="tf-apa" aria-labelledby="rv-aj"><p class="rv-kk">Teaching Factory</p><h2 class="rv-h" id="rv-aj">Belajar sambil mengerjakan pesanan nyata.</h2><p class="rv-sub">Teaching Factory (TeFa) adalah model pembelajaran SMK berbasis produksi barang atau jasa yang dikerjakan peserta didik dengan standar dan prosedur kerja industri. Berbeda dari PKL yang berlangsung di dunia usaha, TeFa berjalan di sekolah dengan suasana kerja seperti industri.</p></section>'+
  '<section class="rv-sec" id="tf-isi" aria-labelledby="rv-ij2"><p class="rv-kk">Yang dikelola Ruang TeFa</p><h2 class="rv-h" id="rv-ij2">Empat bagian yang saling terhubung.</h2>'+kolom(TFU)+'</section>'+
  '<section class="rv-sec rv-eko" id="tf-alur" aria-labelledby="rv-lj"><div class="rv-ekt"><p class="rv-kk">Alur kerja TeFa</p><h2 class="rv-h" id="rv-lj">Dari order sampai penilaian.</h2><p class="rv-sub">Enam langkah yang dijalankan seperti di industri: setiap pekerjaan dicatat, diperiksa mutunya, lalu dinilai kompetensinya.</p></div>'+alur+'</section>'+
  '<section class="rv-sec" id="tf-peran" aria-labelledby="rv-rj"><p class="rv-kk">Peran peserta didik</p><h2 class="rv-h" id="rv-rj">Bergiliran, agar semua merasakan tiap peran.</h2><p class="rv-sub">Contoh pembagian tugas dalam satu pekerjaan TeFa.</p>'+kolom(TFPERAN)+'</section>'+
  '<section class="rv-sec rv-unit" aria-labelledby="rv-uj"><p class="rv-kk">Unit usaha di dalam Ruang TeFa</p><h2 class="rv-h" id="rv-uj">Disesuaikan dengan program keahlian sekolah.</h2><p class="rv-sub">Contoh di bidang otomotif:</p>'+bcKartu()+'</section>'+
  '<section class="rv-sec rv-tn" id="tf-tanya" aria-labelledby="rv-qj"><h2 class="rv-h2" id="rv-qj">Pertanyaan seputar TeFa</h2>'+faqHtml(TFFAQ)+'</section>'+
  '<section class="rv-sec rv-cta" aria-labelledby="rv-cj"><h2 id="rv-cj">Belajar dari pekerjaan nyata, dinilai secara profesional.</h2><p>Masuk ke Ruang Vokasi untuk mencatat, mengelola, dan menilai kegiatan Teaching Factory di sekolah Anda.</p><div class="pb-cta"><button type="button" class="btn pb-w" data-pb="masuk">Masuk ke Platform'+svg(IC.panah,16)+'</button><a class="btn pb-more" href="./" data-pb="beranda">Kembali ke Beranda</a></div></section></main>'+
  '<footer class="pb-ft rv-ft"><p class="rv-fb"><b>RUANG VOKASI</b><i aria-hidden="true">|</i><span>Ekosistem digital pendidikan vokasi.</span></p><nav class="rv-fl2" aria-label="Tautan layanan"><a href="tentang.html">Tentang Ruang Vokasi</a><a href="tefa.html" data-pb="tefa">Ruang TeFa</a><a href="business-center.html" data-pb="bc">Business Center Otomotif</a></nav><p class="rv-fc">© 2026 Ruang Vokasi. Hak cipta dilindungi.</p><p class="rv-fc">Supported by @pakar1501</p><div class="pb-act"><button type="button" class="btn small" data-pb="bagi">'+svg(IC.bagi,16)+'Bagikan</button>'+pasang+'</div></footer></div>'+sheet()+(P.lg?loginModal():'')
}
var BC_JANGKAR=/^#(business-center|teknologi|alat|gejala|tips|panduan|tanya-oto|alat-[a-z]+)$/;
function bcAktif(){return !schParam()&&BC_JANGKAR.test(location.hash)}
function tfAktif(){return !schParam()&&location.hash==='#tefa'}
function halAktif(){return bcAktif()?'bc':tfAktif()?'tf':''}
function bcJudul(){return bcAktif()?'Business Center Otomotif | Ruang Vokasi':tfAktif()?'Ruang TeFa: Teaching Factory SMK | Ruang Vokasi':null}
window.pubJudul=bcJudul;
/* tautan dalam (#teknologi, #gejala, dst.) membuka halaman Business Center lalu menggulir ke bagiannya */
function bcLompat(){
 var h=location.hash.slice(1);if(!bcAktif()||h==='business-center'||h.indexOf('alat-')===0||typeof setTimeout==='undefined')return;
 setTimeout(function(){var el=document.getElementById(h);if(el&&el.scrollIntoView)el.scrollIntoView({block:'start'})},80)
}
function pub(){
 try{if(typeof document!=='undefined'&&document&&halAktif())document.title=bcJudul()}catch(e){}
 if(bcAktif()){bcLompat();return bcPage()}
 if(tfAktif())return tefaPage();
 if(pilHash()>=0&&!P.pilGulir&&typeof setTimeout!=='undefined'){P.pilGulir=1;setTimeout(function(){var el=document.getElementById(location.hash.slice(1));if(el&&el.scrollIntoView)el.scrollIntoView({block:'start'})},80)}
 return pubBeranda();
}

/* ---------- pasang ke layar: viewLogin lama dipakai sebagai layar masuk ---------- */
function masuk(){return location.hash==='#masuk'||!!(A&&((A.err&&!P.bf)||A.reg))}
var vl=viewLogin;
viewLogin=function(){
 if(masuk()){P.tool='';document.body.style.overflow='';return vl().replace('<div class="auth">','<div class="auth"><button type="button" class="pb-back" data-pb="beranda">'+svg(IC.kembali,18)+'Beranda</button>')}
 var d=/^#alat-(kalk|siap|gejala|kamus|aki|gear|daya|konv|listrik|mil|rem|panas)$/.exec(location.hash);
 if(d&&!P.tool&&!P.dl){P.dl=1;P.tool=d[1];P.tab=tabAwal(d[1]);P.kc=0;document.body.style.overflow='hidden'}
 return pub();
};

/* ---------- aksi ---------- */
function tutup(){
 if(!P.tool)return;P.tool='';document.body.style.overflow='';
 var a=document.querySelector('.pb-scrim'),b=document.querySelector('.pb-sheet');if(a)a.remove();if(b)b.remove();
}
function buka(t){
 P.tool=t;P.tab=tabAwal(t);if(t==='konv')P.kc=0;
 var app=document.getElementById('app');app.insertAdjacentHTML('beforeend',sheet());document.body.style.overflow='hidden';
 try{history.pushState({sheet:'pb'},'')}catch(e){}
 var x=document.querySelector('.pb-x');if(x)x.focus();
}
function bukaLg(){
 if(P.lg)return;P.lg=1;P.id='';
 var app=document.getElementById('app');if(!app)return;app.insertAdjacentHTML('beforeend',loginModal());
 try{history.pushState({sheet:'pl'},'')}catch(e){}
 var i=document.querySelector('#pb-login input');if(i)setTimeout(function(){try{i.focus({preventScroll:true})}catch(e){}},280);
}
function tutupLg(){
 if(!P.lg)return;P.lg=0;
 var w=document.querySelector('.pb-lgw');if(!w)return;
 w.classList.add('out');setTimeout(function(){if(w.parentNode)w.parentNode.removeChild(w)},220);
}
function tutupLgNav(){if(history.state&&history.state.sheet==='pl')history.back();else tutupLg()}
function cocok(t,q){var i=-1;while((i=t.indexOf(q,i+1))>-1){if(i===0||!/[a-z0-9]/.test(t.charAt(i-1)))return true}return false}
function cari(q){
 q=String(q||'').toLowerCase().trim();var n=0,h='';
 Array.prototype.forEach.call(document.querySelectorAll('.pb-tc'),function(c){var ok=!q||cocok(c.dataset.cari,q);c.hidden=!ok;if(ok)n++});
 if(q){
  KM.filter(function(x){return cocok((x[0]+' '+x[1]).toLowerCase(),q)}).slice(0,4).forEach(function(x){h+='<button type="button" class="pb-hit" data-pb="kamus" data-v="'+esc(x[0])+'"><b>'+x[0]+'</b><span>Kamus: '+x[1]+'</span></button>';n++});
  G.forEach(function(g,i){if(cocok((g[0]+' '+g[1].join(' ')).toLowerCase(),q)&&h.split('data-pb="gj"').length<4){h+='<button type="button" class="pb-hit" data-pb="gj" data-v="'+i+'"><b>'+g[0]+'</b><span>Langkah periksa gejala</span></button>';n++}});
  if(!n)h='<p class="note">Tidak ada hasil untuk "'+esc(q)+'". Coba kata lain, mis. busi, aki, rem.</p>';
 }
 var o=document.getElementById('pb-hasil');if(o)o.innerHTML=h;
}
function salin(){
 var o=document.getElementById('pb-out'),t=o?(o.innerText||o.textContent||'').trim():'';
 if(!t||/^Isi data/.test(t)){toast('Isi data dulu');return}
 t+='\n(Ruang Vokasi)';
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Hasil disalin')},function(){toast('Salin gagal')});else toast('Salin tidak didukung');
}
function fab(){var e=document.getElementById('pb-top'),h=document.querySelector('.pb-hero');if(!e||!e.classList||!h||!h.getBoundingClientRect)return;e.classList.toggle('on',h.getBoundingClientRect().bottom<0&&!P.tool)}
function segar(){var b=document.getElementById('pb-body');if(b)b.innerHTML=isi()}
function bagi(){
 var _k=schParam()?SCH_LIST[schParam()]:null,d={title:_k?_k.nama:'Ruang Vokasi',text:_k?'Portal pembelajaran dan penilaian praktik '+_k.nama+'.':'Platform pembelajaran, praktik, asesmen, dan portofolio peserta didik SMK.',url:location.origin+location.pathname};
 if(navigator.share){navigator.share(d).catch(function(){})}
 else if(navigator.clipboard){navigator.clipboard.writeText(d.url).then(function(){toast('Tautan disalin')},function(){toast(d.url)})}
 else toast(d.url);
}
document.addEventListener('click',function(e){
 if(S.user)return;var b=e.target.closest('[data-pb]');if(!b)return;
 var a=b.dataset.pb,v=b.dataset.v;
 if(a!=='menu')rvMenuTutup();
 /* tautan asli (bisa dirayapi mesin pencari): klik biasa dibuka di dalam aplikasi, klik dengan Ctrl/Cmd/Shift atau tab baru tetap ke halaman statisnya */
 if(b.tagName==='A'&&/^(tefa|bc|beranda)$/.test(a)){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault()}
 if(a==='menu'){var mn=document.getElementById('rv-nav');if(mn){var ab=mn.classList.toggle('on');b.setAttribute('aria-expanded',String(ab));b.setAttribute('aria-label',ab?'Tutup menu':'Buka menu')}}
 else if(a==='atas'){var rm3=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:rm3?'auto':'smooth'})}
 else if(a==='masuk'){if(document.querySelector('.pb.pb-pribadi')){if(P.tool)tutup();bukaLg()}else location.hash='masuk'}
 else if(a==='lgx')tutupLgNav()
 else if(a==='beranda'){if(location.hash==='#tefa'&&P.tfDari){P.tfDari=0;history.back()}else{P.tfDari=0;P.bcDari=0;history.replaceState({tbsm:'guard'},'',location.pathname+location.search);bcHash()}}
 else if(a==='tefa'){if(tfAktif()){window.scrollTo(0,0);return}P.tfDari=1;try{history.pushState({tbsm:'guard',pg:1,tf:1},'',location.pathname+location.search+'#tefa')}catch(x){location.hash='tefa';return}bcHash()}
 else if(a==='tefabalik'){if(P.bcDari&&P.bcViaTf){P.bcDari=0;history.back()}else{try{history.replaceState({tbsm:'guard',pg:1},'',location.pathname+location.search+'#tefa')}catch(x){location.hash='tefa';return}bcHash()}}
 else if(a==='lompat'){var el=document.getElementById(v);if(el&&el.scrollIntoView){var rm2=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;el.scrollIntoView({behavior:rm2?'auto':'smooth',block:'start'})}}
 else if(a==='tkall'){var tl=document.getElementById('tkl');if(tl)tl.classList.remove('ring');b.remove()}
 else if(a==='bc'){P.bcDari=1;P.bcViaTf=tfAktif()?1:0;try{history.pushState({tbsm:'guard',pg:1,bc:1},'',location.pathname+location.search+'#business-center')}catch(x){location.hash='business-center';return}bcHash()}
    else if(a==='tool')buka(v);
 else if(a==='tkf'){var tl2=document.getElementById('tkl'),mb=document.querySelector('.pb-tkm');if(v&&tl2){tl2.classList.remove('ring');if(mb)mb.hidden=true}else if(tl2&&mb&&!mb.hidden){tl2.classList.add('ring')}
  Array.prototype.forEach.call(document.querySelectorAll('.pb-tkc button'),function(x){x.setAttribute('aria-pressed',String(x===b))});Array.prototype.forEach.call(document.querySelectorAll('.pb-tk'),function(t){t.hidden=!!v&&(' '+t.dataset.c+' ').indexOf(' '+v+' ')<0})}
 else if(a==='alat'||a==='tek'||a==='fitur'||a==='pustaka'){var al=document.getElementById(a==='tek'?'teknologi':a==='fitur'?'fitur':a==='pustaka'?'pustaka':'alat');if(al&&al.scrollIntoView){var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;al.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'})}}
 else if(a==='saran'){var ci=document.getElementById('pb-cari');if(ci){ci.value=v;cari(v);ci.focus()}}
 else if(a==='tutup'){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}
 else if(a==='tab'){P.tab=v;segar()}
 else if(a==='sf'){P.sf=+v;Array.prototype.forEach.call(document.querySelectorAll('[data-pb="sf"]'),function(x){x.setAttribute('aria-pressed',String(x===b))});hitung()}
 else if(a==='ulang'){SP.forEach(function(_,i){delete P.on['s'+i]});segar()}
 else if(a==='gej'){P.g=+v;segar()}
 else if(a==='pasang'){if(typeof deferredInstall!=='undefined'&&deferredInstall){deferredInstall.prompt();deferredInstall.userChoice.then(function(){deferredInstall=null})}else toast('Buka menu peramban lalu pilih Tambahkan ke layar utama')}
 else if(a==='bagi')bagi();
 else if(a==='salin')salin();
 else if(a==='kat'){P.kc=+v;segar()}
 else if(a==='kamus'){P.q=v;buka('kamus')}
 else if(a==='gj'){P.g=+v;buka('gejala')}
});
document.addEventListener('input',function(e){
 if(S.user)return;var t=e.target;
 if(t.dataset&&t.dataset.k)hitung();
 else if(t.dataset&&t.dataset.kc!==undefined){var r=konvAll(P.kc,+t.dataset.kc,t.value);Array.prototype.forEach.call(document.querySelectorAll('[data-kc]'),function(e,j){if(e!==t)e.value=r[j]})}
 else if(t.id==='pb-cari')cari(t.value);
 else if(t.id==='pb-q'){P.q=t.value;var l=document.getElementById('pb-kl');if(l)l.innerHTML=listKamus(P.q)}
});
document.addEventListener('change',function(e){
 var t=e.target;if(S.user||!t.dataset||!t.dataset.st)return;
 P.on[t.dataset.st]=t.checked;var p=document.getElementById('pb-gp');
 if(P.tool==='siap'){if(p)p.textContent=ketSiap();var br=document.getElementById('pb-bar');if(br)br.style.width=Math.round(nSiap()/SP.length*100)+'%';return}
 var g=G[P.g],k=0;g[1].forEach(function(_,i){if(P.on['g'+P.g+'-'+i])k++});
 if(p)p.textContent=k+' dari '+g[1].length+' langkah diperiksa';
});
var dr=null;
document.addEventListener('pointerdown',function(e){if(S.user||!e.target.closest)return;var h=e.target.closest('.pb-grab'),sh=document.querySelector('.pb-sheet');if(!h||!sh)return;dr={y:e.clientY,s:sh,d:0};try{h.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener('pointermove',function(e){if(!dr)return;dr.d=Math.max(0,e.clientY-dr.y);dr.s.style.animation='none';dr.s.style.transform='translateY('+dr.d+'px)'});
function lepas(){if(!dr)return;var d=dr.d,sh=dr.s;dr=null;if(d>90){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}else{sh.style.transform=''}}
document.addEventListener('pointerup',lepas);document.addEventListener('pointercancel',lepas);
window.addEventListener('scroll',fab,{passive:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape')rvMenuTutup();if(e.key==='Escape'&&P.lg&&!S.user){tutupLgNav();return}if(e.key==='Escape'&&P.tool&&!S.user){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}});
window.addEventListener('popstate',function(){var adaLembar=!!(P.lg||P.tool);if(P.lg&&!(history.state&&history.state.sheet==='pl'))tutupLg();if(P.tool&&!(history.state&&history.state.sheet==='pb'))tutup();
 /* back HP dari halaman Business Center yang dibuka langsung lewat tautan: kembali ke beranda, bukan terjebak */
 if(!S.user&&!adaLembar&&halAktif()&&!(history.state&&history.state.pg)){P.bcDari=0;P.tfDari=0;try{history.replaceState({tbsm:'guard'},'',location.pathname+location.search)}catch(x){}bcHash()}});
if(window.visualViewport){window.visualViewport.addEventListener('resize',fitLg);window.visualViewport.addEventListener('scroll',fitLg)}
/* ganti halaman (beranda, Ruang TeFa, Business Center): kembali dari halaman anak menggulir ke tempat asalnya, selain itu ke atas */
function bcHash(){var dari=P.halSebelum||'',kini=halAktif();P.halSebelum=kini;render();var t=null;if(dari==='tf'&&!kini)t=document.getElementById('pb-top');else if(dari==='bc'&&kini==='tf')t=document.getElementById('unit');if(t&&t.scrollIntoView)t.scrollIntoView({block:'start'});else window.scrollTo(0,0)}
window.addEventListener('hashchange',function(){if(S.user)return;if(location.hash!=='#masuk'&&A){A.err='';A.reg=false}if(pilHash()>=0)P.pilGulir=0;bcHash()});
document.addEventListener('submit',function(e){var f=e.target;if(!f||!f.getAttribute||f.getAttribute('id')!=='pb-login')return;P.bf=1;var i=f.querySelector('[name=id]');P.id=i?i.value:'';var b=f.querySelector('button[type=submit]');if(b){b.classList.add('load');b.setAttribute('aria-busy','true')}},true);
/* setelah berhasil masuk: bersihkan keadaan popup dan email yang tersisa */
if(window.MutationObserver)new MutationObserver(function(){if(S.user&&(P.lg||P.id)){P.lg=0;P.id=''}}).observe(document.body,{childList:true,subtree:true});
})();
