// Pemilih titik sekolah di peta (Leaflet + OpenStreetMap), dengan radius yang bisa digeser.
// Hasilnya hanya mengisi form; tombol Simpan tetap yang menyimpan.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Teks "lintang, bujur" menjadi pasangan angka. `lain` = pembaca tautan Google Maps (sama dengan Tempat PKL). */
export function bacaTitik(v: unknown, lain?: (v: unknown) => number[] | null): number[] | null {
  const pr = lain?.(v);
  if (pr) return pr;
  const m = /^\s*(-?\d{1,3}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/.exec(String(v || ''));
  if (!m) return null;
  const la = +m[1]!.replace(',', '.'), ln = +m[2]!.replace(',', '.');
  return Math.abs(la) <= 90 && Math.abs(ln) <= 180 ? [la, ln] : null;
}

export type AlatPeta = {
  form: D;
  gambar(ov: HTMLElement, data: { radius: number; info: string }): void;
  muat(cb: (ok: boolean) => void): void;
  tempel(v: string): number[] | null;
  pakai(lat: number, lng: number, radius: number): void;
};

export function pilihTitik(A: AlatPeta) {
  const F = A.form, angka = (v: unknown) => parseFloat(String(v == null ? '' : v).replace(',', '.')),
    la = angka(F.lat), ln = angka(F.lng), ada = isFinite(la) && isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180,
    pos = ada ? [la, ln] : [-6.9175, 107.6191];
  let rad = Math.max(30, Math.min(1000, +F.radius || 150));
  const ov = document.createElement('div');
  ov.className = 'aks-peta'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Pilih titik sekolah di peta');
  const data = { radius: rad, info: 'Memuat peta…' };
  const gambar = () => A.gambar(ov, data), ket = (t: string) => { data.info = t; gambar(); };
  document.body.appendChild(ov); gambar();
  const cari = (q: string) => ov.querySelector(q) as unknown as D;
  const rg = cari('[data-akp="rad"]');
  let map: D | null = null, cur: number[] | null = ada ? pos.slice() : null, ring: D | null = null;
  const tutup = () => {
    document.removeEventListener('keydown', escape, true);
    if (map) { try { map.remove(); } catch { /* peta belum utuh */ } map = null; }
    ov.remove();
  };
  const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); tutup(); } };
  document.addEventListener('keydown', escape, true);
  cari('[data-akp="x"]').addEventListener('click', tutup);
  rg.addEventListener('input', () => { rad = +rg.value || rad; data.radius = rad; gambar(); ring?.setRadius(rad); });
  A.muat((ok) => {
    if (!document.body.contains(ov)) return;
    if (!ok) { ket('Peta gagal dimuat (perlu internet). Gunakan "Pakai lokasi saya" atau tempel koordinat dari Google Maps ke kolom Lintang.'); return; }
    const L = (globalThis as unknown as D).L;
    map = L.map('aks-peta-map').setView(pos, ada ? 17 : 14) as D;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const mk = L.marker(pos, { draggable: true, icon: L.divIcon({ className: 'pk-pin', html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 28] }) }).addTo(map);
    ring = L.circle(pos, { radius: rad, color: '#0a8f4e', weight: 2, fillOpacity: 0.12 }).addTo(map) as D;
    const set = (a: number, b: number, geser?: boolean, teks?: string) => {
      cur = [a, b]; mk.setLatLng(cur); ring!.setLatLng(cur);
      if (geser) map!.setView(cur, Math.max(map!.getZoom(), 17));
      ket((teks || '') + 'Lintang ' + a.toFixed(6) + ' · Bujur ' + b.toFixed(6) + ' · lingkaran hijau = zona absen');
    };
    if (ada) set(pos[0]!, pos[1]!); else ket('Ketuk peta atau geser pin ke lokasi sekolah. Bisa juga cari alamat di atas.');
    map.on('click', (e: D) => set(e.latlng.lat, e.latlng.lng));
    mk.on('dragend', () => { const p = mk.getLatLng(); set(p.lat, p.lng); });
    setTimeout(() => { if (map) map.invalidateSize(); }, 60);
    cari('form').addEventListener('submit', (e: Event) => {
      e.preventDefault();
      const q = String(cari('input[type="search"]').value).trim(); if (!q) return;
      const t = A.tempel(q);
      if (t) { set(t[0]!, t[1]!, true); return; }
      ket('Mencari…');
      fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q)).then((r) => r.json()).then((a) => {
        if (!a || !a[0]) { ket('Tempat tidak ditemukan. Coba kata kunci lain.'); return; }
        set(+a[0].lat, +a[0].lon, true);
      }).catch(() => ket('Pencarian gagal (perlu internet).'));
    });
    cari('[data-akp="gps"]').addEventListener('click', () => {
      if (!navigator.geolocation) { ket('Perangkat tidak mendukung lokasi.'); return; }
      ket('Mengambil lokasi…');
      navigator.geolocation.getCurrentPosition((p) => set(p.coords.latitude, p.coords.longitude, true, 'Akurasi ±' + Math.round(p.coords.accuracy) + ' m. '),
        () => ket('Lokasi tidak tersedia. Aktifkan izin lokasi.'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
    cari('[data-akp="ok"]').addEventListener('click', () => {
      if (!cur) { ket('Ketuk peta dulu untuk menandai titik sekolah.'); return; }
      A.pakai(+cur[0]!.toFixed(6), +cur[1]!.toFixed(6), rad);
      tutup();
    });
  });
}
