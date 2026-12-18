/** Perbandingan dangkal untuk React.memo pada butir daftar. Data PKL datang dari js/pkl.js sebagai objek baru
 *  di setiap gambar ulang, jadi pembanding bawaan (identitas objek) selalu gagal; di sini yang dibandingkan isinya.
 *  Nilai yang berupa larik dibandingkan satu tingkat (cukup untuk tuple dan larik angka/teks di data PKL). */
export function samaIsi(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => {
    const x = (a as Record<string, unknown>)[k], y = (b as Record<string, unknown>)[k];
    if (Object.is(x, y)) return true;
    if (Array.isArray(x) && Array.isArray(y)) return x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    return false;
  });
}

/** Pembanding props untuk memo: tiap prop dibandingkan dengan `samaIsi` (objek butir dibandingkan isinya). */
export const samaProps = <P extends object>(a: P, b: P): boolean => {
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => samaIsi((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
};
