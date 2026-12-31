import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import Editor, { muat } from './Editor';

it('layar awal dan penyimpanan kosong aman', () => {
  expect(muat()).toEqual([]);
  expect(renderToStaticMarkup(<Editor />)).toContain('Buat LKPD kosong');
});
