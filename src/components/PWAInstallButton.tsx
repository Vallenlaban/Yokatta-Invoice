import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClasses =
    variant === 'sidebar'
      ? 'flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer'
      : 'inline-flex items-center gap-1.5 rounded-lg bg-[#1D72E8] px-3 min-h-[38px] sm:min-h-0 sm:py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#155CC0] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClasses}>
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClasses}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Pasang di iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-[#0B2559]">
                  Pasang ke Layar Utama
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Untuk menggunakan <strong>YLI Invoice</strong> secara offline dari layar utama iPhone/iPad:
              </p>
              <ol className="mt-3 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2.5">
                  <Share className="w-4 h-4 text-[#1D72E8] shrink-0 mt-0.5" />
                  <span>
                    1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah browser Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2.5">
                  <PlusSquare className="w-4 h-4 text-[#1D72E8] shrink-0 mt-0.5" />
                  <span>
                    2. Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>, kemudian ketuk <strong>Tambah</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[42px] rounded-lg bg-[#0A2C63] py-2 text-xs font-semibold text-white hover:bg-[#0D397B] transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
