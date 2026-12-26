// Bagian murni router: terjemahan id menu <-> alamat (#slug) dan nama halaman.
export type DaftarMenu = Record<string, readonly [slug: string, nama: string, ...sisa: unknown[]]>;

export function slugDari(menu: DaftarMenu, id: string): string {
  const m = /^(lkpd|kelas):(.+)$/.exec(id);
  if (m) return `${m[1] === 'lkpd' ? 'lkpd' : 'ukk'}-kelas-${m[2]!.toLowerCase()}`;
  return menu[id]?.[0] ?? '';
}

export function idDari(menu: DaftarMenu, slug: string): string {
  const m = /^(lkpd|ukk)-kelas-([a-z0-9]+)$/.exec(slug);
  if (m) return `${m[1] === 'lkpd' ? 'lkpd' : 'kelas'}:${m[2]!.toUpperCase()}`;
  return Object.keys(menu).find(id => slug !== '' && menu[id]![0] === slug) ?? '';
}

export function bersih(menu: DaftarMenu, hash: string): string {
  const s = hash.replace(/^.*#/, '').toLowerCase();
  return idDari(menu, s) || s === 'beranda' ? s : '';
}

export function namaHalaman(menu: DaftarMenu, id: string): string {
  const m = /^(lkpd|kelas):(.+)$/.exec(id);
  if (m) return `${m[1] === 'lkpd' ? 'LKPD' : 'UKK'} Kelas ${m[2]}`;
  return menu[id]?.[1] ?? '';
}

export function alamatDikunci(ua: string, penanda: string): boolean {
  return penanda.split(',').some(x => x.trim() !== '' && ua.includes(x.trim()));
}
