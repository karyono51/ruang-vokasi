export type NadaPill = 'ok' | 'warn' | 'bad' | 'plain' | 'dasar';
/** 'dasar' = pill tanpa varian warna. Kelas dari data luar; nilai tak dikenal jatuh ke 'plain'. */
export const nadaPill = (c: string): NadaPill => (c === 'ok' || c === 'warn' || c === 'bad' ? c : 'plain');

export default function Pill({ nada, children }: { nada: NadaPill; children: React.ReactNode }) {
  return <span className={nada === 'dasar' ? 'pill' : 'pill ' + nada}>{children}</span>;
}
