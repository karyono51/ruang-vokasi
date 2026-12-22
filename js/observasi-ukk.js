/* observasi-ukk.js: Lembar Observasi UKK, 4 lembar: Engine Injeksi (Vario KZR), Sistem CVT (Beat Pop), Sistem Rem (Supra X 125), Kelistrikan Bodi (Supra Fit).
   Untuk Admin dan Guru (penguji). Menu terpisah dari Observasi guru dan Observasi LKPD Praktik; berkas observasi.js tidak diubah.
   Penyimpanan: koleksi dan kunci yang sama dengan observasi lain (S.observasi, koleksi `observasi`) dengan tipe = 'ukk',
   sehingga sinkron Appwrite, antrean offline, hak akses (Admin semua, Guru miliknya), dan Cek sinkronisasi ikut berlaku. */
var OBU={
 meta:{tahun:'2026/2027',get satuan(){return schNama()},konsentrasi:'Teknik Bisnis Sepeda Motor',kode:'KM25.2.2.2',waktu:'20 Menit',penguji2:'Tim AHASS',unit:{vario:'Honda Vario KZR',cvt:'Honda Beat Pop',rem:'Honda Supra X 125 Karburator',bodi:'Honda Supra Fit',tegangan:'Baterai sepeda motor / mobil',cvt11:'Honda Beat Pop'}},
 lembar:[{"k": "vario", "nama": "Observasi 1 · Engine Injeksi (Vario KZR)", "judul": "Perawatan Berkala Engine Injeksi 4 Tak (Honda Vario KZR)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", "", "u1"], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", "", "u2"], [3, "Memeriksa kondisi alat ukur sebelum dipakai", "", "u3"], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", "", "u4"]]}, {"g": "B. Proses kerja (13 item)", "t": [[5, "Memeriksa kebocoran shock belakang", "Siswa memeriksa kebocoran shock belakang; standar: Tidak bocor.", "u19"], [6, "Memeriksa kerja (tekan-lepas) shock belakang", "Siswa memeriksa kerja (tekan-lepas) shock belakang; standar: Bekerja halus; Tidak macet.", "u20"], [7, "Memeriksa kerja (tekan-lepas) shock depan", "Siswa memeriksa kerja (tekan-lepas) shock depan; standar: Bekerja halus; Tidak macet.", "u18"], [8, "Memeriksa kebocoran oli shock depan", "Siswa memeriksa kebocoran oli shock depan; standar: Tidak bocor.", "u17"], [9, "Memeriksa filter udara", "Siswa memeriksa filter udara; standar: Bersih; Tidak sobek.", "u11"], [10, "Memeriksa jarak main bebas handel gas (throttle)", "Siswa memeriksa jarak main bebas handel gas (throttle); standar: Jarak main bebas handel gas 2–6 mm.", "u14"], [11, "Memeriksa tegangan baterai", "Siswa memeriksa tegangan baterai; standar: Tegangan 12,0 V.", "u5"], [12, "Memeriksa kuantitas dan kualitas oli mesin", "Siswa memeriksa kuantitas dan kualitas oli mesin; standar: 0,8 L (level diantara Empty dan Full); Bersih; Kental.", "u6"], [13, "Memeriksa level dan kondisi air radiator/coolant", "Siswa memeriksa level dan kondisi air radiator/coolant; standar: 0,51 L (level di antara batas atas dan bawah).", "u9"], [14, "Memeriksa kondisi dan celah busi", "Siswa memeriksa kondisi dan celah busi; standar: 0,8–0,9 mm.", "u12"], [15, "Memeriksa saluran dan tekanan bahan bakar", "Siswa memeriksa saluran dan tekanan bahan bakar; standar: Tekanan 294 kPa; tidak bocor.", "u15"], [16, "Memeriksa putaran idle speed", "Siswa memeriksa putaran idle speed; standar: 1.700 ± 100 rpm.", "u13"], [17, "Memeriksa kode kerusakan sistem injeksi, lalu reset kerusakan", "Siswa memeriksa kode kerusakan sistem injeksi, lalu reset kerusakan; standar: Tidak ada kode kerusakan setelah reset.", "u16"]]}, {"g": "C. K3 dan lingkungan", "t": [[18, "Menerapkan K3 selama bekerja", "", "u21"], [19, "Menangani oli bekas dan limbah dengan benar", "", "u22"], [20, "Merapikan dan membersihkan area kerja serta alat setelah selesai", "", "u23"]]}, {"g": "D. Hasil dan waktu", "t": [[21, "Menyelesaikan pekerjaan dalam 20 menit", "", "u24"], [22, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", "", "u25"], [23, "Menarik kesimpulan sesuai standar/spesifikasi", "", "u26"]]}]}, {"k": "cvt", "nama": "Observasi 2 · Sistem CVT (Beat Pop)", "judul": "Perawatan Berkala Sistem CVT (Honda Beat Pop)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", "", "u1"], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", "", "u2"], [3, "Memeriksa kondisi alat ukur sebelum dipakai", "", "u3"], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", "", "u4"]]}, {"g": "B. Proses kerja (9 item)", "t": [[5, "Melepas komponen CVT", "Siswa melepas komponen CVT; standar: Sesuai prosedur, komponen tidak rusak.", "u5"], [6, "Memeriksa kerataan permukaan puli primer", "Siswa memeriksa kerataan permukaan puli primer; standar: Rata; Tidak aus.", "u9"], [7, "Memeriksa diameter dan keausan roller weight", "Siswa memeriksa diameter dan keausan roller weight; standar: Batas servis 17,3 mm.", "u7"], [8, "Memeriksa lebar dan keausan V-belt", "Siswa memeriksa lebar dan keausan V-belt; standar: Batas servis 17,5 mm.", "u6"], [9, "Memeriksa kerataan permukaan puli sekunder", "Siswa memeriksa kerataan permukaan puli sekunder; standar: Rata; Tidak aus.", "u10"], [10, "Memeriksa kampas weight set clutch (kopling otomatis)", "Siswa memeriksa kampas weight set clutch (kopling otomatis); standar: Batas servis 2,0 mm.", "u8"], [11, "Memeriksa diameter dalam dan keausan mangkok kopling CVT", "Siswa memeriksa diameter dalam dan keausan mangkok kopling CVT; standar: Batas servis 112,5 mm.", "u11"], [12, "Memeriksa panjang bebas dan kekenduran per CVT", "Siswa memeriksa panjang bebas dan kekenduran per CVT; standar: Batas servis 124,7 mm.", "u12"], [13, "Memasang komponen CVT", "Siswa memasang komponen CVT; standar: Sesuai prosedur, torsi baut sesuai buku manual.", "u13"]]}, {"g": "C. K3 dan lingkungan", "t": [[14, "Menerapkan K3 selama bekerja", "", "u14"], [15, "Menangani oli bekas dan limbah dengan benar", "", "u15"], [16, "Merapikan dan membersihkan area kerja serta alat setelah selesai", "", "u16"]]}, {"g": "D. Hasil dan waktu", "t": [[17, "Menyelesaikan pekerjaan dalam 20 menit", "", "u17"], [18, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", "", "u18"], [19, "Menarik kesimpulan sesuai standar/spesifikasi", "", "u19"]]}]}, {"k": "rem", "nama": "Observasi 3 · Sistem Rem (Supra X 125)", "judul": "Perawatan Berkala Sistem Rem (Honda Supra X 125 Karburator)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", "", "u1"], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", "", "u2"], [3, "Memeriksa kondisi alat ukur sebelum dipakai", "", "u3"], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", "", "u4"]]}, {"g": "B. Proses kerja (12 item)", "t": [[5, "Memeriksa kelonggaran bantalan kemudi", "Siswa memeriksa kelonggaran bantalan kemudi; standar: Tidak longgar, tidak berbunyi.", "u16"], [6, "Memeriksa kebebasan putaran stang kemudi", "Siswa memeriksa kebebasan putaran stang kemudi; standar: Berputar halus kiri-kanan, tidak seret.", "u15"], [7, "Memeriksa jarak main bebas handel rem depan", "Siswa memeriksa jarak main bebas handel rem depan; standar: 10–20 mm.", "u6"], [8, "Memeriksa level dan kondisi minyak rem depan", "Siswa memeriksa level dan kondisi minyak rem depan; standar: Level di antara batas, tidak keruh.", "u9"], [9, "Memeriksa kebocoran selang, kaliper, dan master rem depan", "Siswa memeriksa kebocoran selang, kaliper, dan master rem depan; standar: Tidak bocor.", "u10"], [10, "Memeriksa kondisi serta ukur ketebalan dan keolengan piringan rem depan (disc)", "Siswa memeriksa kondisi serta ukur ketebalan dan keolengan piringan rem depan (disc); standar: Batas servis 3,0 mm; keolengan maks. 0,30 mm.", "u8"], [11, "Memeriksa ketebalan kampas rem depan (pad)", "Siswa memeriksa ketebalan kampas rem depan (pad); standar: Batas servis 2 mm.", "u7"], [12, "Memeriksa diameter dalam tromol rem belakang (jangka sorong)", "Siswa memeriksa diameter dalam tromol rem belakang (jangka sorong); standar: Batas servis 111,0 mm.", "u14"], [13, "Memeriksa indikator keausan kampas rem belakang", "Siswa memeriksa indikator keausan kampas rem belakang; standar: Tanda indikator belum mencapai batas.", "u12"], [14, "Memeriksa jarak main bebas pedal rem belakang", "Siswa memeriksa jarak main bebas pedal rem belakang; standar: 20–30 mm.", "u11"], [15, "Memeriksa kekenduran drive chain dan periksa kondisi sprocket", "Siswa memeriksa kekenduran drive chain dan periksa kondisi sprocket; standar: 25–35 mm.", "u5"], [16, "Memeriksa keolengan roda", "Siswa memeriksa keolengan roda; standar: Dalam batas servis (sesuai buku manual).", "u17"]]}, {"g": "C. K3 dan lingkungan", "t": [[17, "Menerapkan K3 selama bekerja", "", "u18"], [18, "Menangani oli bekas dan limbah dengan benar", "", "u19"], [19, "Merapikan dan membersihkan area kerja serta alat setelah selesai", "", "u20"]]}, {"g": "D. Hasil dan waktu", "t": [[20, "Menyelesaikan pekerjaan dalam 20 menit", "", "u21"], [21, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", "", "u22"], [22, "Menarik kesimpulan sesuai standar/spesifikasi", "", "u23"]]}]}, {"k": "bodi", "nama": "Observasi 4 · Kelistrikan Bodi (Supra Fit)", "judul": "Perawatan Berkala Sistem Kelistrikan Bodi (Honda Supra Fit)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", "", "u1"], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", "", "u2"], [3, "Memeriksa kondisi alat ukur sebelum dipakai", "", "u3"], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", "", "u4"]]}, {"g": "B. Proses kerja (10 item)", "t": [[5, "Merangkai dan memeriksa nyala lampu jauh", "Siswa merangkai dan memeriksa nyala lampu jauh; standar: Menyala normal.", "u5"], [6, "Merangkai dan memeriksa nyala lampu dekat", "Siswa merangkai dan memeriksa nyala lampu dekat; standar: Menyala normal.", "u6"], [7, "Memeriksa kondisi bohlam dan soket lampu kepala", "Siswa memeriksa kondisi bohlam dan soket lampu kepala; standar: Daya bohlam sesuai buku manual; soket tidak meleleh/kotor.", "u7"], [8, "Merangkai dan memeriksa nyala dan kedipan lampu sein kanan", "Siswa merangkai dan memeriksa nyala dan kedipan lampu sein kanan; standar: Menyala dan berkedip normal.", "u8"], [9, "Merangkai dan memeriksa nyala dan kedipan lampu sein kiri", "Siswa merangkai dan memeriksa nyala dan kedipan lampu sein kiri; standar: Menyala dan berkedip normal.", "u9"], [10, "Memeriksa kondisi flasher", "Siswa memeriksa kondisi flasher; standar: Berkedip teratur.", "u10"], [11, "Memeriksa kondisi sakelar sein", "Siswa memeriksa kondisi sakelar sein; standar: Berfungsi kanan, kiri, dan netral.", "u11"], [12, "Memeriksa sakelar starter", "Siswa memeriksa sakelar starter; standar: Ada kontinuitas saat ditekan.", "u12"], [13, "Memeriksa relay starter", "Siswa memeriksa relay starter; standar: Kerja relay sesuai buku manual.", "u13"], [14, "Merangkai dan memeriksa kerja motor starter", "Siswa merangkai dan memeriksa kerja motor starter; standar: Berputar normal, tidak lemah.", "u14"]]}, {"g": "C. K3 dan lingkungan", "t": [[15, "Menerapkan K3 selama bekerja", "", "u15"], [16, "Menangani oli bekas dan limbah dengan benar", "", "u16"], [17, "Merapikan dan membersihkan area kerja serta alat setelah selesai", "", "u17"]]}, {"g": "D. Hasil dan waktu", "t": [[18, "Menyelesaikan pekerjaan dalam 20 menit", "", "u18"], [19, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", "", "u19"], [20, "Menarik kesimpulan sesuai standar/spesifikasi", "", "u20"]]}]}],lb:{}
};
/* Lembar kelas X: Kegiatan 1 LKPD Arus, Tegangan, dan Hambatan (pengukuran tegangan baterai tanpa beban), tingkat X, 10 menit */
OBU.lembar.push({k:'tegangan',tk:'X',waktu:'10 Menit',nama:'Observasi X-1 · Tegangan Baterai (Kelas X)',judul:'Pengukuran Tegangan Baterai Tanpa Beban',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung); perhiasan dilepas',''],
  [2,'Memastikan kontak kunci OFF, mesin mati, dan tidak ada benda logam di atas baterai',''],
  [3,'Memeriksa multimeter dan kabel ukur; selector VDC pada rentang di atas 12 V; probe merah di jack V, hitam di COM','Kabel utuh, selector dan jack benar sebelum probe disentuhkan.']]},
 {g:'B. Proses kerja',t:[
  [4,'Memasang probe merah ke kutub positif dan probe hitam ke kutub negatif baterai','Voltmeter dipasang paralel; tidak ada probe yang menyentuh kedua kutub sekaligus.'],
  [5,'Mengukur tegangan baterai tanpa beban sebanyak 3 kali','Bacaan diambil apa adanya pada tiga pengukuran.'],
  [6,'Mencatat bacaan dan menghitung rata-rata (2 desimal)','Satuan volt dicantumkan.'],
  [7,'Membandingkan rata-rata dengan standar manual servis atau penguji, lalu memutuskan Sesuai atau Tidak sesuai','Standar dari manual servis, bukan dugaan.']]},
 {g:'C. Penutup',t:[
  [8,'Mengembalikan selector multimeter ke OFF, menggulung kabel, dan merapikan area kerja (5R)',''],
  [9,'Melaporkan hasil dan tindak lanjut (mis. baterai lemah perlu diisi atau diganti)','']]}
]});
/* Lembar kelas XI: Pemeriksaan Komponen Sistem CVT (Honda Beat Pop), tingkat XI, 30 menit. Angka acuan sama dengan UKK-2 dan LKPD XI-3. */
OBU.lembar.push({k:'cvt11',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-1 · Komponen Sistem CVT (Kelas XI)',judul:'Pemeriksaan Komponen Sistem CVT',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (SST, jangka sorong, timbangan, kunci torsi)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Jangka sorong menunjuk nol saat rahang menutup; timbangan menunjuk nol.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah/dudukan), engine mati dan dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Melepas cover dan komponen CVT','Siswa melepas cover dan komponen CVT sesuai urutan buku manual, memakai SST untuk pegas puli sekunder, tanpa merusak komponen.'],
  [6,'V-belt (lebar dan keausan)','Siswa memeriksa kondisi V-belt (retak, gosong, berminyak), mengukur lebarnya di beberapa titik, dan memakai nilai terkecil terhadap batas servis 17,5 mm (standar 18,5 mm).'],
  [7,'Roller weight (diameter dan keausan)','Siswa mengukur diameter roller 17,92–18,08 mm (batas servis 17,3 mm), menimbang bobot 15 g, dan membandingkan keenam roller.'],
  [8,'Weight set clutch (kanvas dan pegas)','Siswa mengukur tebal kanvas terhadap batas servis 2,0 mm dan memastikan pegas tidak patah atau lemah.'],
  [9,'Puli primer','Siswa memeriksa bidang puli tidak bergelombang atau tergores, serta boss dan bushing dalam batas servis sesuai buku manual.'],
  [10,'Puli sekunder','Siswa memeriksa bidang puli tidak bergelombang atau tergores, serta boss, bushing, dan alur luncur dalam batas servis sesuai buku manual.'],
  [11,'Mangkok kopling CVT (diameter dalam dan keausan)','Siswa mengukur diameter dalam mangkok kopling 112,0–112,2 mm dan memastikannya di bawah batas servis 112,5 mm.'],
  [12,'Per CVT (panjang bebas dan kekenduran)','Siswa mengukur panjang bebas per CVT 127,5 mm dan memastikannya di atas batas servis 124,7 mm.'],
  [13,'Memasang komponen CVT','Siswa memasang kembali komponen CVT sesuai urutan buku manual dan mengencangkan mur dengan kunci torsi sesuai manual.'],
  [14,'Memutuskan kondisi komponen dan tindak lanjut','Siswa memutuskan Layak pakai atau Ganti untuk tiap komponen menurut batas servis, menyebut alasannya, dan menyarankan penggantian roller dan kanvas satu set bila perlu.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (SST dipakai, tangan jauh dari bagian berputar)',''],
  [16,'Menangani oli bekas dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Lembar kelas XI: Pemeriksaan Celah Klep (Honda Supra Fit), tingkat XI, 30 menit. Angka acuan sama dengan UKK-XI-2. */
OBU.lembar.push({k:'klep11a',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-2 · Celah Klep Honda Supra Fit (Kelas XI)',judul:'Pemeriksaan Celah Klep',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (feeler gauge, kunci penyetel, kunci torsi, paking/O-ring cadangan)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Bilah feeler gauge lurus, tidak berkarat, dan ukuran terbaca jelas.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah), kontak OFF, transmisi netral, mesin dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Persiapan pemeriksaan: memastikan mesin dingin dan mengidentifikasi tipe motor','Siswa memastikan mesin dingin (sama dengan suhu ruang) dan mengacu ke buku manual Honda Supra Fit.'],
  [6,'Membuka tutup kepala silinder dan tutup lubang pemeriksaan','Siswa membuka tutup dengan urutan yang benar, mengelompokkan baut, dan memeriksa paking atau O-ring.'],
  [7,'Menempatkan piston di TMA langkah kompresi','Siswa memutar rotor sampai tanda T segaris tanda index dan tanda noken as sesuai buku manual, dan memastikan kedua rocker arm longgar (langkah kompresi).'],
  [8,'Mengukur celah klep IN','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,05 ± 0,02 mm (batas 0,03–0,07 mm).'],
  [9,'Mengukur celah klep EX','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,05 ± 0,02 mm (batas 0,03–0,07 mm).'],
  [10,'Menyetel celah klep bila di luar standar','Siswa mengendurkan locknut, memutar adjuster hingga feeler gauge sedikit tertahan, menahan adjuster saat locknut dikencangkan.'],
  [11,'Memeriksa ulang celah klep setelah locknut dikencangkan','Siswa mengukur ulang IN dan EX dan memastikan keduanya 0,03–0,07 mm.'],
  [12,'Memeriksa kondisi rocker arm, adjuster, dan ujung batang klep','Siswa memeriksa keausan, goresan, ulir adjuster, dan kebocoran oli.'],
  [13,'Memasang kembali tutup dan komponen','Siswa memasang paking atau O-ring, mengencangkan baut bersilang sesuai torsi buku manual, dan tidak ada komponen tertinggal.'],
  [14,'Memutuskan kondisi celah klep dan tindak lanjut','Siswa memutuskan Sesuai atau Tidak sesuai untuk tiap klep, menyebut tindakan dan alasannya.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (mesin dingin, tangan jauh dari bagian panas dan berputar)',''],
  [16,'Menangani oli bekas, kain kotor, dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Lembar kelas XI: Pemeriksaan Celah Klep (Suzuki Smash), tingkat XI, 30 menit. Angka acuan sama dengan UKK-XI-3. */
OBU.lembar.push({k:'klep11b',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-3 · Celah Klep Suzuki Smash (Kelas XI)',judul:'Pemeriksaan Celah Klep',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (feeler gauge, kunci penyetel, kunci torsi, paking/O-ring cadangan)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Bilah feeler gauge lurus, tidak berkarat, dan ukuran terbaca jelas.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah), kontak OFF, transmisi netral, mesin dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Persiapan pemeriksaan: memastikan mesin dingin dan mengidentifikasi tipe motor','Siswa memastikan mesin dingin (sama dengan suhu ruang) dan mengacu ke buku manual Suzuki Smash.'],
  [6,'Membuka tutup kepala silinder dan tutup lubang pemeriksaan','Siswa membuka tutup dengan urutan yang benar, mengelompokkan baut, dan memeriksa paking atau O-ring.'],
  [7,'Menempatkan piston di TMA langkah kompresi','Siswa memutar rotor sampai tanda T segaris tanda index dan tanda noken as sesuai buku manual, dan memastikan kedua rocker arm longgar (langkah kompresi).'],
  [8,'Mengukur celah klep IN','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,07 mm ± 0,02 mm (verifikasi buku manual Suzuki) (batas 0,05–0,09 mm).'],
  [9,'Mengukur celah klep EX','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,07 mm ± 0,02 mm (verifikasi buku manual Suzuki) (batas 0,05–0,09 mm).'],
  [10,'Menyetel celah klep bila di luar standar','Siswa mengendurkan locknut, memutar adjuster hingga feeler gauge sedikit tertahan, menahan adjuster saat locknut dikencangkan.'],
  [11,'Memeriksa ulang celah klep setelah locknut dikencangkan','Siswa mengukur ulang IN dan EX dan memastikan keduanya 0,05–0,09 mm.'],
  [12,'Memeriksa kondisi rocker arm, adjuster, dan ujung batang klep','Siswa memeriksa keausan, goresan, ulir adjuster, dan kebocoran oli.'],
  [13,'Memasang kembali tutup dan komponen','Siswa memasang paking atau O-ring, mengencangkan baut bersilang sesuai torsi buku manual, dan tidak ada komponen tertinggal.'],
  [14,'Memutuskan kondisi celah klep dan tindak lanjut','Siswa memutuskan Sesuai atau Tidak sesuai untuk tiap klep, menyebut tindakan dan alasannya.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (mesin dingin, tangan jauh dari bagian panas dan berputar)',''],
  [16,'Menangani oli bekas, kain kotor, dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Registri lembar: tiap lembar punya judul tugas, grup butir, dan daftar datar sendiri. Lembar lama (tanpa payload.lembar) = 'vario'. */
/* Aspek punya ID tetap (t[3], bila ada; bawaan = 'u'+nomor) supaya nilai observasi lama tidak bergeser saat urutan atau nomor aspek diubah di editor (js/observasi-editor.js). */
function obuBangun(L){
 L.tk=L.tk||'XII';
 L.grup=L.g.map(function(g){return {g:g.g,items:g.t.map(function(t){return {id:t[3]||'u'+t[0],no:t[0],t:t[1],d:t[2]}})}});
 L.flat=[];L.grup.forEach(function(g){g.items.forEach(function(i){i.g=g.g;L.flat.push(i)})});
 OBU.lb[L.k]=L;return L;
}
OBU.lembar.forEach(function(L){
 obuBangun(L);
});
function obuLb(k){return OBU.lb[k]||OBU.lb.vario}
function obuKey(r){var p=obsPay(r);return p.lembar&&OBU.lb[p.lembar]?p.lembar:'vario'}
var OU={mode:'list',d:null,ds:null,view:null,q:'',lembar:'vario',kel:'',rb:'',rk:'',rs:''};
ICO['observasi-ukk']=ICO.observasi;

/* Observasi bertipe 'ukk' tidak boleh muncul di daftar Observasi guru (obsTipe lama menganggap semua selain 'siswa' sebagai guru) */
obsTipe=function(r){return r&&r.tipe==='ukk'?'ukk':(r&&r.tipe==='siswa'?'siswa':'guru')};

/* Kriteria kesimpulan akhir dan nilai konversi: 91-100 Sangat Kompeten, 75-90 Kompeten, 61-74 Cukup Kompeten, di bawah 61 Belum Kompeten. */
/* Batas bawah Cukup Kompeten, Kompeten, dan Sangat Kompeten. Bawaan 61, 75, 91; admin dapat mengubahnya di Kelola lembar > Kriteria penilaian (js/observasi-editor.js). */
var OBU_KRI0=[61,75,91],OBU_KRI=OBU_KRI0.slice();
function obuKat(n,kr){n=+n||0;kr=kr||OBU_KRI;return n>=kr[2]?'Sangat Kompeten':n>=kr[1]?'Kompeten':n>=kr[0]?'Cukup Kompeten':'Belum Kompeten'}
function obuPill(k){return k==='Sangat Kompeten'?'ok sk':k==='Kompeten'?'ok':k==='Cukup Kompeten'?'warn':'bad'}
/* Skala per aspek: 1 Belum Kompeten (<61), 2 Cukup Kompeten (61-74), 3 Kompeten (75-90), 4 Sangat Kompeten (91-100).
   Penguji memilih skala lalu mengisi nilai dalam rentangnya. Nilai akhir = jumlah nilai semua aspek / N. Payload v:2 (nilai + lvl). Data lama (tanpa v) = Kompeten/Belum Kompeten. */
var OBU_LVL=[null,{k:'Belum Kompeten',min:0,max:60,ket:'<61'},{k:'Cukup Kompeten',min:61,max:74,ket:'61-74'},{k:'Kompeten',min:75,max:90,ket:'75-90'},{k:'Sangat Kompeten',min:91,max:100,ket:'91-100'}];
function obuRange(l,kr){if(!kr)return OBU_LVL[l];var r=[null,{min:0,max:kr[0]-1},{min:kr[0],max:kr[1]-1},{min:kr[1],max:kr[2]-1},{min:kr[2],max:100}];return r[l]||null}
/* Mengembalikan pesan galat, atau '' bila tiga batas sah (bilangan bulat, 1 <= a < b < c <= 100). */
function obuKriOk(b){
 if(!Array.isArray(b)||b.length!==3)return 'Isi ketiga batas.';
 for(var i=0;i<3;i++)if(typeof b[i]!=='number'||!isFinite(b[i])||b[i]!==Math.floor(b[i]))return 'Batas harus bilangan bulat.';
 if(b[0]<1)return 'Batas Cukup Kompeten minimal 1.';
 if(!(b[0]<b[1]&&b[1]<b[2]))return 'Urutan batas harus naik: Cukup < Kompeten < Sangat Kompeten.';
 if(b[2]>100)return 'Batas Sangat Kompeten maksimal 100.';
 return '';
}
/* Pasang batas ke OBU_LVL (diubah di tempat agar semua rujukan ikut). */
function obuKriSet(b){
 if(obuKriOk(b))b=OBU_KRI0;
 OBU_KRI=b.slice();
 OBU_LVL[1]={k:'Belum Kompeten',min:0,max:b[0]-1,ket:'<'+b[0]};
 OBU_LVL[2]={k:'Cukup Kompeten',min:b[0],max:b[1]-1,ket:b[0]+'-'+(b[1]-1)};
 OBU_LVL[3]={k:'Kompeten',min:b[1],max:b[2]-1,ket:b[1]+'-'+(b[2]-1)};
 OBU_LVL[4]={k:'Sangat Kompeten',min:b[2],max:100,ket:b[2]+'-100'};
}
/* mode 0: "Belum Kompeten (<61) | Cukup ..."; mode 1: bernomor skala untuk layar (HTML). */
function obuKriTeks(mode){
 return [1,2,3,4].map(function(i){var L=OBU_LVL[i];return (mode?i+' ':'')+L.k+' ('+(i===1&&mode?'&lt;'+OBU_KRI[0]:L.ket)+')'}).join(mode?', ':' | ');
}
function obuKriKes(){return OBU_KRI[2]+'-100 Sangat Kompeten, '+OBU_KRI[1]+'-'+(OBU_KRI[2]-1)+' Kompeten, '+OBU_KRI[0]+'-'+(OBU_KRI[1]-1)+' Cukup Kompeten, di bawah '+OBU_KRI[0]+' Belum Kompeten'}
/* Ringkasan kriteria penilaian untuk penguji, tepat di bawah tombol pindai. */
function obuKriRingkas(){
 try{return '<div class="obu-kri" aria-label="Kriteria penilaian"><b>Kriteria penilaian</b><div class="obu-kri-g">'+[1,2,3,4].map(function(i){var L=OBU_LVL[i];return '<span class="obu-kri-c k'+i+'"><i>'+i+'</i><span>'+esc(L.k)+'<small>'+(i===1?'< '+OBU_KRI[0]:esc(L.ket))+'</small></span></span>'}).join('')+'</div></div>'}catch(e){return ''}
}
function obuValid(l,v,kr){var L=obuRange(l,kr);return !!L&&typeof v==='number'&&isFinite(v)&&v===Math.floor(v)&&v>=L.min&&v<=L.max}
function obuKet(l){var L=OBU_LVL[l];return L?L.k+': '+L.ket:'Pilih 1-4 sesuai kriteria'}
function obuHitung(src,lk){
 var F=obuLb(lk).flat,n=F.length,done=0,sum=0,kom=0,nl=(src&&src.nilai)||{},lv=(src&&src.lvl)||{},v2=!!src&&src.v===2;
 /* Rentang aspek memakai kriteria saat observasi disimpan (payload.kr; tanpa kr = bawaan 61/75/91). Draf form (punya `sel`) memakai kriteria berlaku. */
 var kr=v2?(src.kr||(src.sel!==undefined?null:OBU_KRI0)):null;
 F.forEach(function(i){var v=nl[i.id];
  if(v2){if(obuValid(lv[i.id],v,kr)){done++;sum+=v}}
  else if(v===1||v===0){done++;if(v===1)kom++}
 });
 var nilai=v2?(done?Math.round(sum/n):0):Math.round(kom/n*100),hasil=obuKat(nilai);
 return {n:n,done:done,sum:sum,kom:kom,belum:done-kom,nilai:nilai,ok:nilai>=75,hasil:hasil,v2:v2};
}
function obuVisible(){
 var L=schObsList(S.observasi||[]).filter(function(r){return r.tipe==='ukk'&&akunTampilNama(r.guru)&&(can('observasi-semua')||(!!S.user&&r.pengamatId===S.user.id))});
 return L.sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||b.ts-a.ts});
}
/* Rombel/Kelas: memakai rombel aktif dari Administrasi Akademik (abPilihan); tanpa rombel, jatuh ke Kelas X, XI, XII */
function obuRbOpsi(){
 try{if(typeof abPilihan==='function'){var o=abPilihan();if(o&&o.length)return o}}catch(e){}
 return Object.keys(KELAS).map(function(t){return {key:'k'+t,nama:'Kelas '+t,tingkat:t,kelas:t}})}
function obuRbPilih(){var o=obuRbOpsi().filter(function(x){return x.key===OU.rb})[0];return o||null}
function obuTingkat(op){var t=op&&(op.kelas||op.tingkat);return t&&KELAS[t]?t:''}
function obuDalamRb(r,op){
 if(!op)return true;
 var t=obuTingkat(op);
 /* nama yang diketik manual tidak punya akun (guruId kosong): ikut rombel setingkat, jangan disembunyikan */
 if(op.ids)return (!r.guruId||op.ids.indexOf(r.guruId)>-1)&&(!t||r.kelas===t);
 if(op.tanpa)return !(op.used&&op.used[r.guruId]);
 return !t||r.kelas===t}
function obuLembarTampil(){
 var t=obuTingkat(obuRbPilih()),a=t?OBU.lembar.filter(function(L){return L.tk===t}):OBU.lembar;
 a=a.length?a:OBU.lembar;
 var b=a.filter(function(L){return !!uoUnit(L.k,'')||obuVisible().some(function(r){return obuKey(r)===L.k})});
 return b.length?b:a}
/* Nilai awal lembar XII (11 Des 2026): A. Persiapan dan C. K3 dan lingkungan = 85 (Kompeten), aspek lain = 61 (Cukup Kompeten).
   Penguji tinggal mengubah aspek yang beda. Skala (1-4) dicari dari nilai menurut kriteria berlaku. Lembar kelas X dan XI tetap kosong. */
var OBU_AWAL={AC:85,lain:61};
function obuAwal(lk){
 var L=obuLb(lk),o={lvl:{},nilai:{}};if(!L||L.tk!=='XII')return o;
 L.grup.forEach(function(g){
  var nm=String(g.g||''),ac=/^\s*[AC]\s*[.)\-:]/i.test(nm)||/persiapan|k3/i.test(nm),v=ac?OBU_AWAL.AC:OBU_AWAL.lain,l=0;
  for(var k=1;k<=4;k++){if(obuValid(k,v)){l=k;break}}
  if(!l)return;
  g.items.forEach(function(i){o.lvl[i.id]=l;o.nilai[i.id]=v});
 });
 return o;
}
function obuIsiAwal(d){var a=obuAwal(d.lembar);d.lvl=a.lvl;d.nilai=a.nilai;d.cat={};return d}
function obuBaru(){return {id:'',lembar:OU.lembar,sel:'',nama:'',nis:'',kelas:obuTingkat(obuRbPilih())||(KELAS.XII?'XII':Object.keys(KELAS)[0]),tanggal:ymd(Date.now()),penguji:(S.user&&S.user.nama)||'',v:2,nilai:{},lvl:{},cat:{},catatan:'',ttd:''}}
function obuBaruIsi(){return obuIsiAwal(obuBaru())}
function obuDraftDari(r){
 var p=obsPay(r),sel=(r.guruId&&S.users.some(function(u){return u.id===r.guruId}))?r.guruId:'__lain';
 return {id:r.id,lembar:obuKey(r),sel:sel,nama:sel==='__lain'?r.guru:'',nis:p.nis||'',kelas:r.kelas||Object.keys(KELAS)[0],tanggal:r.tanggal||ymd(Date.now()),penguji:p.penguji||r.pengamat||'',v:2,lama:p.v!==2,krLama:p.v===2&&(p.kr||OBU_KRI0).join()!==OBU_KRI.join(),nilai:p.v===2?p.nilai:{},lvl:p.v===2?(p.lvl||{}):{},cat:p.cat,catatan:p.catatan||'',ttd:p.ttd||''};
}

/* ---- Tampilan ---- */
function viewObservasiUkk(){
 obuDrafPulih();
 if(OU.mode==='form'&&OU.d)return obuFormView();
 if(OU.mode==='view'&&OU.view)return obuDetailView();
 if(OU.mode==='rekap')return obuRekapView();
 return obuListView();
}
function obuInfoCard(lk){
 var m=uoMeta(lk,'');
 return '<div class="card"><span class="label">Judul tugas</span><b>'+esc(m.judul)+'</b><div class="note">'+esc(m.satuan)+' · '+esc(m.konsentrasi)+' · Kode '+esc(m.kode)+' · Alokasi waktu '+esc(m.waktu)+' · Tahun pelajaran '+esc(m.tahun)+'</div><div class="note">'+esc(uoKet(m.job))+'</div></div>';
}
/* Daftar digambar React-TS (js/observasi-react.js, ObservasiReact.ukk, dimuat malas lewat muatMalas). HTML lama tetap menjadi isi awal dan cadangan:
   bila bundel belum terdaftar, belum dimuat, gagal dimuat, atau bundel lama tanpa `ukk`, tampilan lama yang dipakai. Izin ubah berasal dari obsBoleh yang berlaku
   (js/peran-ukk.js menggantinya untuk Pengawas), bukan dihitung ulang di React; nama lembar dan kriteria berasal dari data lembar di berkas ini. */
function obuReactData(){
 var lihat=typeof isLihat==='function'&&isLihat(),pg=typeof actRole==='function'&&actRole()==='pengawassek';
 var rbOp=obuRbPilih(),L=obuVisible().filter(function(r){return obuDalamRb(r,rbOp)}),nm={};
 L.forEach(function(r){nm[r.id]=obuLb(obuKey(r)).nama});
 return {daftar:L,q:OU.q,semua:!!can('observasi-semua'),bolehUbah:L.filter(function(r){return obsBoleh(r)}).map(function(r){return r.id}),namaLembar:nm,kriteria:OBU_KRI.slice(),ajakBaru:!(lihat&&!(pg&&S.tab==='observasi'))};
}
function obuReactDaftar(){
 var pasang=function(){
  var s=document.getElementById('obu-statistik'),k=document.getElementById('obu-daftar');
  if(s&&k&&OU.mode==='list'&&window.ObservasiReact&&window.ObservasiReact.ukk)window.ObservasiReact.ukk(s,k,obuReactData(),window.lihatTandai);
 };
 if(!document.getElementById('obu-daftar'))return;
 if(window.ObservasiReact&&window.ObservasiReact.ukk){pasang();return}
 if(typeof muatMalas!=='function'||typeof MALAS_PETA==='undefined'||!MALAS_PETA['js/observasi-react.js'])return;
 muatMalas('js/observasi-react.js').then(pasang,function(){});
}
function obuListView(){
 setTimeout(obuReactDaftar,0);
 if(typeof akLoad==='function'&&typeof AKD!=='undefined'&&!AKD.loaded&&!OU._ak){OU._ak=1;try{akLoad().then(function(){if(S.tab==='observasi-ukk'&&OU.mode==='list')render()})}catch(e){}}
 var rbAll=obuRbOpsi();if(!OU.rb&&rbAll.length===1)OU.rb=rbAll[0].key;
 var lbTampil=obuLembarTampil(),rbOp=obuRbPilih();if(!lbTampil.some(function(x){return x.k===OU.lembar}))OU.lembar=lbTampil[0].k;
 var L=obuVisible().filter(function(r){return obuDalamRb(r,rbOp)}),q=OU.q.toLowerCase(),admin=can('observasi-semua');
 var F=L.filter(function(r){return !q||(r.guru+' '+r.kelas+' '+(r.pengamat||'')).toLowerCase().indexOf(q)>-1});
 var kom=L.filter(function(r){return (+r.skor||0)>=75}).length;
 var avg=L.length?Math.round(L.reduce(function(t,r){return t+(+r.skor||0)},0)/L.length):0;
 var cards=F.map(function(r){
  var kt=obuKat(r.skor);
  return '<article class="card job"><div class="row sb"><h3 class="grow">'+esc(r.guru)+'</h3><span class="pill '+obuPill(kt)+'">'+esc(kt)+'</span></div>'+
   '<div class="meta"><span>Kelas '+esc(r.kelas)+'</span><span>'+esc(obsTgl(r.tanggal))+'</span></div><div class="note">'+esc(obuLb(obuKey(r)).nama)+'</div>'+
   '<div class="row sb"><span class="note">'+(admin?'Penguji: '+esc(r.pengamat||'-'):'Observasi saya')+'</span><span class="mono" style="font-weight:600">Nilai '+(+r.skor||0)+'</span></div>'+
   '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obu-view" data-v="'+esc(r.id)+'">Lihat</button><button type="button" class="btn small" data-act="obu-pdf" data-v="'+esc(r.id)+'">PDF</button>'+
   (obsBoleh(r)?'<button type="button" class="btn small" data-act="obu-edit" data-v="'+esc(r.id)+'">Ubah</button><button type="button" class="btn small danger" data-act="obu-del" data-v="'+esc(r.id)+'">Hapus</button>':'')+'</div></article>';
 }).join('');
 var RBH=(rbAll.length===1&&rbOp?'<div class="note obu-rb1">Rombel: <b>'+esc(rbOp.nama)+'</b></div>':'<label class="f">Rombel / Kelas<select id="oburb"><option value="">Pilih rombel / kelas dulu</option>'+obuRbOpsi().map(function(o){return '<option value="'+esc(o.key)+'"'+(OU.rb===o.key?' selected':'')+'>'+esc(o.nama)+(o.tingkat&&o.tingkat!=='-'&&o.nama!=='Kelas '+o.tingkat?' · Kelas '+esc(o.tingkat):'')+'</option>'}).join('')+'</select></label>');
 return '<div class="row sb"><div><h2>Observasi UKK</h2><p class="note">Lembar observasi praktik uji kompetensi keahlian. '+(typeof isLihat==='function'&&isLihat()?'Peran Anda hanya melihat lembar dan hasilnya.':'Hanya untuk Admin dan Guru.')+'</p></div>'+'</div>'+obuPendingBar()+obuKriRingkas()+RBH+(!rbOp?'<p class="note">Pilih rombel / kelas terlebih dahulu untuk melihat lembar dan membuat observasi.</p>':'<div class="obu-aksi"><button type="button" class="btn primary" data-act="obu-new">+ Observasi baru</button></div>')+
  (rbOp?
  '<div class="stats" id="obu-statistik"><div class="card"><span class="label">Observasi</span><b class="mono">'+L.length+'</b></div><div class="card"><span class="label">Kompeten ke atas</span><b class="mono">'+kom+'</b></div><div class="card"><span class="label">Rata-rata</span><b class="mono">'+avg+'</b></div></div>'+
  '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><details class="obu-exp"><summary class="btn small">Lembar kosong</summary><div class="obu-exp-menu"><button type="button" class="btn small" data-act="obu-kosong" data-v="satu">Lembar ini (PDF)</button>'+(lbTampil.length>1?'<button type="button" class="btn small" data-act="obu-kosong" data-v="semua">Semua lembar tingkat ini (PDF)</button>':'')+'</div></details>'+(L.length?'<button type="button" class="btn small" data-act="obu-rekap">Rekap nilai</button><details class="obu-exp"><summary class="btn small">Ekspor</summary><div class="obu-exp-menu"><button type="button" class="btn small" data-act="obu-rekapxls">Rekap nilai (Excel)</button><button type="button" class="btn small" data-act="obu-xls">Rincian aspek (Excel)</button></div></details>':'')+'</div>'+
  (L.length>3?'<label class="f">Cari<input id="obuq" type="search" value="'+esc(OU.q)+'" placeholder="Nama siswa, kelas, penguji"></label>':'')+
  '<div class="jobs" id="obu-daftar">'+(cards||'<div class="card"><p class="muted">'+(L.length?'Tidak ada observasi yang cocok.':obsKosong())+'</p></div>')+'</div>':'')+
  '<p class="note">'+obsCatatan(admin)+' '+(Cloud.on?'Data tersinkron ke Appwrite.':'Data tersimpan di peramban ini.')+'</p>';
}
function obuItemHtml(it,d){
 /* ramping (11 Des 2026): skala 1-4 dan kolom nilai satu baris, keterangan rentang di bawahnya, Catatan dilipat (terbuka bila sudah terisi) */
 var l=d.lvl[it.id]||0,v=d.nilai[it.id],L=OBU_LVL[l],bad=!!l&&v!==undefined&&!obuValid(l,v),cat=d.cat[it.id]||'';
 return '<div class="item obu-item" id="obi-'+it.id+'" data-s="'+(l||'')+'"><div class="t" style="display:block"><b>'+it.no+'. '+esc(it.t)+'</b>'+(it.d?'<div class="note obu-hint">'+esc(it.d)+'</div>':'')+'</div>'+
  '<div class="obu-baris"><div class="seg rate" role="group" aria-label="Skor butir '+it.no+'">'+[1,2,3,4].map(function(k){return '<button type="button" data-act="obu-set" data-id="'+it.id+'" data-v="'+k+'" aria-pressed="'+(l===k)+'" title="'+OBU_LVL[k].k+'">'+k+'</button>'}).join('')+'</div>'+
  '<input class="obu-nil" type="number" inputmode="numeric" enterkeyhint="go" step="1" data-id="'+it.id+'" aria-label="Nilai butir '+it.no+'" '+(l?'min="'+L.min+'" max="'+L.max+'" placeholder="'+L.min+'-'+L.max+'"':'placeholder="Nilai" disabled')+' value="'+(v===undefined?'':esc(v))+'" aria-invalid="'+bad+'"></div>'+
  '<div class="note obu-ket'+(bad?' bad':'')+'">'+esc(obuKet(l))+'</div>'+
  '<details class="obu-catd"'+(cat?' open':'')+'><summary>Catatan</summary><input class="obu-cat" data-id="'+it.id+'" maxlength="300" placeholder="Keterangan (opsional)" value="'+esc(cat)+'"></details></div>';
}
/* ---- Beberapa observasi bersamaan: sampai OBU_MAX draf, beda siswa dan/atau beda job ----
   OU.ds = daftar draf; OU.d selalu menunjuk draf aktif. Tiap draf disimpan sendiri. Berlaku untuk semua peran pengisi. */
var OBU_MAX=4;
function obuGanda(){try{return !(typeof isLihat==='function'&&isLihat())}catch(e){return false}}
function obuSlotAktif(){return OU.ds?OU.ds.indexOf(OU.d):0}
function obuNamaSlot(d,i){
 var n='';if(d.sel==='__lain')n=String(d.nama||'').trim();else if(d.sel){var u=S.users.find(function(x){return x.id===d.sel});if(u)n=u.nama}
 return n||('Siswa '+(i+1))}
function obuSlotBar(){
 if(!obuGanda()||!OU.ds||OU.d.id)return '';
 var tab=OU.ds.map(function(d,i){
  var h=obuHitung(d,d.lembar),on=OU.d===d;
  return '<button type="button" role="tab" aria-selected="'+on+'" aria-pressed="'+on+'" data-act="obu-slot" data-v="'+i+'"><b>'+esc(obuNamaSlot(d,i))+'</b><span class="note">'+esc(obuLb(d.lembar).nama.split(' · ')[0])+' · '+h.done+'/'+h.n+'</span></button>'}).join('');
 var tambah=OU.ds.length<OBU_MAX?'<div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small" data-act="obu-slot" data-v="siswa">+ Siswa lain</button><button type="button" class="btn small" data-act="obu-slot" data-v="job">+ Job lain (siswa ini)</button></div>':'';
 var scan=typeof abKamera==='function'?'<button type="button" class="btn small obu-scan" data-act="obu-scan" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;margin:6px 0">'+(typeof svg==='function'&&ICO.barcode?svg(ICO.barcode,18):'')+'Scan barcode siswa</button>':'';
 return '<div class="seg obu-slot" role="tablist" aria-label="Observasi bersamaan">'+tab+'</div>'+scan+tambah;
}
/* draf baru: lembar yang belum dipakai didahulukan; "job" membawa siswa yang sedang dibuka */
function obuTambah(jenis){
 if(OU.ds.length>=OBU_MAX)return false;
 var cur=OU.d;
 if(jenis==='job'&&!cur.sel){toast('Pilih siswa dulu');return false}
 var pakai=OU.ds.filter(function(x){return jenis!=='job'||(x.sel===cur.sel&&x.nama===cur.nama)}).map(function(x){return x.lembar});
 var sisa=obuLembarTampil().map(function(x){return x.k}).filter(function(k){return pakai.indexOf(k)<0})[0];
 if(jenis==='job'&&!sisa){toast('Semua job sudah dibuka untuk siswa ini');return false}
 var d=obuBaru();d.lembar=sisa||cur.lembar;obuIsiAwal(d);d.kelas=cur.kelas;d.tanggal=cur.tanggal;
 if(jenis==='job'){d.sel=cur.sel;d.nama=cur.nama;d.nis=cur.nis}
 OU.ds.push(d);OU.d=d;return true;
}
function obuLembarPilih(d){
 if(!obuGanda()||d.id)return '';
 return '<label class="f">Lembar / pekerjaan<select data-obu="lembar">'+obuLembarTampil().map(function(x){return '<option value="'+esc(x.k)+'"'+(d.lembar===x.k?' selected':'')+'>'+esc(x.nama)+'</option>'}).join('')+'</select></label>';
}
/* setelah simpan atau batal: lanjut ke draf lain bila ada isinya, selain itu ke daftar */
function obuLanjut(){
 var i=OU.ds?OU.ds.indexOf(OU.d):-1;
 if(i>-1)OU.ds.splice(i,1);
 if(OU.ds&&OU.ds.length){OU.d=OU.ds[Math.min(Math.max(i,0),OU.ds.length-1)];OU.mode='form';return true}
 OU.d=null;OU.ds=null;OU.mode='list';return false;
}
/* ---- Scan barcode siswa: kartu barcode dari menu Absensi (js/absensi.js) mengisi siswa, NIS, dan kelas ---- */
function obuScanProses(raw){
 var sid=abUrai(raw),G=function(ok,m,sl,dup){return {ok:ok,msg:m,selesai:!!sl,dup:!!dup}};
 if(!sid)return G(false,'Bukan barcode siswa TBSM');
 var u=S.users.filter(function(x){return x.id===sid})[0];
 if(!u)return G(false,'Siswa tidak ada di daftar akun');
 if(!hasRole(u,'siswa')||!schAkunOk(u))return G(false,u.nama+': bukan siswa sekolah ini');
 if(u.aktif===false)return G(false,u.nama+': akun nonaktif');
 var cur=OU.d;if(!cur||!OU.ds)return G(false,'Form observasi tidak aktif');
 if(cur.sel===u.id)return G(true,u.nama+' sudah dipilih',true,true);
 var ada=OU.ds.filter(function(x){return x!==cur&&x.sel===u.id})[0];
 if(ada){OU.d=ada;return G(true,u.nama+' sudah ada di observasi ini, dibuka',true,true)}
 var terisi=(cur.sel&&cur.sel!=='__lain')||String(cur.nama||'').trim(),t=cur;
 if(terisi){
  if(cur.id)return G(false,'Observasi yang sedang diubah tidak bisa ganti siswa');
  if(!obuGanda()||!obuTambah('siswa'))return G(false,'Slot siswa penuh (maks '+OBU_MAX+')');
  t=OU.d;
 }
 t.sel=u.id;t.nama='';
 if(u.kelas&&KELAS[u.kelas])t.kelas=u.kelas;
 var nn='';try{nn=typeof akNis==='function'?akNis(u):''}catch(er){}
 t.nis=nn||'';
 return G(true,u.nama+(nn?' · NIS '+nn:'')+' dipilih',true);
}
function obuScanSiswa(){abKamera({judul:'Scan barcode siswa',sub:'Observasi UKK',pesan:'Arahkan kamera ke kartu barcode siswa',kait:obuScanProses})}
/* true bila siswa sudah punya observasi (nilai) pada lembar itu; observasi yang sedang diubah (idAbaikan) tidak dihitung */
function obuSudahDinilai(lk,idAbaikan){
 var A=obuVisible().filter(function(r){return obuKey(r)===lk&&r.id!==idAbaikan}),id={},nm={};
 A.forEach(function(r){if(r.guruId)id[r.guruId]=1;else nm[String(r.guru).trim().toLowerCase()+'|'+r.kelas]=1});
 return function(u){return !!id[u.id]||!!nm[String(u.nama).trim().toLowerCase()+'|'+u.kelas]};
}
/* siswa yang sudah punya nilai pada lembar/job ini tidak ditampilkan (yang sedang dipilih tetap ada) */
function obuFormSiswa(d){
 var sisSemua=obsOrang('siswa').filter(function(u){return u.kelas===d.kelas||u.id===d.sel}),sudah=obuSudahDinilai(d.lembar,d.id);
 var sis=sisSemua.filter(function(u){return u.id===d.sel||!sudah(u)}),tersembunyi=sisSemua.length-sis.length;
 return {sis:sis,tersembunyi:tersembunyi};
}
/* Identitas dan daftar aspek digambar React-TS (ObservasiReact.formulir, bundel yang sama dengan daftar). HTML lama tetap isi awal dan cadangan.
   React hanya menggambar: isian tidak dikendalikan React, semua perubahan tetap dicatat penangan dokumen di berkas ini. Daftar siswa, pilihan lembar,
   dan butir yang nilainya salah dihitung di sini, bukan di React. */
function obuFormData(){
 var d=OU.d,LB=obuLb(d.lembar),ds=obuFormSiswa(d),skala={},salah={},ket={};
 for(var k=1;k<=4;k++)skala[k]={k:OBU_LVL[k].k,min:OBU_LVL[k].min,max:OBU_LVL[k].max};
 LB.flat.forEach(function(i){var l=d.lvl[i.id]||0,v=d.nilai[i.id];if(l&&v!==undefined&&!obuValid(l,v))salah[i.id]=true;ket[i.id]=obuKet(l)});
 return {
  identitas:{lembarPilihan:obuGanda()&&!d.id?obuLembarTampil().map(function(x){return {k:x.k,nama:x.nama}}):null,
   lembar:d.lembar,sel:d.sel,nama:d.nama,nis:d.nis,kelas:d.kelas,tanggal:d.tanggal,penguji:d.penguji,kelasOpsi:Object.keys(KELAS),
   siswa:ds.sis.map(function(u){return {id:u.id,nama:u.nama,kelas:u.kelas}}),tersembunyi:ds.tersembunyi},
  butir:{grup:LB.grup,lvl:Object.assign({},d.lvl),nilai:Object.assign({},d.nilai),cat:Object.assign({},d.cat),skala:skala,salah:salah,ket:ket}
 };
}
function obuReactForm(){
 var pasang=function(){
  var a=document.getElementById('obu-identitas'),b=document.getElementById('obu-butir');
  if(!a||!b||!OU.d||OU.mode!=='form'||!window.ObservasiReact||!window.ObservasiReact.formulir||a.getAttribute('data-react'))return;
  /* bundel datang terlambat saat penguji sudah mengisi: jangan ganti isian yang sedang dipakai */
  var f=document.activeElement;if(f&&(a.contains(f)||b.contains(f)))return;
  a.setAttribute('data-react','1');window.ObservasiReact.formulir(a,b,obuFormData());
 };
 if(!document.getElementById('obu-butir'))return;
 if(window.ObservasiReact&&window.ObservasiReact.formulir){pasang();return}
 if(typeof muatMalas!=='function'||typeof MALAS_PETA==='undefined'||!MALAS_PETA['js/observasi-react.js'])return;
 muatMalas('js/observasi-react.js').then(pasang,function(){});
}
function obuFormView(){
 setTimeout(obuReactForm,0);
 var d=OU.d,h=obuHitung(d,d.lembar),LB=obuLb(d.lembar);
 /* NIS yang masih kosong diisi dari akun siswa terpilih (juga untuk observasi lama atau pilihan yang dipulihkan) */
 if(!d.nis&&d.sel){var su=S.users.find(function(x){return x.id===d.sel});if(su&&typeof akNis==='function')d.nis=akNis(su)}
 var ds=obuFormSiswa(d),sis=ds.sis,tersembunyi=ds.tersembunyi;
 var gopt='<option value="">'+(sis.length?'Pilih siswa Kelas '+esc(d.kelas):(tersembunyi?'Semua siswa Kelas '+esc(d.kelas)+' sudah dinilai':'Belum ada siswa Kelas '+esc(d.kelas)))+'</option>'+sis.map(function(u){return '<option value="'+esc(u.id)+'"'+(d.sel===u.id?' selected':'')+'>'+esc(u.nama)+(u.kelas&&u.kelas!==d.kelas?' ('+esc(u.kelas)+')':'')+'</option>'}).join('')+'<option value="__lain"'+(d.sel==='__lain'?' selected':'')+'>Lainnya (ketik nama)</option>';
 var kopt=Object.keys(KELAS).map(function(k){return '<option value="'+k+'"'+(d.kelas===k?' selected':'')+'>Kelas '+k+'</option>'}).join('');
 var items=LB.grup.map(function(g){return '<h3 class="obs-group">'+esc(g.g)+'</h3>'+g.items.map(function(it){return obuItemHtml(it,d)}).join('')}).join('');
 return '<div class="row sb"><h2>'+(d.id?'Ubah: ':'Baru: ')+'Observasi UKK</h2><button type="button" class="btn small" data-act="obu-cancel">Batal</button></div>'+obuSlotBar()+obuInfoCard(d.lembar)+
  '<form class="card" data-form="obs-noop" id="obu-identitas">'+obuLembarPilih(d)+
  '<label class="f">Nama siswa<select data-obu="sel">'+gopt+'</select>'+(tersembunyi?'<span class="note">'+tersembunyi+' siswa yang sudah punya nilai di lembar ini tidak ditampilkan.</span>':'')+'</label>'+
  (d.sel==='__lain'?'<label class="f">Nama siswa (manual)<input data-obu="nama" maxlength="120" value="'+esc(d.nama)+'"></label>':'')+
  '<div class="two"><label class="f">NIS<input data-obu="nis" maxlength="30" value="'+esc(d.nis)+'"></label><label class="f">Kelas<select data-obu="kelas">'+kopt+'</select></label></div>'+
  '<div class="two"><label class="f">Tanggal<input type="date" data-obu="tanggal" value="'+esc(d.tanggal)+'"></label><label class="f">Penguji<input data-obu="penguji" maxlength="120" value="'+esc(d.penguji)+'"></label></div></form>'+
  (d.krLama?'<p class="note">Kriteria penilaian berubah sejak observasi ini dibuat. Nilai aspek di luar rentang baru perlu diisi ulang sebelum menyimpan.</p>':'')+(d.lama?'<p class="note">Observasi ini dibuat dengan format lama (Kompeten / Belum Kompeten). Isi ulang setiap aspek dengan skala 1-4 sebelum menyimpan.</p>':'')+'<p class="note">Pilih skala 1-4 untuk setiap aspek, lalu isi nilai sesuai rentangnya: '+obuKriTeks(1)+'. Isi keterangan bila perlu.</p><div class="obu-butir" id="obu-butir">'+items+'</div>'+
  '<div class="card"><div class="row sb"><span class="note">Terisi</span><b class="mono"><span id="obuprog">'+h.done+'</span> / '+h.n+'</b></div><div class="row sb"><span class="note">Jumlah / N · nilai</span><b class="mono" id="obunilai">'+obuRingkas(h)+'</b></div>'+
  '<p class="note">Nilai akhir = jumlah nilai semua aspek dibagi '+h.n+' (dibulatkan). Kesimpulan: '+obuKriKes()+'.</p></div>'+
  '<div class="card"><label class="f">Catatan penguji<textarea data-obu="catatan" maxlength="800">'+esc(d.catatan)+'</textarea></label></div>'+(typeof ttdKartu==='function'?ttdKartu():'')+
  '<div class="obu-bar" role="region" aria-label="Ringkasan dan simpan"><div class="obu-bar-in"><div class="obu-stat"><b class="mono"><span id="obuprog2">'+h.done+'</span> / '+h.n+' terisi</b><span class="note" id="obunilai2">'+esc(obuBarTxt(h))+'</span></div>'+
   '<div class="obu-bar-btns"><button type="button" class="btn" id="obunext" data-act="obu-next"'+(h.done>=h.n?' hidden':'')+'>Belum diisi</button><button type="button" class="btn primary" data-act="obu-save">Simpan</button></div></div></div>';
}
/* Tombol enter di kolom nilai: ke aspek berikutnya. Bila skalanya belum dipilih (kolom terkunci), fokus ke tombol skala 1 aspek itu;
   tanpa ini keyboard HP melompati semua kolom terkunci sampai Catatan penguji. */
function obuAspekBerikut(inp){
 var semua=[].slice.call(document.querySelectorAll('#obu-butir .obu-item')),el=semua[semua.indexOf(inp.closest('.obu-item'))+1];
 if(!el){inp.blur();return}
 var n=el.querySelector('.obu-nil'),t=n&&!n.disabled?n:el.querySelector('.seg button');
 el.scrollIntoView({block:'center'});
 if(t)t.focus({preventScroll:true});
}
document.addEventListener('keydown',function(e){
 var t=e.target;
 if(e.key!=='Enter'||e.isComposing||OU.mode!=='form'||!t.classList||!t.classList.contains('obu-nil')||t.classList.contains('ob2-nil'))return;
 e.preventDefault();obuAspekBerikut(t);
});
function obuBarTxt(h){return h.done?'Nilai '+h.nilai+(h.done>=h.n?' · '+h.hasil:' (sementara)'):'Nilai -'}
/* Gulir ke aspek pertama yang belum lengkap dan beri sorotan singkat. Mengembalikan aspek itu, atau null bila lengkap. */
function obuKeBelum(){
 var d=OU.d;if(!d)return null;
 var ms=obuLb(d.lembar).flat.filter(function(i){return !obuValid(d.lvl[i.id],d.nilai[i.id])})[0];
 if(!ms)return null;
 var el=document.getElementById('obi-'+ms.id);if(!el)return ms;
 var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 el.scrollIntoView({block:'center',behavior:rm?'auto':'smooth'});
 el.classList.remove('obu-flash');void el.offsetWidth;el.classList.add('obu-flash');
 setTimeout(function(){el.classList.remove('obu-flash')},1600);
 return ms;
}
/* Umpan balik tombol ekspor: nonaktif dan berlabel Menyiapkan sampai selesai. */
function obuBusy(b,fn){
 if(!b||b.disabled){fn();return}
 var t=b.textContent;b.disabled=true;b.setAttribute('aria-busy','true');b.textContent='Menyiapkan…';
 setTimeout(function(){try{fn()}catch(e){toast('Gagal menyiapkan berkas')}finally{b.disabled=false;b.removeAttribute('aria-busy');b.textContent=t}},50);
}
function obuRingkas(h){return h.done?h.sum+' / '+h.n+' = '+h.nilai+(h.done>=h.n?' · '+h.hasil:''):'-'}
function obuSync(){if(!OU.d)return;var h=obuHitung(OU.d,OU.d.lembar),a=$('#obuprog'),b=$('#obunilai'),a2=$('#obuprog2'),b2=$('#obunilai2'),nx=$('#obunext');if(a)a.textContent=h.done;if(b)b.textContent=obuRingkas(h);if(a2)a2.textContent=h.done;if(b2)b2.textContent=obuBarTxt(h);if(nx){if(h.done>=h.n)nx.setAttribute('hidden','');else nx.removeAttribute('hidden')}}
/* Daftar aspek halaman detail digambar React (ObservasiReact.detail). HTML lama tetap isi awal dan cadangan. */
function obuReactDetail(){
 var pasang=function(){var t=document.getElementById('obd-aspek');if(t&&!t.getAttribute('data-react')&&window.ObservasiReact&&window.ObservasiReact.detail){t.setAttribute('data-react','1');window.ObservasiReact.detail(t,OU.detailData)}};
 if(window.ObservasiReact){pasang();return}
 if(typeof muatMalas!=='function'||typeof MALAS_PETA==='undefined'||!MALAS_PETA['js/observasi-react.js'])return;
 muatMalas('js/observasi-react.js').then(pasang,function(){});
}
function obuDetailView(){
 var r=OU.view,p=obsPay(r),lk=obuKey(r),LB=obuLb(lk),h=obuHitung(p,lk),kt=obuKat(r.skor),m=uoMeta(lk,uoSek(r.guruId));
 var rows=LB.grup.map(function(g){return '<h3 class="obs-group">'+esc(g.g)+'</h3>'+g.items.map(function(it){
  var v=p.nilai[it.id],l=h.v2?((p.lvl||{})[it.id]||0):0,pill=h.v2?(l?'<span class="pill '+obuPill(OBU_LVL[l].k)+'">'+l+' · '+esc(OBU_LVL[l].k)+' · '+esc(v)+'</span>':'<span class="pill plain">-</span>'):'<span class="pill '+(v===1?'ok':v===0?'bad':'plain')+'">'+(v===1?'Kompeten':v===0?'Belum Kompeten':'-')+'</span>';
  return '<div class="card" style="gap:4px"><div class="row sb"><span>'+it.no+'. '+esc(it.t)+'</span>'+pill+'</div>'+(it.d?'<div class="note" style="font-style:italic">'+esc(it.d)+'</div>':'')+(p.cat[it.id]?'<div class="note">'+esc(p.cat[it.id])+'</div>':'')+'</div>'}).join('')}).join('');
 OU.detailData=LB.grup.map(function(g){return {g:String(g.g),items:g.items.map(function(it){
  var v=p.nilai[it.id],l=h.v2?((p.lvl||{})[it.id]||0):0;
  return {id:String(it.id),judul:it.no+'. '+it.t,kelas:h.v2?(l?obuPill(OBU_LVL[l].k):'plain'):(v===1?'ok':v===0?'bad':'plain'),
   label:h.v2?(l?l+' · '+OBU_LVL[l].k+' · '+v:'-'):(v===1?'Kompeten':v===0?'Belum Kompeten':'-'),desk:String(it.d||''),catatan:String(p.cat[it.id]||'')}})}});
 setTimeout(obuReactDetail,0);
 return '<div class="row sb"><h2>Detail observasi UKK</h2></div>'+
  '<div class="card"><h3>'+esc(r.guru)+'</h3><div class="meta"><span>NIS '+esc(p.nis||'-')+'</span><span>Kelas '+esc(r.kelas)+'</span><span>'+esc(obsTgl(r.tanggal))+'</span></div>'+
  '<div class="note">'+esc(m.judul)+' · Kode '+esc(m.kode)+'</div><div class="note">Penguji: '+esc(p.penguji||r.pengamat||'-')+'</div>'+
  '<div class="row sb"><span class="pill '+obuPill(kt)+'">'+esc(kt)+'</span><b class="mono">Nilai '+(+r.skor||0)+(h.v2?' · jumlah '+h.sum+' / '+h.n:' · '+h.kom+'/'+h.n+' kompeten')+'</b></div></div>'+uoPaketCard(r)+'<div id="obd-aspek" style="display:contents">'+rows+'</div>'+
  (p.catatan?'<div class="card"><b>Catatan penguji</b><p>'+esc(p.catatan).replace(/\n/g,'<br>')+'</p></div>':'')+
  '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn primary" data-act="obu-pdf" data-v="'+esc(r.id)+'">Unduh PDF</button>'+(obsBoleh(r)?'<button type="button" class="btn" data-act="obu-edit" data-v="'+esc(r.id)+'">Ubah</button>':'')+'</div>';
}

/* ---- Simpan, hapus ---- */
function obuSave(){
 var d=OU.d,h=obuHitung(d,d.lembar),LB=obuLb(d.lembar),nama='',gid='',kelas=d.kelas;
 if(d.sel==='__lain')nama=String(d.nama||'').trim();
 else if(d.sel){var u=S.users.find(function(x){return x.id===d.sel});if(u){nama=u.nama;gid=u.id}}
 if(!nama){toast('Pilih atau isi nama siswa');return}
 if(!d.tanggal){toast('Isi tanggal observasi');return}
 if(h.done<h.n){var ms=LB.flat.filter(function(i){return !obuValid(d.lvl[i.id],d.nilai[i.id])})[0];toast('Aspek '+(ms?ms.no:'')+' belum lengkap: pilih skala 1-4 dan isi nilai sesuai rentang ('+h.done+' dari '+h.n+' terisi)');obuKeBelum();return}
 var penguji=String(d.penguji||'').trim()||S.user.nama;
 /* tanda tangan: milik akun yang menyimpan bila observasi baru atau miliknya sendiri; observasi orang lain mempertahankan tanda tangannya */
 var rec0=d.id?(S.observasi||[]).find(function(x){return x.id===d.id}):null,milik=!rec0||rec0.pengamatId===S.user.id,ttd=(milik&&typeof ttdSaya==='function'?ttdSaya():'')||d.ttd||'';
 var pr=actRole()==='pengujiin'?'internal':(actRole()==='penguji'?'eksternal':'');
 var payload=JSON.stringify({v:2,nis:String(d.nis||'').trim(),penguji:penguji,pr:pr||(d.pr||''),ttd:ttd,nilai:d.nilai,lvl:d.lvl,kr:OBU_KRI.slice(),cat:d.cat,catatan:String(d.catatan||'').trim(),kode:uoMeta(LB.k,uoSek(gid)).kode,lembar:LB.k});
 if(payload.length>19500&&ttd){payload=JSON.stringify(Object.assign(JSON.parse(payload),{ttd:''}));toast('Tanda tangan dilewati: data observasi terlalu besar')}
 var f={tipe:'ukk',guruId:gid,guru:nama.slice(0,120),mapel:uoMeta(LB.k,uoSek(gid)).judul.slice(0,120),kelas:(KELAS[kelas]?kelas:Object.keys(KELAS)[0]),tanggal:d.tanggal,skor:h.nilai,kategori:h.hasil,payload:payload,pengamat:penguji.slice(0,120)};
 S.observasi=S.observasi||[];
 var rec=d.id?S.observasi.find(function(x){return x.id===d.id}):null;
 if(rec){Object.assign(rec,f);if(rec.r)rec.d=1}
 else S.observasi.push(Object.assign({id:uid(),ts:Date.now(),pengamatId:S.user.id},f));
 /* catatan di luar rombel yang sedang dipilih (kelas diganti di formulir): pindah ke rombel yang memuatnya agar tidak tampak hilang */
 var tersimpan=rec||S.observasi[S.observasi.length-1];
 if(!obuDalamRb(tersimpan,obuRbPilih())){var rbBaru=obuRbOpsi().filter(function(o){return obuDalamRb(tersimpan,o)})[0];if(rbBaru)OU.rb=rbBaru.key}
 persist();var lain=obuLanjut();render();window.scrollTo(0,0);toast(lain?'Observasi '+nama+' tersimpan. Lanjut ke observasi berikutnya.':'Observasi tersimpan');
}
async function obuDelete(id){
 var r=(S.observasi||[]).find(function(x){return x.id===id});if(!r||!obsBoleh(r))return;
 if(!(await uiConfirm('Hapus observasi UKK '+r.guru+' ('+obsTgl(r.tanggal)+')?\nTindakan ini tidak dapat dibatalkan.',{ok:'Hapus',danger:true})))return;
 if(Cloud.on&&r.r){if(navigator.onLine===false){toast('Hapus hanya bisa saat online');return}if(!(await Cloud.remove('observasi',id)))return}
 S.observasi=S.observasi.filter(function(x){return x.id!==id});persist();OU.mode='list';OU.view=null;render();toast('Observasi dihapus');
}

/* ---- Ekspor ---- */
function obuTglPanjang(t){
 try{var d=new Date(String(t)+'T00:00:00');if(isNaN(d))throw 0;return d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}catch(e){return obsTgl(t)}
}
/* PDF mengikuti lembar UKK: kotak RAHASIA (kiri atas) dan Paket (kanan atas; acuan FORM_UKK.paket, semua lembar = P1), judul UKK, identitas, 13 kotak nomor peserta (NIS), tabel, pengesahan NILAI dan PENGUJI.
   Penguji 1 = nama akun yang mengisi (login), Penguji 2 = Tim AHASS; penguji eksternal otomatis di Penguji 2. */
function obuPdf(id){
 var r=(S.observasi||[]).find(function(x){return x.id===id});if(!r||r.tipe!=='ukk'||!needP())return;
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),lk=obuKey(r),m=obuPdfLembar(doc,r,false,lk);
 obuPdfFooter(doc,m);
 doc.save('Observasi_UKK_'+lk+'_'+slug(r.guru||'siswa')+'_'+r.tanggal+'.pdf');
}
/* Lembar kosong untuk dicetak (tanpa data tersimpan): satu atau beberapa lembar dalam satu PDF, tiap lembar mulai di halaman baru. */
function obuPdfKosong(ks){
 if(!needP())return;
 ks=(ks||[]).filter(function(k){return OBU.lb[k]});if(!ks.length)return;
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),m;
 ks.forEach(function(k,i){if(i)doc.addPage();m=obuPdfLembar(doc,{id:'',guru:'',kelas:'',tanggal:'',skor:0,tipe:'ukk'},true,k)});
 obuPdfFooter(doc,m);
 doc.save('Lembar_Observasi_UKK_Kosong_'+(ks.length>1?'semua_lembar':ks[0])+'.pdf');
}
function obuPdfFooter(doc,m){
 var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),paket='P'+String(m.paket),np=doc.getNumberOfPages();
 for(var pg=1;pg<=np;pg++){doc.setPage(pg);doc.setFont('helvetica','normal').setFontSize(8).setTextColor(0);
  doc.text(paket+'-'+m.tahun,14,H-8);doc.text('Hak Cipta pada Kemendikdasmen',W/2,H-8,{align:'center'});doc.text('PP. '+pg+'/'+np,W-14,H-8,{align:'right'})}
}
function obuPdfLembar(doc,r,kosong,lk){
 var p=kosong?{v:2,nilai:{},lvl:{},cat:{},nis:'',catatan:'',penguji:''}:obsPay(r),LB=obuLb(lk),h=obuHitung(p,lk),m=uoMeta(lk,kosong?'':uoSek(r.guruId)),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 var DOT='……………………………';
 var tempat=m.tempat,tgl=kosong?'……………………… 20….':obuTglPanjang(r.tanggal),paket='P'+String(m.paket),pg1=p.penguji||r.pengamat||'',pg2=m.penguji2,kat=obuKat(r.skor);
 /* Kop */
 doc.setLineWidth(.3).rect(14,10,44,9);
 doc.setFont('helvetica','normal').setFontSize(9).text('RAHASIA',36,16,{align:'center'});
 doc.rect(W-38,10,24,17);
 doc.setFontSize(8).text('Paket',W-26,16,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(13).text(paket,W-26,23,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(13).text('UJI KOMPETENSI KEAHLIAN',W/2,38,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(10).text('TAHUN PELAJARAN '+m.tahun,W/2,45,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(11).text('LEMBAR OBSERVASI PRAKTIK',W/2,57,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(10).text('UJIAN PRAKTIK KEJURUAN',W/2,63,{align:'center'});
 /* Identitas */
 doc.autoTable({startY:70,theme:'plain',styles:{fontSize:10,cellPadding:1,textColor:0},columnStyles:{0:{cellWidth:48}},body:[
  ['Satuan Pendidikan',': '+m.satuan],['Kompetensi Keahlian',': '+m.konsentrasi],['Kode',': '+m.kode],['Alokasi Waktu',': '+m.waktu],['Bentuk',': '+m.bentuk],
  ['Tipe kendaraan',': '+m.kendaraan],['Judul tugas',': '+m.judul],['Nama Peserta',': '+(r.guru||DOT)],['Kelas',': '+(r.kelas||(kosong?'………………':''))],['Tanggal',': '+tgl]]});
 var y=doc.lastAutoTable.finalY+4;
 doc.setFontSize(10).text('Nomor Peserta (NIS)',14,y+4);
 var nis=String(p.nis||'').toUpperCase().replace(/\s/g,''),bx=62,bw=6.5;
 for(var k=0;k<13;k++){doc.rect(bx+k*bw,y,bw,bw);if(nis[k])doc.setFontSize(10).text(nis[k],bx+k*bw+bw/2,y+4.6,{align:'center'})}
 y+=bw+6;
 /* Tabel aspek */
 var body=[];
 LB.grup.forEach(function(g){
  body.push([{content:g.g,colSpan:5,styles:{fontStyle:'bold',fillColor:235,halign:'left'}}]);
  g.items.forEach(function(it){var v=p.nilai[it.id],l=h.v2?((p.lvl||{})[it.id]||0):0;
   body.push([String(it.no),it.t+(it.d?'\n'+it.d:''),h.v2?(l?OBU_LVL[l].k:''):(v===1?'Kompeten':v===0?'Belum Kompeten':''),h.v2&&l?String(v):'',p.cat[it.id]||'']);
  });
 });
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9,cellPadding:1.8,lineColor:60,lineWidth:.2,textColor:0,valign:'top'},
  headStyles:{fillColor:235,textColor:0,fontStyle:'bold',halign:'center',valign:'middle'},
  columnStyles:{0:{cellWidth:12,halign:'center'},2:{cellWidth:34,halign:'center'},3:{cellWidth:14,halign:'center'},4:{cellWidth:38}},
  head:[['No urut','Aspek yang diamati','Capaian','Nilai','Keterangan']],body:body});
 y=doc.lastAutoTable.finalY+5;
 /* Ringkasan dan catatan */
 if(y>H-30){doc.addPage();y=20}
 if(h.v2){doc.setFont('helvetica','normal').setFontSize(8).setTextColor(90).text('Rentang nilai: '+obuKriTeks(0),14,y+2);y+=6}
 doc.setFont('helvetica','normal').setFontSize(9).setTextColor(0).text(kosong?'Jumlah nilai ………… / '+h.n+' aspek = …………. Kesimpulan: ………………………………….':(h.v2?'Jumlah nilai '+h.sum+' / '+h.n+' aspek = '+r.skor:'Kompeten '+h.kom+' dari '+h.n+' aspek = '+r.skor)+'. Kesimpulan: '+kat.toUpperCase()+'.',14,y+3);
 if(p.catatan){var lines=doc.splitTextToSize('Catatan: '+p.catatan,W-28);doc.text(lines,14,y+9);y+=lines.length*4.5}
 y+=14;
 /* Pengesahan: NILAI kiri, PENGUJI kanan (Penguji 1 dan Penguji 2 berdampingan) */
 if(y+62>H-16){doc.addPage();y=20}
 var bh=52,lx=14,lw=78,rx=W-14-86,rw=86,mid=rx+rw/2;
 doc.setFont('helvetica','bold').setFontSize(10).text('NILAI',lx+lw/2,y+6,{align:'center'});
 doc.rect(lx,y,lw,bh).line(lx,y+10,lx+lw,y+10);
 var pk=kosong?null:uoPaket(r);
 if(kosong){
  doc.setFont('helvetica','normal').setFontSize(8).text('Nilai akhir = jumlah nilai semua aspek / '+h.n,lx+lw/2,y+20,{align:'center'});
  doc.setFontSize(10).text('Nilai : …………………',lx+lw/2,y+30,{align:'center'});
  doc.text('Kesimpulan : ……………………………',lx+lw/2,y+40,{align:'center'});
 }else if(pk&&pk.nilai!=null){
  doc.setFont('helvetica','bold').setFontSize(16).text(String(pk.nilai),lx+lw/2,y+22,{align:'center'});
  doc.setFont('helvetica','normal').setFontSize(10).text(obuKat(pk.nilai),lx+lw/2,y+30,{align:'center'});
  doc.setFontSize(8).text('Nilai paket',lx+lw/2,y+39,{align:'center'});
  doc.text('Unit '+pk.unit+' x '+pk.wU+'% + Observasi '+pk.obs+' x '+(100-pk.wU)+'%',lx+lw/2,y+45,{align:'center'});
 }else{
  doc.setFont('helvetica','bold').setFontSize(16).text(String(r.skor),lx+lw/2,y+26,{align:'center'});
  doc.setFont('helvetica','normal').setFontSize(10).text(kat,lx+lw/2,y+36,{align:'center'});
  if(pk)doc.setFontSize(8).text('Nilai observasi (nilai unit belum ada)',lx+lw/2,y+45,{align:'center'});
 }
 doc.setFontSize(9).text(tempat+', '+tgl,rx+rw,y-3,{align:'right'});
 doc.setFont('helvetica','bold').setFontSize(10).text('PENGUJI',rx+rw/2,y+6,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(9);
 /* Penguji eksternal (payload.pr='eksternal') otomatis di kolom Penguji 2 (nama dan tanda tangannya); kolom Penguji 1 dibiarkan kosong untuk
    penguji internal. Selain itu (internal, guru, admin, observasi lama): pengisi di Penguji 1, Penguji 2 tetap acuan (Tim AHASS). */
 var eks=!kosong&&p.pr==='eksternal',lb1='Penguji 1'+(p.pr==='internal'?' (Internal)':''),lb2='Penguji 2'+(eks?' (Eksternal)':'');
 doc.text(lb1,rx+rw/4,y+17,{align:'center'});doc.line(rx+4,y+38,mid-4,y+38);
 doc.text(lb2,mid+rw/4,y+17,{align:'center'});doc.line(mid+4,y+38,rx+rw-4,y+38);
 doc.setFontSize(8.5);
 /* nama penguji tepat di atas garis tanda tangan; baris kedua (nama panjang) naik ke atas */
 var t1=eks?'(……………………………)':(pg1||(kosong?'(……………………………)':'-')),t2=eks?(pg1||'-'):pg2;
 var n1=doc.splitTextToSize(t1,rw/2-8).slice(0,2),n2=doc.splitTextToSize(t2,rw/2-8).slice(0,2);
 doc.text(n1,rx+rw/4,y+36.5-(n1.length-1)*4,{align:'center'});
 doc.text(n2,mid+rw/4,y+36.5-(n2.length-1)*4,{align:'center'});
 /* tanda tangan elektronik visual pengisi: di atas nama, di dalam kolomnya (Penguji 2 bila eksternal, selain itu Penguji 1) */
 if(!kosong&&p.ttd&&/^data:image\/png;base64,/.test(p.ttd)){
  try{
   var nn=eks?n2:n1,cx=eks?mid+rw/4:rx+rw/4,ip=doc.getImageProperties(p.ttd),bw0=rw/2-16,by0=y+19,bh0=Math.max(8,(y+36.5-(nn.length-1)*4-3.5)-by0),sc=Math.min(bw0/ip.width,bh0/ip.height),iw=ip.width*sc,ih=ip.height*sc;
   doc.addImage(p.ttd,'PNG',cx-iw/2,by0+(bh0-ih)/2,iw,ih);
   doc.setFont('helvetica','normal').setFontSize(6).setTextColor(110).text('TTD elektronik',cx,y+41.5,{align:'center'});doc.setTextColor(0);
  }catch(e){}
 }
 return m;
}
function obuXls(){
 if(!needX())return;var all=obuVisible().slice().sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts});
 var sheets=[];
 OBU.lembar.forEach(function(LB){
  var L=all.filter(function(r){return obuKey(r)===LB.k});if(!L.length)return;
  var F=LB.flat,head=['No','NIS','Nama Lengkap','Kelas','Tanggal','Penguji'].concat(F.map(function(i){return i.no+'. '+i.t})).concat(['Jumlah nilai','Nilai','Hasil','Catatan']);
  var aoa=[head].concat(L.map(function(r,i){var p=obsPay(r),h=obuHitung(p,LB.k);
   return [i+1,p.nis||'',r.guru,r.kelas,r.tanggal,p.penguji||r.pengamat||''].concat(F.map(function(it){var v=p.nilai[it.id];return h.v2?(obuValid((p.lvl||{})[it.id],v,p.kr||OBU_KRI0)?v:''):(v===1?'K':v===0?'BK':'')})).concat([h.v2?h.sum:'',r.skor,obuKat(r.skor),p.catatan||''])}));
  sheets.push([LB.nama.replace(/[\\\/?*\[\]:\u00b7]/g,'').replace(/\s+/g,' ').slice(0,31),aoa,head.map(function(x,i){return i===2?24:i<6?14:i<6+F.length?10:i===6+F.length+3?36:14})]);
 });
 if(!sheets.length)return;
 book(sheets,'Rekap_Observasi_UKK');
}

/* ---- Rekap nilai ---- */
/* Satu baris per siswa; nilai tiap lembar diambil dari observasi terbaru pada lembar itu. Rata-rata dari lembar yang sudah dinilai. */
function obuRekapSumber(kel){var op=obuRbPilih(),t=obuTingkat(op);return obuVisible().filter(function(r){return (!kel||r.kelas===kel)&&(!op||!kel||t!==kel||obuDalamRb(r,op))})}
/* Daftar siswa satu kelas (dari akun siswa aktif) agar rekap tampil utuh, juga yang belum ada nilainya */
function obuRoster(kel){
 var op=obuRbPilih(),t=obuTingkat(op),L=[];
 try{
  if(op&&kel&&t===kel&&typeof abSiswa==='function')L=abSiswa(op.key);
  else if(typeof abSiswaAll==='function')L=abSiswaAll().filter(function(u){return !kel||u.kelas===kel});
 }catch(e){L=[]}
 return L.filter(function(u){return akunTampil(u)})}
function obuNisUrut(a,b){
 var x=String(a.nis||'').replace(/\D/g,''),y=String(b.nis||'').replace(/\D/g,'');
 if(x&&!y)return -1;if(!x&&y)return 1;
 if(x!==y)return x.length-y.length||(x<y?-1:1);
 return String(a.nama).localeCompare(String(b.nama),'id')}
var OBU_BELUM='Belum dinilai';
/* akun contoh bernama "Siswa" (juga "Siswa XII", "Siswa 1") tidak ikut rekap kelas */
function obuAkunUmum(nama){return akunContohByNama(nama)}
/* semua=true hanya untuk tampilan layar admin: baris akun contoh ikut tampil (berlencana, tidak dihitung). Ekspor dan statistik memakai bawaan (tanpa contoh). */
function obuRekapData(kel,utuh,semua){
 var M={},arr=[];
 if(utuh)obuRoster(kel).forEach(function(u){
  var o={key:u.id,nama:u.nama,nis:(typeof akNis==='function'?akNis(u):'')||'',kelas:u.kelas||kel||'',per:{},c:akunContoh(u)};
  M[u.id]=o;arr.push(o);
  var nk=String(u.nama).trim().toLowerCase()+'|'+o.kelas;if(!M[nk])M[nk]=o;
 });
 obuRekapSumber(kel).filter(function(r){return akunTampilNama(r.guru)}).sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts}).forEach(function(r){
  var key=r.guruId||(String(r.guru).trim().toLowerCase()+'|'+r.kelas),p=obsPay(r),lk=obuKey(r),o=M[key];
  if(!o){o=M[key]={key:key,nama:r.guru,nis:'',kelas:r.kelas,per:{},c:akunContohByNama(r.guru)};arr.push(o)}
  if(p.nis)o.nis=p.nis;o.kelas=r.kelas;o.per[lk]={r:r,nilai:+r.skor||0,kat:obuKat(r.skor)};
 });
 if(!semua)arr=arr.filter(function(o){return !o.c});
 arr.forEach(function(o){var ks=Object.keys(o.per);o.n=ks.length;o.avg=o.n?Math.round(ks.reduce(function(t,k){return t+o.per[k].nilai},0)/o.n):0;o.kat=o.n?obuKat(o.avg):OBU_BELUM});
 return arr.sort(function(a,b){return utuh?(kel?obuNisUrut(a,b):(String(a.kelas).localeCompare(String(b.kelas))||obuNisUrut(a,b))):(String(a.kelas).localeCompare(String(b.kelas))||String(a.nama).localeCompare(String(b.nama)))});
}
function obuAvgKelas(R){var d=R.filter(function(o){return o.n});return d.length?Math.round(d.reduce(function(t,o){return t+o.avg},0)/d.length):0}
function obuPendingBar(){var n=0;try{n=(Cloud.on&&typeof ckTotal==='function')?ckTotal():0}catch(e){}
 return n?'<div class="obr-warn" role="status"><span>'+n+' data belum terkirim ke server</span><button type="button" class="btn small" data-act="menu" data-v="sinkron">Cek sinkronisasi</button></div>':''}
