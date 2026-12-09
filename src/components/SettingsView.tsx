import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CompanySettings } from '../types/invoice';
import { DEFAULT_COMPANY_SETTINGS } from '../data/defaults';

interface SettingsViewProps {
  settings: CompanySettings;
  onChangeSettings: (updated: CompanySettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onChangeSettings,
}) => {

  return (
    <div className="mx-auto max-w-5xl px-0 sm:px-2 lg:px-6 py-2 sm:py-6 space-y-5 sm:space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 sm:pb-5">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">
          Pengaturan Perusahaan & Master Data
        </h1>
      </div>

      {/* Section 2: Identitas Header Biru & Bank Default */}
      <section className="rounded-xl sm:rounded-lg border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Profil Perusahaan & Rekening Default
          </h2>
          <button
            type="button"
            onClick={() =>
              onChangeSettings({
                ...DEFAULT_COMPANY_SETTINGS,
                logoDataUrl: settings.logoDataUrl,
                signatureDataUrl: settings.signatureDataUrl,
              })
            }
            aria-label="Reset ke nilai awal"
            className="inline-flex h-10 w-10 sm:h-auto sm:w-auto items-center justify-center rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Perusahaan
            </label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => onChangeSettings({ ...settings, companyName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Warna Latar Biru Kotak Header & Tabel
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={settings.headerBgColor}
                onChange={(e) => onChangeSettings({ ...settings, headerBgColor: e.target.value })}
                className="h-10 w-12 sm:h-9 rounded border border-slate-300 bg-white p-0.5 cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={settings.headerBgColor}
                onChange={(e) => onChangeSettings({ ...settings, headerBgColor: e.target.value })}
                className="flex-1 min-w-[100px] sm:flex-none sm:w-32 rounded-md border border-slate-300 px-2.5 py-2 sm:py-1.5 text-sm sm:text-xs font-mono-num text-slate-900 focus:border-sky-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onChangeSettings({ ...settings, headerBgColor: '#8BC3EC' })}
                className="min-h-[38px] sm:min-h-0 px-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Default
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tagline Layanan
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => onChangeSettings({ ...settings, tagline: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Office Address
            </label>
            <input
              type="text"
              value={settings.office}
              onChange={(e) => onChangeSettings({ ...settings, office: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Contact Person
            </label>
            <input
              type="text"
              value={settings.contactPerson}
              onChange={(e) => onChangeSettings({ ...settings, contactPerson: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="text"
              value={settings.email}
              onChange={(e) => onChangeSettings({ ...settings, email: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">NPWP</label>
            <input
              type="text"
              value={settings.npwp}
              onChange={(e) => onChangeSettings({ ...settings, npwp: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm font-mono-num text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">NPPKB</label>
            <input
              type="text"
              value={settings.nppkb}
              onChange={(e) => onChangeSettings({ ...settings, nppkb: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm font-mono-num text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Bank Default
            </label>
            <input
              type="text"
              value={settings.bankName}
              onChange={(e) => onChangeSettings({ ...settings, bankName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              No. Rekening Default
            </label>
            <input
              type="text"
              value={settings.bankAccountNo}
              onChange={(e) => onChangeSettings({ ...settings, bankAccountNo: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm font-mono-num text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Atas Nama Default
            </label>
            <input
              type="text"
              value={settings.bankAccountHolder}
              onChange={(e) => onChangeSettings({ ...settings, bankAccountHolder: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Penanda Tangan Default
            </label>
            <input
              type="text"
              value={settings.signatoryName}
              onChange={(e) => onChangeSettings({ ...settings, signatoryName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Jabatan Default
            </label>
            <input
              type="text"
              value={settings.signatoryTitle}
              onChange={(e) => onChangeSettings({ ...settings, signatoryTitle: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

    </div>
  );
};
