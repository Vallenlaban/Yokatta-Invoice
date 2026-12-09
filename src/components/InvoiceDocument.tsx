import React from 'react';
import { CompanySettings, InvoiceData } from '../types/invoice';
import {
  calculateInvoiceTotal,
  formatIDR,
  numberToTerbilang,
  splitOrdinalTokens,
} from '../utils/terbilang';

interface InvoiceDocumentProps {
  invoice: InvoiceData;
  settings: CompanySettings;
}

function renderTextWithOrdinals(text: string): React.ReactNode {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = splitOrdinalTokens(line);
    return (
      <React.Fragment key={lineIdx}>
        {tokens.map((tok, i) =>
          tok.sup ? (
            <React.Fragment key={i}>
              {tok.text}
              <sup className="text-[0.68em] leading-none">{tok.sup}</sup>
            </React.Fragment>
          ) : (
            <React.Fragment key={i}>{tok.text}</React.Fragment>
          )
        )}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({ invoice, settings }) => {
  const totalAmount = calculateInvoiceTotal(invoice.items);
  const saysText = numberToTerbilang(totalAmount);

  const customerLines = invoice.customerLines
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  const blueFill = settings.headerBgColor || '#8BC3EC';

  return (
    <div
      className="a4-paper font-invoice text-black select-text"
      style={{
        padding: '11.5mm 6.5mm 14mm 6.5mm',
        lineHeight: 1.35,
      }}
    >
      {/* Inset wrapper matching Word margins for Header and Customer Box */}
      <div style={{ padding: '0 6.5mm 20px 6.5mm' }}>
        {/* Top Company Header Box */}
        <div
          style={{
            backgroundColor: blueFill,
            border: '1.5px solid #000000',
            padding: '10px 14px 8px 14px',
          }}
        >
          {/* Logo + Company Name */}
          <div className="flex items-center justify-center">
            {settings.logoDataUrl ? (
              <div className="flex items-center justify-center gap-3">
                <img
                  src={settings.logoDataUrl}
                  alt={settings.companyName}
                  referrerPolicy="no-referrer"
                  className="max-h-[46px] w-auto object-contain shrink-0"
                />
                <div
                  style={{
                    fontSize: '30px',
                    fontWeight: 700,
                    color: '#203C64',
                    lineHeight: 1.08,
                    letterSpacing: '0.01em',
                  }}
                >
                  {settings.companyName}
                </div>
              </div>
            ) : (
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/logo%20yli%20no%20bg.png`}
                alt={settings.companyName}
                referrerPolicy="no-referrer"
                style={{
                  width: '80%',
                  maxWidth: '535px',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>

          {/* Service Tagline */}
          <div
            className="text-center"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#000000',
              marginTop: '3px',
              marginBottom: '11px',
            }}
          >
            {settings.tagline}
          </div>

          {/* Company Details & Email */}
          <table
            className="w-full border-collapse"
            style={{ fontSize: '11px', lineHeight: 1.36 }}
          >
            <tbody>
              <tr>
                <td className="align-top whitespace-nowrap pr-2" style={{ width: '82px' }}>
                  Office
                </td>
                <td className="align-top pr-1" style={{ width: '8px' }}>
                  :
                </td>
                <td className="align-top" colSpan={2}>
                  {settings.office}
                </td>
              </tr>
              <tr>
                <td className="align-top whitespace-nowrap pr-2">Contact Person</td>
                <td className="align-top pr-1">:</td>
                <td className="align-top" colSpan={2}>
                  {settings.contactPerson}
                </td>
              </tr>
              <tr>
                <td className="align-top whitespace-nowrap pr-2">NPWP</td>
                <td className="align-top pr-1">:</td>
                <td className="align-top" colSpan={2}>
                  {settings.npwp}
                </td>
              </tr>
              <tr>
                <td className="align-top whitespace-nowrap pr-2">NPPKB</td>
                <td className="align-top pr-1">:</td>
                <td className="align-top">{settings.nppkb}</td>
                <td
                  className="align-bottom text-right whitespace-nowrap pl-4"
                  style={{ fontWeight: 700, fontSize: '11.5px' }}
                >
                  email: {settings.email}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* INVOICE Title */}
        <div
          className="text-center"
          style={{
            fontSize: '28px',
            fontWeight: 400,
            letterSpacing: '0.02em',
            paddingTop: '14px',
            paddingBottom: '13px',
          }}
        >
          INVOICE
        </div>

        {/* Customer Box + Invoice Metadata */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          {/* Rounded Blue Customer Box */}
          <div
            style={{
              width: '54%',
              boxSizing: 'border-box',
              backgroundColor: blueFill,
              border: '1.5px solid #000000',
              borderRadius: '26px',
              padding: '14px 22px',
              minHeight: '116px',
            }}
          >
            <div style={{ fontStyle: 'italic', fontSize: '14px', marginBottom: '4px' }}>
              Customer Name :
            </div>
            <div style={{ fontWeight: 700, fontSize: '14px', lineHeight: 1.42 }}>
              {customerLines.length > 0 ? (
                customerLines.map((line, idx) => <div key={idx}>{line}</div>)
              ) : (
                <div className="text-black/40 font-normal italic">Belum diisi</div>
              )}
            </div>
          </div>

          {/* Right Invoice Info */}
          <div style={{ width: '42%', paddingTop: '10px', fontSize: '14px' }}>
            <table className="w-full border-collapse">
              <tbody>
                <tr>
                  <td
                    className="align-top whitespace-nowrap pb-3"
                    style={{ width: '128px', fontWeight: 700 }}
                  >
                    Invoice No.
                  </td>
                  <td className="align-top pb-3 pr-1.5" style={{ width: '10px' }}>
                    :
                  </td>
                  <td className="align-top pb-3">{invoice.invoiceNo}</td>
                </tr>
                <tr>
                  <td className="align-top whitespace-nowrap pb-3" style={{ fontWeight: 700 }}>
                    Order Date
                  </td>
                  <td className="align-top pb-3 pr-1.5">:</td>
                  <td className="align-top pb-3">{renderTextWithOrdinals(invoice.orderDate)}</td>
                </tr>
                <tr>
                  <td className="align-top whitespace-nowrap" style={{ fontWeight: 700 }}>
                    Term of Payment
                  </td>
                  <td className="align-top pr-1.5" style={{ fontWeight: 700 }}>
                    :
                  </td>
                  <td className="align-top" style={{ fontWeight: 700 }}>
                    {invoice.termOfPayment}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Line Items Table (Full outer width matching PDF) */}
      <table
        className="w-full border-collapse"
        style={{
          fontSize: '14px',
          border: '1.25px solid #000000',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: blueFill }}>
            <th
              className="text-center font-normal"
              style={{
                width: '5.5%',
                border: '1.25px solid #000000',
                padding: '4px 4px',
              }}
            >
              No.
            </th>
            <th
              className="text-center font-normal"
              style={{
                width: '44.5%',
                border: '1.25px solid #000000',
                padding: '4px 8px',
              }}
            >
              Description
            </th>
            <th
              className="text-center font-normal"
              style={{
                width: '7%',
                border: '1.25px solid #000000',
                padding: '4px 4px',
              }}
            >
              Qty
            </th>
            <th
              className="text-center font-normal"
              style={{
                width: '9%',
                border: '1.25px solid #000000',
                padding: '4px 4px',
              }}
            >
              Unit
            </th>
            <th
              className="text-center font-normal"
              style={{
                width: '17%',
                border: '1.25px solid #000000',
                padding: '4px 6px',
              }}
            >
              Unit Price
            </th>
            <th
              className="text-center font-normal"
              style={{
                width: '17%',
                border: '1.25px solid #000000',
                padding: '4px 6px',
              }}
            >
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => {
            const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
            const isSingleItem = invoice.items.length === 1;
            const visibleDetails = item.details.filter(
              (d) => d.label.trim() !== '' || d.value.trim() !== ''
            );

            return (
              <tr key={item.id}>
                <td
                  className="align-top text-center"
                  style={{
                    border: '1.25px solid #000000',
                    padding: '6px 4px',
                  }}
                >
                  {idx + 1}
                </td>
                <td
                  className="align-top text-left"
                  style={{
                    border: '1.25px solid #000000',
                    padding: isSingleItem ? '6px 8px 42px 8px' : '6px 8px 14px 8px',
                  }}
                >
                  <div style={{ marginBottom: visibleDetails.length > 0 ? '2px' : 0 }}>
                    {item.title}
                  </div>
                  {visibleDetails.length > 0 && (
                    <table className="w-full border-collapse" style={{ lineHeight: 1.4 }}>
                      <tbody>
                        {visibleDetails.map((detail) => (
                          <tr key={detail.id}>
                            <td
                              className="align-top whitespace-nowrap"
                              style={{ width: '116px', padding: '0.5px 4px 0.5px 0' }}
                            >
                              {detail.label}
                            </td>
                            <td
                              className="align-top"
                              style={{ width: '14px', padding: '0.5px 2px' }}
                            >
                              {detail.label ? ':' : ''}
                            </td>
                            <td className="align-top" style={{ padding: '0.5px 0' }}>
                              {renderTextWithOrdinals(detail.value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </td>
                <td
                  className="align-top text-center"
                  style={{
                    border: '1.25px solid #000000',
                    padding: '6px 4px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.qty}
                </td>
                <td
                  className="align-top text-center"
                  style={{
                    border: '1.25px solid #000000',
                    padding: '6px 4px',
                  }}
                >
                  {item.unit}
                </td>
                <td
                  className="align-top text-center whitespace-nowrap"
                  style={{
                    border: '1.25px solid #000000',
                    padding: '6px 5px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatIDR(item.unitPrice, true)}
                </td>
                <td
                  className="align-top text-center whitespace-nowrap"
                  style={{
                    border: '1.25px solid #000000',
                    padding: '6px 5px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatIDR(lineAmount, true)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals & Terbilang aligned with table columns */}
      <div style={{ paddingTop: '20px', fontSize: '14px' }}>
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              <td style={{ width: '64%' }} />
              <td
                className="text-right pr-3 whitespace-nowrap"
                style={{ fontWeight: 700, width: '19%' }}
              >
                TOTAL AMOUNT :
              </td>
              <td
                className="text-center whitespace-nowrap"
                style={{ fontVariantNumeric: 'tabular-nums', width: '17%' }}
              >
                {formatIDR(totalAmount, false)}
              </td>
            </tr>
            {invoice.amountNote.trim() !== '' && (
              <tr>
                <td style={{ width: '64%' }} />
                <td style={{ width: '19%' }} />
                <td
                  className="text-center whitespace-nowrap"
                  style={{ paddingTop: '10px', width: '17%' }}
                >
                  {invoice.amountNote}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div
          className="text-right"
          style={{
            marginTop: '10px',
            paddingRight: '12px',
            fontWeight: 700,
            fontStyle: 'italic',
          }}
        >
          Says: ({saysText})
        </div>
      </div>

      {/* Inset wrapper for Footer */}
      <div style={{ padding: '20px 6.5mm 0 6.5mm' }}>
        {/* Footer: Bank Details & Signature */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            fontSize: '14px',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontStyle: 'italic', marginBottom: '14px' }}>
              Please transfer your payment to:
            </div>
            <div style={{ lineHeight: 1.45 }}>
              <div>{invoice.bankName}</div>
              <div>Account No. {invoice.bankAccountNo}</div>
              <div>{invoice.bankAccountHolder}</div>
            </div>
          </div>

          <div
            className="text-center"
            style={{ width: '210px', marginTop: '28px', marginRight: '10px' }}
          >
            <div>Best Regards,</div>
            <div className="flex items-center justify-center" style={{ height: '78px' }}>
              {settings.signatureDataUrl ? (
                <img
                  src={settings.signatureDataUrl}
                  alt="Tanda tangan"
                  referrerPolicy="no-referrer"
                  className="max-h-[70px] w-auto object-contain"
                />
              ) : null}
            </div>
            <div style={{ lineHeight: 1.38 }}>
              <div>{invoice.signatoryName}</div>
              <div>{invoice.signatoryTitle}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