/* Rincian per bagian (12 Des 2026): A. Persiapan, B. Proses Kerja, C. K3 dan Lingkungan, D. Hasil dan Waktu. Nilai bagian = rata-rata nilai aspek pada bagian itu (obuRataBagian). */
var OBU_BAG=[['A','Persiapan'],['B','Proses Kerja'],['C','K3 dan Lingkungan'],['D','Hasil dan Waktu']];
function obuBagSiswa(o,LB){var x=o.per[LB.k];if(!x)return null;if(!x.bag){try{x.bag=obuRataBagian(x.r,LB.k)}catch(e){x.bag={}}}return x.bag}
function obuRata(v){return v.length?Math.round(v.reduce(function(t,x){return t+x},0)/v.length):null}
function obuBagKelas(R,LBs){var out={};OBU_BAG.forEach(function(b){var v=[];R.forEach(function(o){LBs.forEach(function(LB){var g=obuBagSiswa(o,LB);if(g&&typeof g[b[0]]==='number')v.push(g[b[0]])})});out[b[0]]=obuRata(v)});return out}
function obuBagSel(v){return v==null?'<td class="obr-na">-</td>':'<td data-s="'+obuLv(obuKat(v))+'">'+v+'</td>'}
function obuBagHtml(R,LBs){
 var rows=LBs.map(function(LB){var g=obuBagKelas(R,[LB]);return '<tr><th scope="row">'+esc(obuLbSingkat(LB))+'<small>'+esc(LB.nama.split(' \u00b7 ')[0])+'</small></th>'+OBU_BAG.map(function(b){return obuBagSel(g[b[0]])}).join('')+'</tr>'}).join('');
 var all=obuBagKelas(R,LBs);
 return '<div class="obr-tw"><table class="obr-bt"><thead><tr><th></th>'+OBU_BAG.map(function(b){return '<th scope="col">'+b[0]+'</th>'}).join('')+'</tr></thead><tbody>'+rows+'</tbody>'+(LBs.length>1?'<tfoot><tr><th scope="row">Semua lembar</th>'+OBU_BAG.map(function(b){return obuBagSel(all[b[0]])}).join('')+'</tr></tfoot>':'')+'</table></div>'+
  '<p class="obr-leg">'+OBU_BAG.map(function(b){return '<b>'+b[0]+'</b> '+b[1]}).join(' \u00b7 ')+'</p>'}
