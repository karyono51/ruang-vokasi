// Tahap F: kamera bersama (selfie absen, foto bukti LKPD dan UKK) serta pengecil foto. Dipakai lewat PklInti.kameraBersama.
// Penyambung global ldOpenCam dan ldCompress tetap di js/lkpd-drive.js.

export type Hadap = 'user' | 'environment';
/** Batas hasil foto. Dibaca saat gambar selesai dimuat, karena soal-gambar.js mengubahnya sementara. */
export type Batas = { SIDE: number; MAXC: number };
export type AlatKamera = { svg: (isi: string, ukuran: number) => string; ikon: Record<string, string>; toast: (pesan: string) => void };

export function kompres(file: Blob, batas: Batas, cb: (data: string | null) => void): void {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onerror = () => { URL.revokeObjectURL(url); cb(null); };
  img.onload = () => {
    let side = batas.SIDE, out: string | null = null;
    for (let t = 0; t < 4 && !out; t++) {
      const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      for (let q = 0.7; q >= 0.4; q -= 0.1) {
        const u = c.toDataURL('image/jpeg', q);
        if (u.length <= batas.MAXC) { out = u; break; }
      }
      side = Math.round(side * 0.75);
    }
    URL.revokeObjectURL(url);
    cb(out);
  };
  img.src = url;
}

/** lastModified = saat dipotret; peramban tanpa konstruktor File memakai Blob apa adanya. */
export function jadiFile(bl: Blob): Blob {
  try { return new File([bl], 'foto.jpg', { type: 'image/jpeg', lastModified: Date.now() }); } catch { return bl; }
}

/** Kamera langsung: foto hanya bisa diambil saat itu juga dan tidak disimpan ke galeri ponsel.
    Bawaan kamera belakang; 'user' memakai kamera depan. Bila tidak tersedia, cadangannya input capture. */
export function buka(cb: (file: Blob) => void, mode: string | undefined, alat: AlatKamera): void {
  const { svg, ikon, toast } = alat;
  const ov = document.createElement('div');
  let stream: MediaStream | null = null, facing: Hadap = mode === 'user' ? 'user' : 'environment', closed = false;
  ov.className = 'ld-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', mode === 'user' ? 'Ambil selfie' : 'Ambil foto bukti');
  ov.innerHTML = '<div class="ld-box"><video playsinline autoplay muted></video><p class="note ld-msg"></p><div class="ld-bar"><button type="button" class="ld-rb" data-c="x" aria-label="Batal" title="Batal">' + svg(ikon.close, 22)
    + '</button><button type="button" class="ld-shot" data-c="s" disabled aria-label="Ambil foto" title="Ambil foto"><i></i></button><button type="button" class="ld-rb" data-c="f" hidden aria-label="Balik kamera" title="Balik kamera">' + svg(ikon.flip, 22)
    + '</button><label class="ld-rb ld-open" data-c="fb" hidden aria-label="Buka kamera" title="Buka kamera">' + svg(ikon.camera, 24) + '<input type="file" accept="image/*" capture="' + facing + '" hidden></label></div></div>';
  document.body.appendChild(ov);
  const cari = <T extends Element>(s: string) => ov.querySelector(s) as unknown as T;
  const vid = cari<HTMLVideoElement>('video'), msg = cari<HTMLElement>('.ld-msg'),
    bs = cari<HTMLButtonElement>('[data-c="s"]'), bf = cari<HTMLElement>('[data-c="f"]'), fb = cari<HTMLElement>('[data-c="fb"]');
  const stop = () => { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } };
  const close = () => { if (closed) return; closed = true; stop(); ov.remove(); };
  const fallback = (why: string) => {
    stop();
    vid.hidden = true; bs.hidden = true; bf.hidden = true; fb.hidden = false;
    msg.textContent = why + ' Ketuk ikon kamera untuk memakai aplikasi kamera perangkat.';
  };
  const start = () => {
    stop();
    bs.disabled = true;
    msg.textContent = 'Membuka kamera…';
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then((s2) => {
      if (closed) { s2.getTracks().forEach((t) => t.stop()); return; }
      stream = s2;
      vid.srcObject = s2;
      vid.play?.()?.catch(() => {});
      bs.disabled = false;
      vid.style.transform = facing === 'user' ? 'scaleX(-1)' : '';
      msg.textContent = facing === 'user' ? 'Posisikan wajah di depan kamera.' : 'Arahkan kamera ke komponen.';
      navigator.mediaDevices.enumerateDevices?.()
        .then((d) => { bf.hidden = d.filter((x) => x.kind === 'videoinput').length < 2; })
        .catch(() => {});
    }).catch((e: unknown) => {
      fallback((e as Error | null)?.name === 'NotAllowedError' ? 'Izin kamera ditolak.' : 'Kamera tidak bisa dibuka.');
    });
  };
  ov.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('[data-c]') as HTMLElement | null;
    if (!b) return;
    const c = b.dataset.c;
    if (c === 'x') close();
    else if (c === 'f') { facing = facing === 'environment' ? 'user' : 'environment'; start(); }
    else if (c === 's') {
      if (!vid.videoWidth) return;
      const cv = document.createElement('canvas');
      cv.width = vid.videoWidth;
      cv.height = vid.videoHeight;
      cv.getContext('2d')!.drawImage(vid, 0, 0);
      cv.toBlob((bl) => { close(); if (bl) cb(jadiFile(bl)); else toast('Foto gagal diambil. Coba lagi.'); }, 'image/jpeg', 0.92);
    }
  });
  cari<HTMLInputElement>('input').addEventListener('change', (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    close();
    if (f) cb(f);
  });
  if (!(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function' && window.isSecureContext)) fallback('Kamera langsung tidak didukung di peramban ini.');
  else start();
}
