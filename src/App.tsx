import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  Settings,
  Maximize2,
  X,
  FileText,
  Check,
  Menu,
  ZoomIn,
  ZoomOut,
  FileDown,
  Loader2,
  PenLine,
} from 'lucide-react';
import {
  CompanySettings,
  InvoiceData,
} from './types/invoice';
import {
  createSampleInvoice,
  DEFAULT_COMPANY_SETTINGS,
} from './data/defaults';
import { exportInvoiceToPdf } from './utils/exportPdf';
import { InvoiceDocument } from './components/InvoiceDocument';
import { InvoiceEditorPanel } from './components/InvoiceEditorPanel';
import { SettingsView } from './components/SettingsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type ActiveTab = 'editor' | 'settings';

const STORAGE_KEYS = {
  settings: 'yokatta_settings_v1',
  activeInvoice: 'yokatta_active_invoice_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [settings, setSettings] = useState<CompanySettings>(() =>
    loadFromStorage(STORAGE_KEYS.settings, DEFAULT_COMPANY_SETTINGS)
  );
  const [activeInvoice, setActiveInvoice] = useState<InvoiceData>(() => {
    const stored = loadFromStorage<InvoiceData | null>(STORAGE_KEYS.activeInvoice, null);
    if (stored) return stored;
    return createSampleInvoice(DEFAULT_COMPANY_SETTINGS);
  });

  const [previewZoom, setPreviewZoom] = useState<number>(0.68);
  const [fullscreenZoom, setFullscreenZoom] = useState<number>(1);
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  useEffect(() => {
    const updateAutoFit = () => {
      if (!previewWrapRef.current) return;
      const paddingOffset = window.innerWidth < 640 ? 20 : 28;
      const availableWidth = previewWrapRef.current.clientWidth - paddingOffset;
      if (availableWidth > 160) {
        const fit = Math.min(0.86, Math.max(0.32, availableWidth / 794));
        setPreviewZoom(Number(fit.toFixed(2)));
      }
    };
    updateAutoFit();
    const el = previewWrapRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' && el
        ? new ResizeObserver(() => updateAutoFit())
        : null;
    if (observer && el) observer.observe(el);
    window.addEventListener('resize', updateAutoFit);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateAutoFit);
    };
  }, [activeTab, mobileView]);

  const openFullscreen = () => {
    const padding = window.innerWidth < 640 ? 24 : 48;
    const fit = Math.min(1, Math.max(0.34, (window.innerWidth - padding) / 794));
    setFullscreenZoom(Number(fit.toFixed(2)));
    setIsFullscreen(true);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);


  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeInvoice, JSON.stringify(activeInvoice));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeInvoice]);

  const handleInvoiceChange = (updated: InvoiceData) => {
    setActiveInvoice(updated);
  };

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const filename = await exportInvoiceToPdf(activeInvoice, settings);
      showToast(`File ${filename} berhasil diunduh`);
    } catch {
      showToast('Gagal mengekspor PDF, silakan coba lagi');
    } finally {
      setIsExportingPdf(false);
    }
  };


  const a4WidthPx = 794;
  const a4HeightPx = 1123;

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'editor', label: 'Create Invoice', Icon: Home },
    { id: 'settings', label: 'Company & Logo', Icon: Settings },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Mobile Drawer Close Button */}
        <div className="flex justify-end lg:hidden mb-1">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu navigasi"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-sky-100/80 hover:bg-white/10 hover:text-white active:scale-90 transition-all duration-150 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Brand Emblem */}
        <div className="flex flex-col items-center text-center pb-7">
          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/logo%20yli%20no%20bg2.png`}
            alt="YLI Logo"
            className="h-14 w-auto object-contain mb-2"
          />
          <div className="text-base font-bold text-white tracking-tight">YLI Invoice</div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-3 lg:py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2176E8] text-white shadow-sm'
                    : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4">
        <PWAInstallButton variant="sidebar" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F1F6FC] text-slate-900 font-ui overflow-x-clip">
      <div className="no-print flex min-h-screen">
        {/* Desktop Navy Sidebar */}
        <aside className="hidden lg:block w-[216px] shrink-0 bg-gradient-to-b from-[#0A2C63] via-[#0D397B] to-[#082452] sticky top-0 h-screen">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-0 z-50 flex lg:hidden ${
            mobileMenuOpen
              ? 'visible pointer-events-auto'
              : 'invisible pointer-events-none transition-[visibility] delay-200 duration-0'
          }`}
        >
          <div
            className={`fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] transition-opacity duration-200 ease-out ${
              mobileMenuOpen ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className={`relative z-10 w-[240px] bg-gradient-to-b from-[#0A2C63] via-[#0D397B] to-[#082452] h-full shadow-2xl transition-transform duration-200 ease-out will-change-transform ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {sidebarContent}
          </aside>
        </div>

        {/* Right Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Workspace Header */}
          <header className="sticky top-0 z-30 lg:static bg-[#F1F6FC]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-b border-slate-200/80 lg:border-b-0 px-3.5 sm:px-7 py-3 lg:pt-5 lg:pb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:scale-90 transition-all duration-150 cursor-pointer"
                aria-label="Buka menu navigasi"
              >
                <Menu
                  className={`w-5 h-5 transition-transform duration-200 ${
                    mobileMenuOpen ? 'rotate-90 scale-90' : 'rotate-0 scale-100'
                  }`}
                />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-bold text-[#0B2559] tracking-tight truncate">
                  YLI Invoice Generator
                </h1>
              </div>
            </div>

            <PWAInstallButton variant="header" />
          </header>

          {/* Main Tab Viewports */}
          <main className="flex-1 px-3.5 sm:px-7 pt-3 lg:pt-0 pb-8">
            {activeTab === 'editor' && (
              <div className="space-y-3.5 xl:space-y-0">
                {/* Mobile & Tablet Switcher: Form vs Preview */}
                <div className="xl:hidden grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setMobileView('form')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg min-h-[42px] px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      mobileView === 'form'
                        ? 'bg-[#1D72E8] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <PenLine className="w-3.5 h-3.5 shrink-0" />
                    Form Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileView('preview')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg min-h-[42px] px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      mobileView === 'preview'
                        ? 'bg-[#1D72E8] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    Preview A4
                  </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Left Card: Customer Information + Order Details */}
                  <div
                    className={`xl:col-span-6 rounded-xl border border-slate-200/90 bg-white shadow-sm ${
                      mobileView === 'form' ? 'block' : 'hidden xl:block'
                    }`}
                  >
                    <InvoiceEditorPanel
                      invoice={activeInvoice}
                      settings={settings}
                      onChange={handleInvoiceChange}
                      onOpenFullscreen={openFullscreen}
                      onExportPdf={handleExportPdf}
                      isExportingPdf={isExportingPdf}
                    />
                  </div>

                  {/* Right Card: Live Invoice Preview */}
                  <div
                    className={`xl:col-span-6 rounded-xl border border-slate-200/90 bg-white shadow-sm overflow-hidden xl:sticky xl:top-5 ${
                      mobileView === 'preview' ? 'block' : 'hidden xl:block'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3.5 sm:px-4 py-2.5 sm:py-3 bg-white">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#1D72E8] shrink-0" />
                        <h2 className="text-sm sm:text-[15px] font-bold text-[#0B2559] truncate">
                          Invoice Preview
                        </h2>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewZoom((z) => Math.max(0.32, Number((z - 0.06).toFixed(2))))
                            }
                            title="Perkecil"
                            aria-label="Perkecil preview"
                            className="flex h-8 w-8 sm:h-6 sm:w-6 items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <ZoomOut className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-9 text-center text-[11px] font-mono-num text-slate-700">
                            {Math.round(previewZoom * 100)}%
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewZoom((z) => Math.min(1, Number((z + 0.06).toFixed(2))))
                            }
                            title="Perbesar"
                            aria-label="Perbesar preview"
                            className="flex h-8 w-8 sm:h-6 sm:w-6 items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={openFullscreen}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 min-h-[34px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span className="hidden xs:inline sm:inline">Fullscreen</span>
                        </button>
                      </div>
                    </div>

                    {/* Scaled A4 Sheet */}
                    <div
                      ref={previewWrapRef}
                      className="flex justify-center overflow-auto bg-[#F8FAFD] p-2.5 sm:p-3.5"
                    >
                      <div
                        style={{
                          width: `${a4WidthPx * previewZoom}px`,
                          height: `${a4HeightPx * previewZoom}px`,
                          flexShrink: 0,
                        }}
                      >
                        <div
                          className="bg-white shadow-md ring-1 ring-slate-300/80"
                          style={{
                            width: `${a4WidthPx}px`,
                            transform: `scale(${previewZoom})`,
                            transformOrigin: 'top left',
                          }}
                        >
                          <InvoiceDocument invoice={activeInvoice} settings={settings} />
                        </div>
                      </div>
                    </div>

                    {/* Mobile Quick Export Bar under Preview */}
                    <div className="xl:hidden border-t border-slate-200 bg-white p-3">
                      <button
                        type="button"
                        onClick={handleExportPdf}
                        disabled={isExportingPdf}
                        className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D72E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#155CC0] disabled:opacity-70 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isExportingPdf ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Menyiapkan...
                          </>
                        ) : (
                          <>
                            <FileDown className="w-4 h-4" />
                            Export PDF
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                onChangeSettings={setSettings}
              />
            )}
          </main>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {isFullscreen && (
        <div className="no-print fixed inset-0 z-50 flex flex-col bg-slate-900/85">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0A2C63] px-3.5 sm:px-6 py-2.5 sm:py-3 text-white">
            <div className="text-xs sm:text-sm font-semibold truncate max-w-[45vw] sm:max-w-none">
              Preview A4 — <span className="font-mono-num">{activeInvoice.invoiceNo}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-0.5 rounded-lg border border-white/20 bg-white/10 px-1 py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setFullscreenZoom((z) => Math.max(0.32, Number((z - 0.1).toFixed(2))))
                  }
                  aria-label="Perkecil preview"
                  className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center text-white/90 hover:text-white cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-[11px] font-mono-num text-white">
                  {Math.round(fullscreenZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFullscreenZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))
                  }
                  aria-label="Perbesar preview"
                  className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center text-white/90 hover:text-white cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D72E8] px-3 sm:px-3.5 min-h-[38px] sm:min-h-0 sm:py-1.5 text-xs font-semibold text-white hover:bg-[#155CC0] disabled:opacity-70 whitespace-nowrap cursor-pointer"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span className="hidden sm:inline">Menyiapkan...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Tutup preview"
                className="inline-flex items-center gap-1 rounded-lg border border-white/25 px-2.5 sm:px-3 min-h-[38px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-white hover:bg-white/10 whitespace-nowrap cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Tutup</span>
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-3 sm:p-6">
            <div
              className="mx-auto shadow-2xl bg-white"
              style={{
                width: `${a4WidthPx * fullscreenZoom}px`,
                height: `${a4HeightPx * fullscreenZoom}px`,
              }}
            >
              <div
                style={{
                  width: `${a4WidthPx}px`,
                  transform: `scale(${fullscreenZoom})`,
                  transformOrigin: 'top left',
                }}
              >
                <InvoiceDocument invoice={activeInvoice} settings={settings} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex items-center justify-center sm:justify-start gap-2 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 sm:py-2.5 text-xs font-medium text-white shadow-lg">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Offline Connectivity Notice */}
      <OfflineIndicator />

      {/* Dedicated Unscaled A4 Print Container */}
      <div className="hidden print:block print-only-container">
        <InvoiceDocument invoice={activeInvoice} settings={settings} />
      </div>
    </div>
  );
}