function obuBagChip(o,LB){
 var g=obuBagSiswa(o,LB);if(!g)return '';
 var c=OBU_BAG.filter(function(b){return g[b[0]]!==undefined}).map(function(b){var v=g[b[0]];return '<i data-s="'+(typeof v==='number'?obuLv(obuKat(v)):0)+'" title="'+b[1]+'">'+b[0]+' <b>'+v+'</b></i>'}).join('');
 return c?'<span class="obr-bg">'+c+'</span>':''}
function obuBagXls(R){
 var LBs=obuLembarDipakai(R),h=['No','NIS','Nama Lengkap','Kelas'],w=[5,14,26,10];
 LBs.forEach(function(LB){OBU_BAG.forEach(function(b){h.push(obuLbSingkat(LB)+' - '+b[0]+' '+b[1]);w.push(15)})});
 var rows=[h].concat(R.map(function(o,i){var r=[i+1,o.nis,o.nama,o.kelas];LBs.forEach(function(LB){var g=obuBagSiswa(o,LB)||{};OBU_BAG.forEach(function(b){r.push(typeof g[b[0]]==='number'?g[b[0]]:'')})});return r}));
 var f=['','','Rata-rata kelas',''];LBs.forEach(function(LB){var g=obuBagKelas(R,[LB]);OBU_BAG.forEach(function(b){f.push(g[b[0]]==null?'':g[b[0]])})});rows.push(f);
 return [rows,w]}
