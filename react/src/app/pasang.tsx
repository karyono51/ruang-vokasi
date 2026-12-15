import type { ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ErrorBoundary from './ErrorBoundary';

// Satu akar React per elemen; panggilan berikutnya hanya me-render ulang (state komponen terjaga).
const akar = new WeakMap<Element, Root>();

export function pasang(el: Element, isi: ReactNode) {
  let r = akar.get(el);
  if (!r) akar.set(el, (r = createRoot(el)));
  r.render(<ErrorBoundary>{isi}</ErrorBoundary>);
}
