/** Pemilih lokasi di peta (Leaflet dimuat saat dibutuhkan). Sama dengan pkLeaflet dan pkPeta di pkl.js versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Sumber = { css: string; cssSri: string; js: string; jsSri: string };
const jendela = () => window as unknown as D;

export function muatLeaflet(tunggu: D, S: Sumber, cb: (ok: boolean) => void) {
  if (typeof window !== 'undefined' && jendela().L && jendela().L.map) return cb(true);
  if (tunggu._leaf) { tunggu._leaf.push(cb); return; }
  tunggu._leaf = [cb];
  const c = document.createElement('link'), s = document.createElement('script'),
    fin = (ok: boolean) => {
      const q = tunggu._leaf; tunggu._leaf = null;
      if (!ok) { try { c.remove(); s.remove(); } catch { /* sudah dilepas */ } }
      q.forEach((f: (ok: boolean) => void) => f(ok));
    };
  c.rel = 'stylesheet'; c.href = S.css; c.integrity = S.cssSri; c.crossOrigin = 'anonymous'; document.head.appendChild(c);
  s.src = S.js; s.integrity = S.jsSri; s.crossOrigin = 'anonymous';
  s.onload = () => fin(!!(jendela().L && jendela().L.map)); s.onerror = () => fin(false); document.head.appendChild(s);
}

export type AlatPeta = { f: D | null | undefined; muat(cb: (ok: boolean) => void): void; pakai(lat: number, lng: number, pesan: string): void };
export function pilih(A: AlatPeta) {
  const f = A.f || {}, angka = (v: unknown) => parseFloat(String(v == null ? '' : v).replace(',', '.')),
    la = angka(f.lat), ln = angka(f.lng), ada = isFinite(la) && isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180,
    rad = +f.radius || 200, pos = ada ? [la, ln] : [-6.9175, 107.6191];
  const ov = document.createElement('div');
  ov.className = 'pk-peta'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Pilih lokasi di peta');
  ov.innerHTML = '<div class="pk-peta-bar"><form class="pk-peta-cari"><input type="search" placeholder="Cari nama tempat atau alamat" aria-label="Cari lokasi" enterkeyhint="search"><button type="submit" class="btn small">Cari</button></form></div>' +
    '<div class="pk-peta-map" id="pk-peta-map"></div>' +
    '<div class="pk-peta-ft"><div class="note" data-pkp="info">Memuat peta…</div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-pkp="ok">Gunakan lokasi ini</button><button type="button" class="btn" data-pkp="gps">Lokasi saya</button><button type="button" class="btn" data-pkp="x">Batal</button></div></div>';
  document.body.appendChild(ov);
  const cari = (q: string) => ov.querySelector(q) as D;
  const info = cari('[data-pkp="info"]');
  let map: D | null = null, cur: number[] | null = null;
  const tutup = () => { if (map) { try { map.remove(); } catch { /* peta belum utuh */ } } ov.remove(); };
  cari('[data-pkp="x"]').addEventListener('click', tutup);
  A.muat((ok) => {
    if (!ok) { info.textContent = 'Peta gagal dimuat (perlu internet). Gunakan "Pakai lokasi saya" atau tempel koordinat dari Google Maps ke kolom Lintang.'; return; }
    const L = jendela().L;
    map = L.map('pk-peta-map').setView(pos, ada ? 17 : 13) as D;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const mk = L.marker(pos, { draggable: true, icon: L.divIcon({ className: 'pk-pin', html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 28] }) }).addTo(map),
      ring = L.circle(pos, { radius: rad, color: '#0a8f4e', weight: 2, fillOpacity: 0.12 }).addTo(map);
    const set = (a: number, b: number, geser?: boolean) => {
      cur = [a, b]; mk.setLatLng(cur); ring.setLatLng(cur);
      if (geser) (map as D).setView(cur, Math.max((map as D).getZoom(), 17));
      info.textContent = 'Lintang ' + a.toFixed(6) + ' · Bujur ' + b.toFixed(6) + ' · lingkaran hijau = radius absen ' + rad + ' m';
    };
    set(pos[0], pos[1]);
    if (!ada) info.textContent = 'Ketuk peta atau geser pin ke tempat PKL. Bisa juga cari alamat di atas.';
    map.on('click', (e: D) => set(e.latlng.lat, e.latlng.lng));
    mk.on('dragend', () => { const p = mk.getLatLng(); set(p.lat, p.lng); });
    setTimeout(() => { if (map) map.invalidateSize(); }, 60);
    cari('form').addEventListener('submit', (e: Event) => {
      e.preventDefault();
      const q = cari('input').value.trim(); if (!q) return;
      info.textContent = 'Mencari…';
      fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q)).then((r) => r.json()).then((a) => {
        if (!a || !a[0]) { info.textContent = 'Tempat tidak ditemukan. Coba kata kunci lain.'; return; }
        set(+a[0].lat, +a[0].lon, true);
      }).catch(() => { info.textContent = 'Pencarian gagal (perlu internet).'; });
    });
    cari('[data-pkp="gps"]').addEventListener('click', () => {
      if (!navigator.geolocation) { info.textContent = 'Perangkat tidak mendukung lokasi.'; return; }
      info.textContent = 'Mengambil lokasi…';
      navigator.geolocation.getCurrentPosition((p) => set(p.coords.latitude, p.coords.longitude, true),
        () => { info.textContent = 'Lokasi tidak tersedia. Aktifkan izin lokasi.'; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
    cari('[data-pkp="ok"]').addEventListener('click', () => {
      if (!cur) return;
      const [a, b] = cur; tutup(); A.pakai(a, b, 'Lokasi dipilih dari peta.');
    });
  });
}