function obuRekapPdfBagian(doc,R,LBs,m){
 for(var c=0;c<LBs.length;c+=4){
  var G=LBs.slice(c,c+4);doc.addPage();
  var y=obuRekapKop(doc,'RINCIAN NILAI PER BAGIAN',m,[['Kelas',': '+(OU.kel?'Kelas '+OU.kel:'Semua kelas')],['Jumlah siswa',': '+R.length]]);
  var h1=[{content:'No',rowSpan:2},{content:'NIS',rowSpan:2},{content:'Nama Lengkap',rowSpan:2},{content:'Kelas',rowSpan:2}].concat(G.map(function(LB){return {content:obuLembarPendek(LB),colSpan:4}})),h2=[];
  G.forEach(function(){OBU_BAG.forEach(function(b){h2.push(b[0])})});
  var body=R.map(function(o,i){var r=[String(i+1),o.nis||'',o.nama,o.kelas];G.forEach(function(LB){var g=obuBagSiswa(o,LB)||{};OBU_BAG.forEach(function(b){r.push(typeof g[b[0]]==='number'?String(g[b[0]]):'-')})});return r});
  var ft=[{content:'Rata-rata kelas',colSpan:4,styles:{halign:'right'}}];G.forEach(function(LB){var g=obuBagKelas(R,[LB]);OBU_BAG.forEach(function(b){ft.push(g[b[0]]==null?'-':String(g[b[0]]))})});
  var cs={0:{cellWidth:9,halign:'center'},1:{cellWidth:22,halign:'center'},2:{cellWidth:44},3:{cellWidth:15,halign:'center'}};for(var i=0;i<G.length*4;i++)cs[4+i]={halign:'center',cellWidth:11};
  doc.autoTable({startY:y,theme:'grid',styles:{fontSize:8.5,cellPadding:1.5,lineColor:60,lineWidth:.2,textColor:0,valign:'middle'},headStyles:{fillColor:235,textColor:0,fontStyle:'bold',halign:'center',valign:'middle'},footStyles:{fillColor:245,textColor:0,fontStyle:'bold',halign:'center'},showFoot:'lastPage',columnStyles:cs,head:[h1,h2],body:body,foot:[ft]});
  var y2=doc.lastAutoTable.finalY+4;
  var H2=doc.internal.pageSize.getHeight();if(y2+18>H2-12){doc.addPage();y2=20}
  obuKetPdf(doc,['Bagian: '+OBU_BAG.map(function(b){return b[0]+' = '+b[1]}).join('; ')+'.','Nilai bagian = rata-rata nilai aspek pada bagian itu (observasi terbaru tiap lembar).','Tanda "-" = belum dinilai atau lembar tidak memuat bagian itu.'],14,y2+1,W0(doc)-28);
 }
}
function obuLv(kat){for(var l=1;l<5;l++)if(OBU_LVL[l]&&OBU_LVL[l].k===kat)return l;return 1}
function obuLbSingkat(LB){var a=LB.nama.split(' \u00b7 ');return a.length>1?a.slice(1).join(' \u00b7 '):LB.nama}
/* Rekap nilai (12 Des 2026): kelas otomatis mengikuti rombel terpilih, hanya lembar dan siswa yang sudah bernilai ditampilkan, ada saring kesimpulan dan urutan */
/* Baris tabel rekap digambar React (ObservasiReact.rekap). HTML lama tetap isi awal dan cadangan. */
function obuReactRekap(){
 var pasang=function(){var t=document.getElementById('obr-baris');if(t&&!t.getAttribute('data-react')&&window.ObservasiReact&&window.ObservasiReact.rekap){t.setAttribute('data-react','1');window.ObservasiReact.rekap(t,OU.rekapData)}};
 if(window.ObservasiReact){pasang();return}
 if(typeof muatMalas!=='function'||typeof MALAS_PETA==='undefined'||!MALAS_PETA['js/observasi-react.js'])return;
 muatMalas('js/observasi-react.js').then(pasang,function(){});
}
function obuRekapView(){
 var RA=obuRekapData(OU.kel,true,true),R=RA.filter(function(o){return !o.c}),nContoh=RA.length-R.length,n=R.length,nd=R.filter(function(o){return o.n}).length,obs=R.reduce(function(t,o){return t+o.n},0),avg=obuAvgKelas(R);
 var op=obuRbPilih(),rbNama=op&&OU.kel&&obuTingkat(op)===OU.kel?op.nama:'',cnt={};
 R.forEach(function(o){cnt[o.kat]=(cnt[o.kat]||0)+1});if(OU.rk&&!cnt[OU.rk])OU.rk='';
 var kopt='<option value="">Semua kelas</option>'+Object.keys(KELAS).map(function(k){return '<option value="'+k+'"'+(OU.kel===k?' selected':'')+'>Kelas '+k+'</option>'}).join('');
 var sopt=[['','Urut NIS'],['tinggi','Nilai tertinggi'],['rendah','Nilai terendah']].map(function(x){return '<option value="'+x[0]+'"'+(OU.rs===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('');
 var urut=[4,3,2,1].map(function(l){return OBU_LVL[l].k}).concat([OBU_BELUM]);
 var chips=n?'<div class="obr-chips" role="group" aria-label="Saring kesimpulan"><button type="button" class="obr-chip" data-act="obu-rk" data-v="" aria-pressed="'+!OU.rk+'">Semua <b>'+n+'</b></button>'+urut.filter(function(k){return cnt[k]}).map(function(k){return '<button type="button" class="obr-chip" data-act="obu-rk" data-v="'+esc(k)+'" aria-pressed="'+(OU.rk===k)+'">'+esc(k)+' <b>'+cnt[k]+'</b></button>'}).join('')+'</div>':'';
 var V=RA.filter(function(o){return !OU.rk||o.kat===OU.rk});
 if(OU.rs==='tinggi')V.sort(function(a,b){return (b.n?1:0)-(a.n?1:0)||b.avg-a.avg||obuNisUrut(a,b)});
 else if(OU.rs==='rendah')V.sort(function(a,b){return (b.n?1:0)-(a.n?1:0)||a.avg-b.avg||obuNisUrut(a,b)});
 var LBs=obuLembarDipakai(R);
 var per=LBs.map(function(LB){var xs=R.filter(function(o){return o.per[LB.k]}),a=Math.round(xs.reduce(function(t,o){return t+o.per[LB.k].nilai},0)/xs.length);
  return '<div class="obr-l"><span class="n">'+esc(obuLbSingkat(LB))+'<small>'+esc(LB.nama.split(' \u00b7 ')[0])+'</small></span><span class="v">'+a+'<small>'+xs.length+' siswa</small></span><span class="obr-bar"><i data-s="'+obuLv(obuKat(a))+'" style="width:'+Math.max(2,Math.min(100,a))+'%"></i></span></div>'}).join('');
 var th='<th scope="col">No</th><th scope="col" class="obr-tx">NIS</th><th scope="col" class="obr-tx">Nama Lengkap</th><th scope="col">Kelas</th>'+LBs.map(function(LB){return '<th scope="col">'+esc(obuLbSingkat(LB))+'</th>'}).join('')+'<th scope="col">Rata-rata</th><th scope="col">Kesimpulan</th><th scope="col">PDF</th>';
 var tr=V.map(function(o,i){
  return '<tr'+(o.n?'':' class="obr-kosong"')+'><td>'+(i+1)+'</td><td class="obr-tx mono">'+esc(o.nis||'-')+'</td><th scope="row" class="obr-tx">'+esc(o.nama)+(o.c?' <span class="pill">Contoh</span>':'')+'</th><td>'+esc(o.kelas)+'</td>'+
   LBs.map(function(LB){var x=o.per[LB.k];return x?'<td data-s="'+obuLv(x.kat)+'">'+x.nilai+'</td>':'<td class="obr-na">-</td>'}).join('')+
   (o.n?'<td data-s="'+obuLv(o.kat)+'"><b>'+o.avg+'</b></td><td><span class="pill '+obuPill(o.kat)+'">'+esc(o.kat)+'</span></td><td><button type="button" class="btn small" data-act="obu-rekappdf-siswa" data-v="'+esc(o.key)+'">PDF</button></td>':'<td class="obr-na">-</td><td class="obr-na">Belum dinilai</td><td class="obr-na">-</td>')+'</tr>'}).join('');
 OU.rekapData=V.map(function(o){return {nis:String(o.nis||''),nama:String(o.nama),contoh:!!o.c,kelas:String(o.kelas),key:String(o.key),
  sel:LBs.map(function(LB){var x=o.per[LB.k];return x?{lv:String(obuLv(x.kat)),nilai:x.nilai}:null}),
  hasil:o.n?{lv:String(obuLv(o.kat)),avg:o.avg,pill:obuPill(o.kat),kat:o.kat}:null}});
 setTimeout(obuReactRekap,0);
 var tabel=V.length?'<div class="card"><div class="obr-tw"><table class="obr-bt obr-st"><thead><tr>'+th+'</tr></thead><tbody id="obr-baris">'+tr+'</tbody></table></div></div>':'<div class="card"><p class="muted">Tidak ada siswa dengan kesimpulan ini.</p></div>';
 return '<div class="obr-head"><h2>Rekap nilai</h2><p class="note">Seluruh siswa kelas'+(rbNama?' \u00b7 Rombel <b>'+esc(rbNama)+'</b>':'')+' ditampilkan, termasuk yang belum ada nilainya (tanda -). Nilai terbaru tiap lembar per siswa.'+(nContoh?' <b>'+nContoh+' akun contoh</b> ikut tampil karena diaktifkan admin, tetapi tidak dihitung dalam rata-rata, sebaran, dan unduhan.':'')+'</p></div>'+
  '<div class="obr-filter"><label class="f">Kelas<select id="obukel">'+kopt+'</select></label><label class="f">Urutkan<select id="obusort">'+sopt+'</select></label></div>'+
  (n?'<div class="stats"><div class="card"><span class="label">Siswa</span><b class="mono">'+n+'</b></div><div class="card"><span class="label">Sudah dinilai</span><b class="mono">'+nd+'</b></div><div class="card"><span class="label">Observasi</span><b class="mono">'+obs+'</b></div><div class="card"><span class="label">Rata-rata</span><b class="mono">'+(nd?avg:'-')+'</b></div></div>'+
  (LBs.length?'<div class="card"><span class="label">Rata-rata per lembar</span><div class="obr-lb">'+per+'</div></div>'+'<div class="card"><span class="label">Rincian per bagian</span>'+obuBagHtml(R,LBs)+'</div>':'')+
  '<div class="obr-dl"><button type="button" class="btn small primary" data-act="obu-rekapxls">Unduh rekap nilai (Excel)</button><button type="button" class="btn small primary" data-act="obu-rekappdf">Unduh rekap nilai (PDF)</button></div>'+chips+tabel
  :'<div class="card"><p class="muted">Belum ada siswa'+(OU.kel?' di Kelas '+esc(OU.kel):'')+'. Pilih \u201cSemua kelas\u201d atau periksa daftar akun siswa.</p></div>');
}
function obuRekapXls(){
 if(!needX())return;var kel=OU.kel,R=obuRekapData(kel,true),L=obuRekapSumber(kel).sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts});
 if(!R.length){toast('Belum ada siswa untuk diunduh');return}
 var m=uoMetaRekap(),nm=OBU.lembar.map(function(x){return x.nama.replace(' · ',' - ')});
 var rek=[['No','NIS','Nama Lengkap','Kelas'].concat(nm).concat(['Lembar dinilai','Rata-rata','Kesimpulan'])].concat(R.map(function(o,i){
  return [i+1,o.nis,o.nama,o.kelas].concat(OBU.lembar.map(function(x){return o.per[x.k]?o.per[x.k].nilai:''})).concat([o.n,o.n?o.avg:'',o.n?o.kat:''])}));
 var dft=[['No','NIS','Nama Lengkap','Kelas','Tanggal','Lembar','Judul tugas','Penguji 1','Penguji 2','Jumlah nilai','Jumlah aspek (N)','Nilai','Kesimpulan','Catatan']].concat(L.map(function(r,i){
  var p=obsPay(r),lk=obuKey(r),h=obuHitung(p,lk);
  return [i+1,p.nis||'',r.guru,r.kelas,r.tanggal,obuLb(lk).nama.replace(' · ',' - '),uoMeta(lk,uoSek(r.guruId)).judul,p.penguji||r.pengamat||'',m.penguji2,h.v2?h.sum:'',h.n,r.skor,obuKat(r.skor),p.catatan||'']}));
 var dist={};R.forEach(function(o){if(o.n)dist[o.kat]=(dist[o.kat]||0)+1});
 var n=R.length,nd=R.filter(function(o){return o.n}).length,avg=obuAvgKelas(R);
 var info=[['Rekap Nilai Observasi UKK'],['Tahun pelajaran',m.tahun],['Satuan pendidikan',m.satuan],['Kompetensi keahlian',m.konsentrasi],['Kode',m.kode],['Kelas',kel||'Semua kelas'],['Jumlah siswa',n],['Sudah dinilai',nd],['Belum dinilai',n-nd],['Jumlah observasi',L.length],['Rata-rata nilai siswa',nd?avg:''],[],
  ['Kesimpulan (berdasarkan rata-rata siswa)','Jumlah siswa'],['Sangat Kompeten ('+OBU_LVL[4].ket+')',dist['Sangat Kompeten']||0],['Kompeten ('+OBU_LVL[3].ket+')',dist['Kompeten']||0],['Cukup Kompeten ('+OBU_LVL[2].ket+')',dist['Cukup Kompeten']||0],['Belum Kompeten ('+OBU_LVL[1].ket+')',dist['Belum Kompeten']||0],['Belum dinilai',n-nd],[],
  ['Rata-rata per lembar','Rata-rata','Jumlah siswa']].concat(OBU.lembar.map(function(x,i){var xs=R.filter(function(o){return o.per[x.k]});return [nm[i],xs.length?Math.round(xs.reduce(function(t,o){return t+o.per[x.k].nilai},0)/xs.length):'',xs.length]}))
  .concat([[],['Catatan','Nilai akhir tiap observasi = jumlah nilai semua aspek / N. Rata-rata siswa = rata-rata nilai lembar yang sudah dinilai (observasi terbaru per lembar).'],['Penguji 1','Nama akun yang mengisi observasi'],['Penguji 2',m.penguji2]]);
 var bg=obuBagXls(R);
 book([['Rekap Nilai',rek,[5,14,26,10,24,24,24,24,12,11,16]],['Rincian Bagian',bg[0],bg[1]],['Daftar Observasi',dft,[5,14,26,10,12,24,44,22,14,12,14,8,16,36]],['Ringkasan',info,[40,22,14]]],'Rekap_Nilai_Observasi_UKK'+(kel?'_'+slug(kel):''));
}

/* ---- Rekap PDF: kelas dan individu ----
   PDF kelas (A4 mendatar): satu baris per siswa, kolom nilai tiap lembar yang sudah dipakai, rata-rata, kesimpulan, lalu ringkasan dan pengesahan.
   PDF individu (A4 tegak): identitas, nilai tiap lembar (tanggal, penguji, nilai, kesimpulan), rata-rata per bagian A-D, rata-rata akhir, catatan, pengesahan.
   Sumber sama dengan Rekap nilai di layar dan Excel (obuRekapData: observasi terbaru tiap lembar per siswa, mengikuti filter kelas). */
function obuLembarDipakai(R){return OBU.lembar.filter(function(LB){return R.some(function(o){return o.per[LB.k]})})}
function obuLembarPendek(LB){var a=LB.nama.split(' · ');return a.length>1?a[0]+'\n'+a[1]:LB.nama}
function obuRekapKop(doc,judul,m,ys){
 var W=doc.internal.pageSize.getWidth();
 doc.setFont('helvetica','bold').setFontSize(13).setTextColor(0).text('UJI KOMPETENSI KEAHLIAN',W/2,15,{align:'center'});
 doc.setFontSize(12).text(judul,W/2,21,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(10).text('TAHUN PELAJARAN '+m.tahun,W/2,27,{align:'center'});
 doc.autoTable({startY:32,theme:'plain',styles:{fontSize:9.5,cellPadding:.8,textColor:0},columnStyles:{0:{cellWidth:44}},body:[['Satuan Pendidikan',': '+m.satuan],['Kompetensi Keahlian',': '+m.konsentrasi],['Kode',': '+m.kode]].concat(ys||[])});
 return doc.lastAutoTable.finalY+4;
}
/* Pengesahan: tempat dan tanggal, Penguji 1 (nama pengisi) dan Penguji 2 (acuan Tim AHASS). Pindah halaman bila tidak muat. */
/* Keterangan kaki PDF: judul tebal + butir bernomor, tiap butir satu baris (lanjutan menjorok) */
function obuKetPdf(doc,baris,x,y,w){
 var lh=3.7;
 doc.setFont('helvetica','bold').setFontSize(8).setTextColor(60).text('Keterangan:',x,y);
 doc.setFont('helvetica','normal');y+=lh+0.5;
 baris.forEach(function(t,i){doc.splitTextToSize((i+1)+'. '+t,w).forEach(function(ln,j){doc.text(j?'    '+ln:ln,x,y);y+=lh})});
 doc.setTextColor(0);return y}
function obuRekapSah(doc,y,m,peng1){
 var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 if(y+44>H-16){doc.addPage();y=20}
 var rx=W-14-90,mid=rx+45;
 doc.setFont('helvetica','normal').setFontSize(9).setTextColor(0).text(m.tempat+', '+obuTglPanjang(ymd(Date.now())),W-14,y+2,{align:'right'});
 doc.setFont('helvetica','bold').setFontSize(10).text('PENGUJI',rx+45,y+9,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(9).text('Penguji 1',rx+22,y+15,{align:'center'}).text('Penguji 2',mid+22,y+15,{align:'center'});
 doc.line(rx+2,y+34,mid-3,y+34);doc.line(mid+3,y+34,rx+88,y+34);
 doc.setFontSize(8.5);
 doc.text(doc.splitTextToSize(peng1||'-',41).slice(0,2),rx+22,y+37.5,{align:'center'});
 doc.text(doc.splitTextToSize(m.penguji2||'-',41).slice(0,2),mid+22,y+37.5,{align:'center'});
 return y+44;
}
function obuRekapPdfKelas(){
 if(!needP())return;
 var kel=OU.kel,R=obuRekapData(kel,true);
 if(!R.length){toast('Belum ada siswa untuk diunduh');return}
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'}),m=uoMetaRekap(),LBs=obuLembarDipakai(R);
 var y=obuRekapKop(doc,'REKAP NILAI OBSERVASI PRAKTIK',m,[['Kelas',': '+(kel?'Kelas '+kel:'Semua kelas')],['Jumlah siswa',': '+R.length]]);
 var n=R.length,avg=obuAvgKelas(R);
 var body=R.map(function(o,i){return [String(i+1),o.nis||'',o.nama,o.kelas].concat(LBs.map(function(LB){return o.per[LB.k]?String(o.per[LB.k].nilai):'-'})).concat([o.n+'/'+LBs.length,o.n?String(o.avg):'-',o.n?o.kat:'-'])});
 var foot=[[{content:'Rata-rata',colSpan:4,styles:{halign:'right'}}].concat(LBs.map(function(LB){var xs=R.filter(function(o){return o.per[LB.k]});return xs.length?String(Math.round(xs.reduce(function(t,o){return t+o.per[LB.k].nilai},0)/xs.length)):'-'})).concat(['',String(avg),obuKat(avg)])];
 var cs={0:{cellWidth:10,halign:'center'},1:{cellWidth:24,halign:'center'},3:{cellWidth:16,halign:'center'}};
 LBs.forEach(function(x,i){cs[4+i]={halign:'center'}});
 cs[4+LBs.length]={cellWidth:20,halign:'center'};cs[5+LBs.length]={cellWidth:20,halign:'center'};cs[6+LBs.length]={cellWidth:34,halign:'center'};
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:8.5,cellPadding:1.6,lineColor:60,lineWidth:.2,textColor:0,valign:'middle'},
  headStyles:{fillColor:235,textColor:0,fontStyle:'bold',halign:'center',valign:'middle'},footStyles:{fillColor:245,textColor:0,fontStyle:'bold',halign:'center'},showFoot:'lastPage',
  columnStyles:cs,head:[['No','NIS','Nama Lengkap','Kelas'].concat(LBs.map(obuLembarPendek)).concat(['Lembar dinilai','Rata-rata','Kesimpulan'])],body:body,foot:foot});
 y=doc.lastAutoTable.finalY+5;
 var dist={};R.forEach(function(o){if(o.n)dist[o.kat]=(dist[o.kat]||0)+1});
 var H=doc.internal.pageSize.getHeight();if(y+50>H-16){doc.addPage();y=20}
 var ySum=y;
 doc.setFont('helvetica','bold').setFontSize(9).text('Ringkasan kesimpulan (rata-rata siswa)',14,y+2);
 doc.autoTable({startY:y+4,tableWidth:90,margin:{left:14},theme:'grid',styles:{fontSize:8.5,cellPadding:1.3,lineColor:60,lineWidth:.2,textColor:0},headStyles:{fillColor:235,textColor:0,fontStyle:'bold'},columnStyles:{1:{halign:'center',cellWidth:20}},
  head:[['Kesimpulan','Siswa']],body:[4,3,2,1].map(function(l){return [OBU_LVL[l].k+' ('+OBU_LVL[l].ket+')',String(dist[OBU_LVL[l].k]||0)]}).concat([['Belum dinilai',String(R.filter(function(o){return !o.n}).length)]])});
 y=doc.lastAutoTable.finalY+3;
 obuKetPdf(doc,['Nilai observasi = jumlah nilai semua aspek dibagi jumlah aspek.','Nilai per lembar = observasi terbaru pada lembar tersebut.','Rata-rata = rata-rata dari lembar yang sudah dinilai.','Tanda "-" = belum dinilai.'],14,y+3,W0(doc)-28-100);
 doc.setTextColor(0);
 var pg=[];R.forEach(function(o){Object.keys(o.per).forEach(function(k){var a=obsPay(o.per[k].r).penguji||o.per[k].r.pengamat||'';if(a&&pg.indexOf(a)<0)pg.push(a)})});
 obuRekapSah(doc,ySum,m,pg.slice(0,2).join(', '));
 obuRekapPdfBagian(doc,R,LBs,m);
 obuPdfFooter(doc,m);
 doc.save('Rekap_Nilai_Observasi_UKK_'+(kel?slug(kel):'semua_kelas')+'.pdf');
}
function W0(doc){return doc.internal.pageSize.getWidth()}
/* rata-rata nilai aspek per bagian (A, B, C, D) dalam satu observasi; '-' bila belum ada nilai sah atau observasi lama */
function obuRataBagian(r,lk){
 var p=obsPay(r),LB=obuLb(lk),o={};
 LB.grup.forEach(function(g){var m=/^\s*([A-D])\b/i.exec(g.g);if(!m)return;
  var v=g.items.map(function(i){return p.nilai[i.id]}).filter(function(x){return p.v===2&&typeof x==='number'&&isFinite(x)});
  o[m[1].toUpperCase()]=v.length?Math.round(v.reduce(function(t,x){return t+x},0)/g.items.length):'-'});
 return o;
}
function obuRekapPdfSiswa(key){
 if(!needP())return;
 var o=obuRekapData(OU.kel,false,true).filter(function(x){return x.key===key})[0];
 if(!o||!o.n){toast('Belum ada observasi untuk siswa ini');return}
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),m=uoMeta(Object.keys(o.per)[0],''),LBs=obuLembarDipakai([o]);
 var y=obuRekapKop(doc,'REKAP HASIL OBSERVASI PESERTA',m,[['Nama Peserta',': '+o.nama],['Nomor Peserta (NIS)',': '+(o.nis||'-')],['Kelas',': '+o.kelas]]);
 var body=LBs.map(function(LB,i){var x=o.per[LB.k],p=obsPay(x.r);
  return [String(i+1),LB.nama.split(' · ').slice(1).join(' · ')||LB.nama,obuTglPanjang(x.r.tanggal),p.penguji||x.r.pengamat||'-',String(x.nilai),x.kat]});
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9,cellPadding:1.8,lineColor:60,lineWidth:.2,textColor:0,valign:'middle'},headStyles:{fillColor:235,textColor:0,fontStyle:'bold',halign:'center'},
  footStyles:{fillColor:245,textColor:0,fontStyle:'bold'},showFoot:'lastPage',
  columnStyles:{0:{cellWidth:10,halign:'center'},2:{cellWidth:30},3:{cellWidth:32},4:{cellWidth:16,halign:'center'},5:{cellWidth:32,halign:'center'}},
  head:[['No','Lembar / tugas','Tanggal','Penguji','Nilai','Kesimpulan']],body:body,
  foot:[[{content:'Rata-rata ('+o.n+' dari '+LBs.length+' lembar)',colSpan:4,styles:{halign:'right'}},{content:String(o.avg),styles:{halign:'center'}},{content:o.kat,styles:{halign:'center'}}]]});
 y=doc.lastAutoTable.finalY+6;
 /* rata-rata per bagian */
 var H=doc.internal.pageSize.getHeight();if(y+40>H-16){doc.addPage();y=20}
 doc.setFont('helvetica','bold').setFontSize(10).setTextColor(0).text('Rata-rata nilai per bagian',14,y);
 var bb=LBs.map(function(LB){var b=obuRataBagian(o.per[LB.k].r,LB.k);return [LB.nama.split(' · ')[0],b.A==null?'-':String(b.A),b.B==null?'-':String(b.B),b.C==null?'-':String(b.C),b.D==null?'-':String(b.D)]});
 doc.autoTable({startY:y+3,theme:'grid',styles:{fontSize:9,cellPadding:1.6,lineColor:60,lineWidth:.2,textColor:0,halign:'center'},headStyles:{fillColor:235,textColor:0,fontStyle:'bold'},columnStyles:{0:{halign:'left',cellWidth:34}},
  head:[['Lembar','A. Persiapan','B. Proses kerja','C. K3 dan lingkungan','D. Hasil dan waktu']],body:bb});
 y=doc.lastAutoTable.finalY+4;
 var cat=LBs.map(function(LB){var c=obsPay(o.per[LB.k].r).catatan;return c?LB.nama.split(' · ')[0]+': '+c:''}).filter(Boolean);
 doc.setFont('helvetica','normal').setFontSize(8).setTextColor(90).text(doc.splitTextToSize('Rentang nilai: '+obuKriTeks(0)+'. Nilai tiap lembar = jumlah nilai semua aspek / jumlah aspek; rata-rata dihitung dari lembar yang sudah dinilai.',W0(doc)-28),14,y+2);
 y+=10;doc.setTextColor(0);
 if(cat.length){doc.setFontSize(9);var ln=doc.splitTextToSize('Catatan penguji — '+cat.join('; '),W0(doc)-28);doc.text(ln,14,y+2);y+=ln.length*4.5+2}
 var pg=[];LBs.forEach(function(LB){var a=obsPay(o.per[LB.k].r).penguji||o.per[LB.k].r.pengamat||'';if(a&&pg.indexOf(a)<0)pg.push(a)});
 obuRekapSah(doc,y+6,m,pg.slice(0,2).join(', '));
 obuPdfFooter(doc,m);
 doc.save('Rekap_Observasi_UKK_'+slug(o.nama)+'.pdf');
}

