/* Tautan pendek Google Maps -> koordinat. Peramban tidak bisa mengikutinya (CORS), jadi diikuti di server.
   Hanya alamat Google yang dibuka, agar aksi ini tidak bisa dipakai mengambil alamat lain. */
const HOST = /^(maps\.app\.goo\.gl|goo\.gl|consent\.google\.com|(www\.|maps\.)?google\.(com|co\.id))$/;
const POLA = [/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
  /(?:[?&](?:q|ll|query|center|destination)=|\/(?:search|place|dir)\/)(-?\d{1,2}\.\d+),[+\s]*(-?\d{1,3}\.\d+)/];
function cocok(teks, pola) {
  for (const p of pola) { const m = p.exec(teks); if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { ok: true, lat: +m[1], lng: +m[2] }; }
  return null;
}
const urai = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };

export async function bacaTautan(teks, Fail, ambil = fetch) {
  const awal = /https:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)\/[^\s]+/i.exec(String(teks || '').slice(0, 500));
  if (!awal) throw new Fail('Bukan tautan pendek Google Maps.', 400);
  let url = awal[0];
  for (let i = 0; i < 6; i++) {
    let u; try { u = new URL(url); } catch (e) { break; }
    if (u.protocol !== 'https:' || !HOST.test(u.hostname)) break;
    const ada = cocok(urai(url), POLA);
    if (ada) return ada;
    if (u.hostname === 'consent.google.com' && u.searchParams.get('continue')) { url = u.searchParams.get('continue'); continue; }
    const r = await ambil(url, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
    const ke = r.headers.get('location');
    if (ke) { url = new URL(ke, url).href; continue; }
    /* isi halaman: hanya penanda tempat (!3d!4d), sebab pusat peta bisa mengikuti lokasi server */
    const isi = cocok(urai(await r.text()), [POLA[0]]);
    if (isi) return isi;
    break;
  }
  throw new Fail('Tautan ini tidak memuat koordinat. Di Google Maps, tekan lama titiknya lalu salin angkanya.', 422);
}
