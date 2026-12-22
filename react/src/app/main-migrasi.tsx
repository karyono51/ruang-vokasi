import Migrasi from '../features/migrasi/Migrasi';
import { pasang } from './pasang';

(window as unknown as { MigrasiReact: object }).MigrasiReact = {
  render: (el: Element) => pasang(el, <Migrasi />),
};
