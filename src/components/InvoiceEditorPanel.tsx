import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Calendar,
  Eye,
  FileDown,
  SlidersHorizontal,
  Loader2,
} from 'lucide-react';
import {
  CompanySettings,
  InvoiceData,
  InvoiceLineItem,
} from '../types/invoice';
import { createPresetLineItem, createSampleInvoice } from '../data/defaults';
import {
  calculateInvoiceTotal,
  formatIDR,
  generateId,
  numberToTerbilang,
} from '../utils/terbilang';

interface InvoiceEditorPanelProps {
  invoice: InvoiceData;
  settings: CompanySettings;
  onChange: (updated: InvoiceData) => void;
  onOpenFullscreen: () => void;
  onExportPdf: () => void;
  isExportingPdf?: boolean;
}

export const InvoiceEditorPanel: React.FC<InvoiceEditorPanelProps> = ({
  invoice,
  settings,
  onChange,
  onOpenFullscreen,
  onExportPdf,
  isExportingPdf = false,
}) => {
  const [expandedDetails, setExpandedDetails] = useState<Record<string, boolean>>({});
  const [editingLabelsFor, setEditingLabelsFor] = useState<Record<string, boolean>>({});
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const totalAmount = calculateInvoiceTotal(invoice.items);
  const autoSays = numberToTerbilang(totalAmount);

  const updateField = <K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) => {
    onChange({
      ...invoice,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdateItem = (itemId: string, updater: (item: InvoiceLineItem) => InvoiceLineItem) => {
    updateField(
      'items',
      invoice.items.map((item) => (item.id === itemId ? updater(item) : item))
    );
  };

  const handleDeleteItem = (itemId: string) => {
    if (invoice.items.length <= 1) return;
    updateField(
      'items',
      invoice.items.filter((item) => item.id !== itemId)
    );
  };

  const handleResetPaymentToDefaults = () => {
    onChange({
      ...invoice,
      bankName: settings.bankName,
      bankAccountNo: settings.bankAccountNo,
      bankAccountHolder: settings.bankAccountHolder,
      signatoryName: settings.signatoryName,
      signatoryTitle: settings.signatoryTitle,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetItemDetails = (item: InvoiceLineItem) => {
    const titleLower = (item.title || '').toLowerCase();
    let defaultDetails = createSampleInvoice(settings).items[0].details;
    if (titleLower.includes('shuttle')) {
      defaultDetails = createPresetLineItem('airport_shuttle').details;
    } else if (titleLower.includes('delivery')) {
      defaultDetails = createPresetLineItem('delivery_service').details;
    } else if (titleLower.includes('translate')) {
      defaultDetails = createPresetLineItem('translate_service').details;
    }

    const restoredDetails = defaultDetails.map((def) => {
      const existing = item.details.find(
        (d) =>
          d.id === def.id ||
          d.label.trim().toLowerCase() === def.label.trim().toLowerCase()
      );
      return {
        id: def.id,
        label: def.label,
        value: existing ? existing.value : def.value,
      };
    });

    handleUpdateItem(item.id, (curr) => ({
      ...curr,
      details: restoredDetails,
    }));
    setEditingLabelsFor((prev) => ({ ...prev, [item.id]: false }));
  };

  const isDetailsOpen = (id: string) => expandedDetails[id] !== false;

  return (
    <div className="p-4 sm:p-5 space-y-5 sm:space-y-6">
      {/* Step 1: Customer Information */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D72E8] text-xs font-bold text-white shrink-0">
            1
          </span>
          <h2 className="text-[15px] font-bold text-[#0B2559]">Customer Information</h2>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Customer Name
          </label>
          <textarea
            rows={3}
            value={invoice.customerLines}
            onChange={(e) => updateField('customerLines', e.target.value)}
            placeholder={'Mr. Nozaki MD\nMr. Ogawa\nMr. Azizul\nFrom: MSCM Malaysia'}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 leading-snug focus:border-[#1D72E8] focus:outline-none focus:ring-1 focus:ring-[#1D72E8]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Invoice Number
            </label>
            <input
              type="text"
              value={invoice.invoiceNo}
              onChange={(e) => updateField('invoiceNo', e.target.value)}
              placeholder="YLI/144/12/26"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 sm:py-2 text-base sm:text-sm font-mono-num text-slate-900 focus:border-[#1D72E8] focus:outline-none focus:ring-1 focus:ring-[#1D72E8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Order Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={invoice.orderDate}
                onChange={(e) => updateField('orderDate', e.target.value)}
                placeholder="14th - 17th Dec 2026"
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 focus:border-[#1D72E8] focus:outline-none focus:ring-1 focus:ring-[#1D72E8]"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Term of Payment
          </label>
          <input
            type="text"
            value={invoice.termOfPayment}
            onChange={(e) => updateField('termOfPayment', e.target.value)}
            placeholder="Request"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 focus:border-[#1D72E8] focus:outline-none focus:ring-1 focus:ring-[#1D72E8]"
          />
        </div>
      </section>

      {/* Step 2: Order Details */}
      <section className="border-t border-slate-200 pt-5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D72E8] text-xs font-bold text-white shrink-0">
            2
          </span>
          <h2 className="text-[15px] font-bold text-[#0B2559]">Order Details</h2>
        </div>

        <div className="space-y-3.5">
          {invoice.items.map((item, idx) => {
            const lineSubtotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
            const open = isDetailsOpen(item.id);
            const editLabels = Boolean(editingLabelsFor[item.id]);

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {/* Item Header Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#EEF4FB] px-3.5 py-2">
                  <span className="text-xs font-bold text-[#144D9C] truncate">
                    Item {idx + 1} – {item.title || 'Service'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {invoice.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        title="Hapus item"
                        className="p-2 -mr-1 sm:p-1 sm:mr-0 text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Main Item Fields */}
                <div className="p-3.5 space-y-3">
                  <div className="grid grid-cols-12 gap-2.5">
                    <div className="col-span-12 sm:col-span-6">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          handleUpdateItem(item.id, (curr) => ({ ...curr, title: e.target.value }))
                        }
                        placeholder="Rent Car"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                      />
                    </div>
                    <div className="col-span-5 sm:col-span-3">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={item.qty}
                        onChange={(e) =>
                          handleUpdateItem(item.id, (curr) => ({
                            ...curr,
                            qty: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-sm font-mono-num text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                      />
                    </div>
                    <div className="col-span-7 sm:col-span-3">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) =>
                          handleUpdateItem(item.id, (curr) => ({ ...curr, unit: e.target.value }))
                        }
                        placeholder="Unit"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-sm text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Unit Price (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleUpdateItem(item.id, (curr) => ({
                            ...curr,
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-sm font-mono-num text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Amount
                      </label>
                      <div className="w-full rounded-lg border border-slate-200 bg-[#EEF3F9] px-3 py-2 sm:py-1.5 text-base sm:text-sm font-semibold font-mono-num text-[#0B2559]">
                        {formatIDR(lineSubtotal, true)}
                      </div>
                    </div>
                  </div>

                  {/* Additional Details Collapsible */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDetails((prev) => ({ ...prev, [item.id]: !open }))
                        }
                        className="flex items-center gap-1.5 min-h-[34px] sm:min-h-0 text-xs font-semibold text-[#144D9C] cursor-pointer"
                      >
                        {open ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        Additional Details
                      </button>

                      {open && (
                        <div className="flex items-center gap-2.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingLabelsFor((prev) => ({
                                ...prev,
                                [item.id]: !editLabels,
                              }))
                            }
                            className="min-h-[34px] sm:min-h-0 text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            {editLabels ? 'Selesai Edit Label' : 'Ubah Label'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateItem(item.id, (curr) => ({
                                ...curr,
                                details: [
                                  ...curr.details,
                                  { id: generateId(), label: 'Detail', value: '' },
                                ],
                              }))
                            }
                            className="inline-flex items-center gap-0.5 min-h-[34px] sm:min-h-0 text-[11px] font-semibold text-[#1D72E8] hover:text-[#144D9C] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Baris
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResetItemDetails(item)}
                            aria-label="Reset Additional Details"
                            title="Reset Additional Details"
                            className="inline-flex h-8 w-8 sm:h-6 sm:w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {open && (
                      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {item.details.map((detail) => {
                          const isFullWidth =
                            detail.label.toLowerCase().includes('address') ||
                            detail.label.toLowerCase().includes('route') ||
                            detail.label.toLowerCase().includes('destination') ||
                            detail.label.toLowerCase().includes('location') ||
                            detail.value.includes('\n');

                          return (
                            <div
                              key={detail.id}
                              className={isFullWidth ? 'sm:col-span-2' : 'col-span-1'}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                {editLabels ? (
                                  <input
                                    type="text"
                                    value={detail.label}
                                    onChange={(e) =>
                                      handleUpdateItem(item.id, (curr) => ({
                                        ...curr,
                                        details: curr.details.map((d) =>
                                          d.id === detail.id
                                            ? { ...d, label: e.target.value }
                                            : d
                                        ),
                                      }))
                                    }
                                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 sm:px-1.5 sm:py-0.5 text-sm sm:text-[11px] font-medium text-slate-800 focus:border-[#1D72E8] focus:outline-none"
                                  />
                                ) : (
                                  <label className="text-[11px] font-semibold text-slate-700 truncate">
                                    {detail.label || 'Keterangan'}
                                  </label>
                                )}
                                {editLabels && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateItem(item.id, (curr) => ({
                                        ...curr,
                                        details: curr.details.filter((d) => d.id !== detail.id),
                                      }))
                                    }
                                    className="p-1.5 sm:p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                    title="Hapus baris detail"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                                  </button>
                                )}
                              </div>

                              {isFullWidth ? (
                                <textarea
                                  rows={2}
                                  value={detail.value}
                                  onChange={(e) =>
                                    handleUpdateItem(item.id, (curr) => ({
                                      ...curr,
                                      details: curr.details.map((d) =>
                                        d.id === detail.id ? { ...d, value: e.target.value } : d
                                      ),
                                    }))
                                  }
                                  placeholder={`Isi ${detail.label}...`}
                                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 leading-snug focus:border-[#1D72E8] focus:outline-none"
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={detail.value}
                                  onChange={(e) =>
                                    handleUpdateItem(item.id, (curr) => ({
                                      ...curr,
                                      details: curr.details.map((d) =>
                                        d.id === detail.id ? { ...d, value: e.target.value } : d
                                      ),
                                    }))
                                  }
                                  placeholder={`Isi ${detail.label}...`}
                                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      {/* Total Amount Highlight Bar */}
      <div className="rounded-lg bg-[#DDEBFB] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-[#0B2559]">Total Amount</span>
        <span className="text-base font-bold font-mono-num text-[#0B2559]">
          {formatIDR(totalAmount, true)}
        </span>
      </div>

      {/* Collapsible Notes, Terbilang & Payment Override */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/60">
        <button
          type="button"
          onClick={() => setShowMoreOptions((prev) => !prev)}
          className="flex w-full min-h-[44px] sm:min-h-0 items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D72E8]" />
            Terbilang, Catatan & Rekening Bank
          </span>
          {showMoreOptions ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showMoreOptions && (
          <div className="border-t border-slate-200 p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Catatan Total
                </label>
                <input
                  type="text"
                  value={invoice.amountNote}
                  onChange={(e) => updateField('amountNote', e.target.value)}
                  placeholder="(all include)"
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Says (Terbilang)
                </label>
                <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-sm sm:text-xs italic text-slate-700">
                  ({autoSays})
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nama Bank
                </label>
                <input
                  type="text"
                  value={invoice.bankName}
                  onChange={(e) => updateField('bankName', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  No. Rekening
                </label>
                <input
                  type="text"
                  value={invoice.bankAccountNo}
                  onChange={(e) => updateField('bankAccountNo', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs font-mono-num text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Atas Nama
                </label>
                <input
                  type="text"
                  value={invoice.bankAccountHolder}
                  onChange={(e) => updateField('bankAccountHolder', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Penanda Tangan
                </label>
                <input
                  type="text"
                  value={invoice.signatoryName}
                  onChange={(e) => updateField('signatoryName', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  value={invoice.signatoryTitle}
                  onChange={(e) => updateField('signatoryTitle', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 focus:border-[#1D72E8] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleResetPaymentToDefaults}
                aria-label="Samakan dengan Pengaturan Perusahaan"
                className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom 2 Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenFullscreen}
          className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B2559] hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Eye className="w-4 h-4 text-[#1D72E8]" />
          Preview
        </button>

        <button
          type="button"
          onClick={onExportPdf}
          disabled={isExportingPdf}
          className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg bg-[#1D72E8] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#155CC0] disabled:opacity-70 transition-colors whitespace-nowrap cursor-pointer"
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
  );
};