/* ---- Aksi ---- */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,v=b.dataset.v;if(a.indexOf('obu-')!==0)return;
 if(!can('observasi'))return;
 if(a==='obu-new'){if(!obuRbPilih()){toast('Pilih rombel / kelas dulu');return}OU.d=obuBaruIsi();OU.ds=[OU.d];OU.mode='form';render();window.scrollTo(0,0)}
 else if(a==='obu-edit'){var r=(S.observasi||[]).find(function(x){return x.id===v});if(!r||r.tipe!=='ukk'||!obsBoleh(r))return;OU.d=obuDraftDari(r);OU.ds=[OU.d];OU.mode='form';render();window.scrollTo(0,0)}
 else if(a==='obu-view'){var r2=(S.observasi||[]).find(function(x){return x.id===v});if(!r2)return;OU.view=r2;OU.mode='view';render();window.scrollTo(0,0)}
 else if(a==='obu-back'){OU.mode='list';OU.view=null;render();window.scrollTo(0,0)}
 else if(a==='obu-cancel'){if(OU.d&&obuHitung(OU.d,OU.d.lembar).done&&!uiOk('obucancel','Batalkan observasi?\nIsian yang belum disimpan akan hilang.',b,{ok:'Batalkan',cancel:'Kembali',danger:true}))return;obuLanjut();render();window.scrollTo(0,0)}
 else if(a==='obu-set'&&OU.d){
  var sk=parseInt(v,10),id=b.dataset.id,card=b.closest('.item'),LV=OBU_LVL[sk],cur=OU.d.nilai[id];
  OU.d.lvl[id]=sk;if(!obuValid(sk,cur))delete OU.d.nilai[id];
  card.dataset.s=sk;$$('.seg button',card).forEach(function(x){x.setAttribute('aria-pressed',String(parseInt(x.dataset.v,10)===sk))});
  var ket=card.querySelector('.obu-ket'),inp=card.querySelector('.obu-nil');
  if(ket){ket.textContent=obuKet(sk);ket.classList.remove('bad')}
  if(inp){inp.disabled=false;inp.min=LV.min;inp.max=LV.max;inp.placeholder=LV.min+'-'+LV.max;if(!obuValid(sk,cur))inp.value='';inp.setAttribute('aria-invalid','false');inp.focus()}
  obuSync()}
 else if(a==='obu-slot'&&OU.d&&OU.ds&&obuGanda()){
  if(v==='siswa'||v==='job'){if(!obuTambah(v))return}
  else{var t0=OU.ds[parseInt(v,10)];if(!t0)return;OU.d=t0}
  render();window.scrollTo(0,0)}
 else if(a==='obu-scan'&&OU.d&&OU.mode==='form')obuScanSiswa();
 else if(a==='obu-save'&&OU.d)obuSave();
 else if(a==='obu-del')obuDelete(v);
 else if(a==='obu-pdf')obuBusy(b,function(){obuPdf(v)});
 else if(a==='obu-kosong'){var d3=b.closest('details.obu-exp');if(d3)d3.removeAttribute('open');obuBusy(b,function(){obuPdfKosong(v==='semua'?obuLembarTampil().map(function(x){return x.k}):[OU.lembar])})}
 else if(a==='obu-xls'){var d1=b.closest('details.obu-exp');if(d1)d1.removeAttribute('open');obuBusy(b,obuXls)}
 else if(a==='obu-next')obuKeBelum();
 else if(a==='obu-rekap'){var t2=obuTingkat(obuRbPilih());if(t2)OU.kel=t2;OU.rk='';OU.mode='rekap';render();window.scrollTo(0,0)}
 else if(a==='obu-rk'){OU.rk=(OU.rk===v?'':v);render()}
 else if(a==='obu-rekappdf'){obuBusy(b,obuRekapPdfKelas)}
 else if(a==='obu-rekappdf-siswa'){obuBusy(b,function(){obuRekapPdfSiswa(v)})}
 else if(a==='obu-rekapxls'){var d2=b.closest('details.obu-exp');if(d2)d2.removeAttribute('open');obuBusy(b,obuRekapXls)}
});
document.addEventListener('click',function(e){var o=document.querySelector('details.obu-exp[open]');if(o&&!o.contains(e.target))o.removeAttribute('open')});
document.addEventListener('input',function(e){
 var t=e.target;if(!OU.d||OU.mode!=='form')return;
 if(t.dataset&&t.dataset.obu&&t.tagName!=='SELECT')OU.d[t.dataset.obu]=t.value;
 else if(t.classList&&t.classList.contains('obu-cat'))OU.d.cat[t.dataset.id]=t.value;
 else if(t.classList&&t.classList.contains('obu-nil')){
  var nid=t.dataset.id,nl=OU.d.lvl[nid],raw=t.value;
  if(raw==='')delete OU.d.nilai[nid];else OU.d.nilai[nid]=Number(raw);
  var bd=raw!==''&&!obuValid(nl,OU.d.nilai[nid]),kt=t.closest('.item').querySelector('.obu-ket'),LN=OBU_LVL[nl];
  t.setAttribute('aria-invalid',String(bd));
  if(kt){kt.textContent=bd&&LN?'Nilai harus '+LN.min+'-'+LN.max+' ('+obuKet(nl)+')':obuKet(nl);kt.classList.toggle('bad',bd)}
  obuSync();
 }
});
document.addEventListener('change',function(e){
 var t=e.target;
 if(t.id==='obuq'){OU.q=t.value;render();return}
 if(t.id==='obukel'){OU.kel=t.value;OU.rk='';render();return}
 if(t.id==='obusort'){OU.rs=t.value;render();return}
 if(t.id==='oburb'){OU.rb=t.value;OU.q='';render();return}
 if(t.id==='obulb'){OU.lembar=OBU.lb[t.value]?t.value:'vario';render();return}
 if(!OU.d||OU.mode!=='form'||!t.dataset||!t.dataset.obu)return;
 if(t.dataset.obu==='lembar'){if(OBU.lb[t.value]&&t.value!==OU.d.lembar&&obuGanda()&&!OU.d.id){OU.d.lembar=t.value;obuIsiAwal(OU.d);render()}return}
 OU.d[t.dataset.obu]=t.value;
 if(t.dataset.obu==='nis'&&typeof nisFormat==='function'){OU.d.nis=nisFormat(t.value)||t.value.trim();t.value=OU.d.nis}
 if(t.dataset.obu==='sel'){var u=S.users.find(function(x){return x.id===t.value});if(u&&u.kelas&&KELAS[u.kelas])OU.d.kelas=u.kelas;if(u){var nn='';try{nn=typeof akNis==='function'?akNis(u):''}catch(er){}OU.d.nis=nn||''}else if(!t.value)OU.d.nis='';render()}
 else if(t.dataset.obu==='kelas'){var cu=S.users.find(function(x){return x.id===OU.d.sel});if(cu&&cu.kelas!==OU.d.kelas){OU.d.sel='';OU.d.nis=''}render()}
});

