import { createRoot, type Root } from 'react-dom/client';
import leafletCss from 'leaflet/dist/leaflet.css?inline';
import css from './peta.css?inline';
import Peta from './Peta';
import type { DataPeta } from './tipe';

const akar = new WeakMap<Element, Root>();
const style = document.createElement('style');
style.textContent = leafletCss + css;
document.head.appendChild(style);

(window as unknown as { PklPeta: object }).PklPeta = {
  render(el: Element, data: DataPeta) {
    let r = akar.get(el);
    if (!r) akar.set(el, (r = createRoot(el)));
    r.render(<Peta {...data} />);
  },
};
