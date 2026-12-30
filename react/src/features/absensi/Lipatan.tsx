import type { ReactNode } from 'react';

// Lipatan bersama ketiga tab. Status buka diingat selama aplikasi terbuka, walau layar digambar ulang.
const ingat = new Map<string, boolean>();

export default function Lipatan({ k, judul, awal = false, children }: { k: string; judul: string; awal?: boolean; children: ReactNode }) {
  return (
    <details className="card ablip" data-lip={k} open={ingat.get(k) ?? awal} onToggle={e => { ingat.set(k, e.currentTarget.open); }}>
      <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontWeight: 700, cursor: 'pointer' }}>{judul}<span aria-hidden="true">▾</span></summary>
      <div style={{ marginTop: 8 }}>{children}</div>
    </details>
  );
}