/* ---- Menu, tab, dan tombol kembali ---- */
var _viewKatU=viewKatalog;
viewKatalog=function(){
 if(S.tab==='observasi-ukk'&&can('observasi'))return viewObservasiUkk();
 return _viewKatU.apply(this,arguments);
};
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('observasi-ukk')<0)NAVTABS.push('observasi-ukk');
var _renderU=render;
render=function(){
 _renderU.apply(this,arguments);
 try{
  if(!S.user||!can('observasi'))return;
  var sb=document.querySelector('.sbody');if(!sb||sb.querySelector('[data-v="observasi-ukk"]'))return;
  var cur=V.mode==='list'?S.tab:'';
  var html='<button type="button" class="srow" data-act="menu" data-v="observasi-ukk"'+(cur==='observasi-ukk'?' aria-current="page"':'')+'><span class="ico">'+svg(ICO['observasi-ukk'],22)+'</span><span class="st"><b>Observasi UKK</b><small>Lembar skala 1-4 dan rekap nilai</small></span>'+svg(ICO.chev,18)+'</button>';
  var ks=sb.querySelectorAll('[data-v^="kelas:"]'),ref=ks.length?ks[ks.length-1]:null;
  if(ref)ref.insertAdjacentHTML('afterend',html);
  else{var chips=[].slice.call(sb.querySelectorAll('.chip')),sesi=chips.filter(function(c){return /Sesi/.test(c.textContent)})[0];if(sesi)sesi.insertAdjacentHTML('beforebegin',html);else sb.insertAdjacentHTML('beforeend',html)}
 }catch(err){}
};
window.addEventListener('load',function(){
 if(typeof bkBack!=='function')return;
 var b0=bkBack;
 bkBack=function(){
  if(S.user&&S.tab==='observasi-ukk'&&OU.mode!=='list'&&!document.querySelector('.ui-ov')){
   var c=document.querySelector('[data-act="obu-cancel"]');
   if(c){c.click();return}
   OU.mode='list';OU.d=null;OU.ds=null;OU.view=null;render();return;
  }
  return b0.apply(this,arguments);
 };
});

