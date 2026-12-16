import type { ButtonHTMLAttributes } from 'react';

export type NadaTombol = 'biasa' | 'utama' | 'bahaya';
type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'type'> & { nada?: NadaTombol; kecil?: boolean };

// Tombol berkelas `btn` dari CSS aplikasi. Atribut data-* (penangan klik di pkl.js) diteruskan apa adanya.
export default function TombolAksi({ nada = 'biasa', kecil = false, ...sisa }: Props) {
  const kelas = ['btn', kecil && 'small', nada === 'utama' && 'primary', nada === 'bahaya' && 'danger'].filter(Boolean).join(' ');
  return <button type="button" className={kelas} {...sisa} />;
}
