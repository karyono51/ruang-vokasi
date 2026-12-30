import { afterEach, describe, expect, it, vi } from 'vitest';
import { buka, jadiFile, kompres } from './kamera';

const alat = { svg: () => '<svg/>', ikon: { close: '', flip: '', camera: '' }, toast: vi.fn() };
function dunia(getUserMedia?: unknown) {
  const el = () => ({ hidden: false, disabled: false, textContent: '', style: {} as Record<string, string>, dataset: {}, on: {} as Record<string, (e: unknown) => void>,
    addEventListener(n: string, f: (e: unknown) => void) { this.on[n] = f; }, play: () => Promise.resolve() });
  const anak: Record<string, ReturnType<typeof el>> = { video: el(), '.ld-msg': el(), '[data-c="s"]': el(), '[data-c="f"]': el(), '[data-c="fb"]': el(), input: el() };
  const ov = { ...el(), innerHTML: '', className: '', label: '', remove: vi.fn(),
    setAttribute(n: string, v: string) { if (n === 'aria-label') this.label = v; }, querySelector: (s: string) => anak[s] };
  vi.stubGlobal('document', { createElement: () => ov, body: { appendChild: () => {} } });
  vi.stubGlobal('window', { isSecureContext: true });
  vi.stubGlobal('navigator', getUserMedia ? { mediaDevices: { getUserMedia } } : {});
  const ketuk = (c: string) => ov.on.click({ target: { closest: () => ({ dataset: { c } }) } });
  return { ov, anak, ketuk };
}
const tunggu = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => vi.unstubAllGlobals());

describe('kamera bersama', () => {
  it('selfie memakai kamera depan, pratinjau dicermin, Batal menghentikan kamera', async () => {
    const stop = vi.fn(), gum = vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] });
    const d = dunia(gum);
    buka(vi.fn(), 'user', alat);
    await tunggu();
    expect(gum.mock.calls[0][0].video.facingMode).toEqual({ ideal: 'user' });
    expect(d.ov.label).toBe('Ambil selfie');
    expect(d.anak.video.style.transform).toBe('scaleX(-1)');
    d.ketuk('x');
    expect(stop).toHaveBeenCalled();
    expect(d.ov.remove).toHaveBeenCalledTimes(1);
  });
  it('izin ditolak: tombol cadangan tampil', async () => {
    const d = dunia(vi.fn().mockRejectedValue({ name: 'NotAllowedError' }));
    buka(vi.fn(), undefined, alat);
    await tunggu();
    expect(d.anak['[data-c="fb"]'].hidden).toBe(false);
    expect(d.anak['.ld-msg'].textContent).toContain('Izin kamera ditolak.');
  });
  it('tanpa getUserMedia: berkas dari input cadangan diteruskan', () => {
    const d = dunia(), cb = vi.fn(), f = new Blob(['x']);
    buka(cb, 'environment', alat);
    d.anak.input.on.change({ target: { files: [f] } });
    expect(cb).toHaveBeenCalledWith(f);
  });
  it('hasil potret menjadi berkas JPEG', () => {
    expect(jadiFile(new Blob(['x'])).type).toBe('image/jpeg');
  });
  it('kompres membaca batas saat gambar dimuat dan mengecilkan sisi terpanjang', () => {
    const imgs: unknown[] = [];
    vi.stubGlobal('Image', class { width = 2000; height = 1000; constructor() { imgs.push(this); } });
    vi.stubGlobal('URL', { createObjectURL: () => 'u', revokeObjectURL: () => {} });
    const c = { width: 0, height: 0, getContext: () => ({ drawImage: () => {} }), toDataURL: () => 'data:abc' };
    vi.stubGlobal('document', { createElement: () => c });
    const batas = { SIDE: 800, MAXC: 100 }, cb = vi.fn();
    kompres(new Blob(), batas, cb);
    batas.SIDE = 400;
    (imgs[0] as { onload(): void }).onload();
    expect([c.width, c.height]).toEqual([400, 200]);
    expect(cb).toHaveBeenCalledWith('data:abc');
  });
});