/* ---- Draf otomatis: isian form bertahan saat halaman di-refresh ----
   Sebelumnya OU (mode, siswa, nilai per aspek) hanya ada di memori, jadi refresh membuka lagi daftar observasi dan isian hilang.
   Kini selama form terbuka, isiannya disimpan di perangkat (localStorage tbsm-obu-draf:<id akun>, berlaku 24 jam) dan dipulihkan
   saat tab Observasi UKK dibuka lagi. Draf dihapus otomatis setelah Simpan atau Batal. */
var OBU_DRAF={tmr:0,ttl:24*3600*1000,pulih:''};
function obuDrafKey(){return 'tbsm-obu-draf:'+((S.user&&S.user.id)||'')}
function obuDrafSimpan(){
 if(!S.user)return;
 try{
  var k=obuDrafKey();
  if(OU.mode==='form'&&OU.d&&OU.ds&&OU.ds.length&&S.tab==='observasi-ukk'){
   localStorage.setItem(k,JSON.stringify({t:Date.now(),i:Math.max(0,OU.ds.indexOf(OU.d)),ds:OU.ds,lembar:OU.lembar,rb:OU.rb,kel:OU.kel}));
  }else if(OBU_DRAF.pulih===S.user.id&&(OU.mode!=='form'||!OU.d)){localStorage.removeItem(k)}
 }catch(e){}
}
function obuDrafTunda(){clearTimeout(OBU_DRAF.tmr);OBU_DRAF.tmr=setTimeout(obuDrafSimpan,350)}
function obuDrafPulih(){
 if(!S.user)return;
 if(OBU_DRAF.pulih===S.user.id)return;
 /* akun berganti: jangan membawa form akun sebelumnya */
 if(OBU_DRAF.pulih&&OBU_DRAF.pulih!==S.user.id){OU.mode='list';OU.d=null;OU.ds=null;OU.view=null}
 OBU_DRAF.pulih=S.user.id;
 if(OU.mode!=='list'||OU.d)return;
 try{
  var x=JSON.parse(localStorage.getItem(obuDrafKey())||'null');
  if(!x||!Array.isArray(x.ds)||!x.ds.length||Date.now()-x.t>OBU_DRAF.ttl){localStorage.removeItem(obuDrafKey());return}
  var ds=x.ds.filter(function(d){
   if(!d||typeof d!=='object'||!OBU.lb[d.lembar]||!d.lvl||!d.nilai)return false;
   if(d.id&&!(S.observasi||[]).some(function(r){return r.id===d.id&&r.tipe==='ukk'}))return false;
   return true;
  });
  if(!ds.length){localStorage.removeItem(obuDrafKey());return}
  var i=Math.min(Math.max(+x.i||0,0),ds.length-1);
  if(!OU.rb&&x.rb)OU.rb=x.rb;
  if(!OU.kel&&x.kel)OU.kel=x.kel;
  if(x.lembar&&OBU.lb[x.lembar])OU.lembar=x.lembar;
  OU.ds=ds;OU.d=ds[i];OU.mode='form';
  setTimeout(function(){toast('Isian observasi dipulihkan')},300);
 }catch(e){}
}
['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){if(OU.mode==='form')obuDrafTunda();else if(OU.d===null&&OBU_DRAF.pulih)obuDrafTunda()},true)});
var _renderDraf=render;
render=function(){var r=_renderDraf.apply(this,arguments);obuDrafTunda();return r};
window.addEventListener('pagehide',function(){clearTimeout(OBU_DRAF.tmr);obuDrafSimpan()});
document.addEventListener('visibilitychange',function(){if(document.hidden){clearTimeout(OBU_DRAF.tmr);obuDrafSimpan()}});
