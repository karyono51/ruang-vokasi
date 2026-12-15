import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { galat: Error | null };

// Satu komponen yang rusak tidak boleh mengosongkan seluruh layar PKL.
// Setelah galat, render berikutnya dengan data baru dicoba lagi.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { galat: null };

  static getDerivedStateFromError(galat: Error): State {
    return { galat };
  }

  componentDidCatch(galat: Error, info: ErrorInfo) {
    console.error('Layar PKL gagal digambar:', galat, info.componentStack);
  }

  componentDidUpdate(sebelumnya: Props) {
    if (this.state.galat && sebelumnya.children !== this.props.children) this.setState({ galat: null });
  }

  render() {
    if (!this.state.galat) return this.props.children;
    return (
      <div role="alert" style={{ padding: '12px', border: '1px solid #c0392b', borderRadius: '8px' }}>
        Bagian ini gagal ditampilkan. Muat ulang halaman, atau ketuk Perbarui aplikasi bila masih terjadi.
      </div>
    );
  }
}
