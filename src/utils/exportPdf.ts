import { jsPDF } from 'jspdf';
import { CompanySettings, InvoiceData } from '../types/invoice';
import {
  calculateInvoiceTotal,
  formatIDR,
  numberToTerbilang,
  splitOrdinalTokens,
} from './terbilang';

interface LoadedImage {
  dataUrl: string;
  format: 'PNG' | 'JPEG';
  width: number;
  height: number;
}

function parseHexRgb(hex: string): [number, number, number] {
  const cleaned = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return [
      parseInt(cleaned.slice(0, 2), 16),
      parseInt(cleaned.slice(2, 4), 16),
      parseInt(cleaned.slice(4, 6), 16),
    ];
  }
  return [139, 195, 236]; // Default #8BC3EC
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = dataUrl;
  });
}

async function loadImageAsset(src: string): Promise<LoadedImage | null> {
  try {
    let dataUrl = src;
    if (!src.startsWith('data:')) {
      const response = await fetch(src);
      if (!response.ok) return null;
      const blob = await response.blob();
      dataUrl = await blobToDataUrl(blob);
    }
    const { width, height } = await getImageDimensions(dataUrl);
    const isJpeg = /^data:image\/jpe?g/i.test(dataUrl);
    return {
      dataUrl,
      format: isJpeg ? 'JPEG' : 'PNG',
      width,
      height,
    };
  } catch {
    return null;
  }
}

function drawOrdinalLine(
  pdf: jsPDF,
  line: string,
  x: number,
  y: number,
  fontSize: number
): void {
  const tokens = splitOrdinalTokens(line);
  if (tokens.length === 0) return;

  let cursorX = x;
  for (const tok of tokens) {
    pdf.setFontSize(fontSize);
    if (tok.text) {
      pdf.text(tok.text, cursorX, y);
      cursorX += pdf.getTextWidth(tok.text);
    }
    if (tok.sup) {
      pdf.setFontSize(fontSize * 0.68);
      pdf.text(tok.sup, cursorX, y - fontSize * 0.13);
      cursorX += pdf.getTextWidth(tok.sup);
      pdf.setFontSize(fontSize);
    }
  }
}

function wrapTextLines(pdf: jsPDF, text: string, maxWidth: number): string[] {
  if (!text) return [''];
  const paragraphs = text.split('\n');
  const wrapped: string[] = [];
  for (const para of paragraphs) {
    if (para === '') {
      wrapped.push('');
    } else {
      const lines = pdf.splitTextToSize(para, maxWidth) as string[];
      wrapped.push(...lines);
    }
  }
  return wrapped;
}

export async function exportInvoiceToPdf(
  invoice: InvoiceData,
  settings: CompanySettings
): Promise<string> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageHeightMm = 297;
  const topMargin = 11.5;
  const bottomLimit = pageHeightMm - 14;
  const outerLeft = 6.5;
  const outerWidth = 197; // 210 - 13
  const insetLeft = 13; // 6.5 + 6.5
  const insetWidth = 184; // 210 - 26
  const insetRight = insetLeft + insetWidth; // 197

  const blueRgb = parseHexRgb(settings.headerBgColor || '#8BC3EC');

  const [logoAsset, signatureAsset] = await Promise.all([
    loadImageAsset(
      settings.logoDataUrl || `${import.meta.env.BASE_URL}assets/aistudio/logo%20yli%20no%20bg.png`
    ),
    settings.signatureDataUrl ? loadImageAsset(settings.signatureDataUrl) : Promise.resolve(null),
  ]);

  let y = topMargin;

  // =========================================================
  // 1. Top Company Header Box
  // =========================================================
  const headerPadTop = 2.8;
  const headerPadBottom = 2.4;
  const headerPadX = 3.8;
  const headerInnerW = insetWidth - headerPadX * 2; // 176.4mm

  // Calculate logo height
  let logoDrawW = 0;
  let logoDrawH = 0;
  let customTitleFontPt = 22.5;
  if (settings.logoDataUrl) {
    if (logoAsset) {
      logoDrawH = 12;
      logoDrawW = logoDrawH * (logoAsset.width / logoAsset.height);
    } else {
      logoDrawH = 12;
    }
  } else if (logoAsset) {
    logoDrawW = Math.min(headerInnerW * 0.8, 141.5);
    logoDrawH = logoDrawW * (logoAsset.height / logoAsset.width);
  } else {
    logoDrawH = 16;
  }

  // Measure tagline
  pdf.setFont('times', 'bold');
  pdf.setFontSize(9);
  const taglineLines = wrapTextLines(pdf, settings.tagline, headerInnerW);
  const taglineLineH = 3.8;

  // Measure company details
  pdf.setFont('times', 'normal');
  pdf.setFontSize(8.25);
  const hdrDetailLabelX = insetLeft + headerPadX; // 16.8
  const hdrDetailColonX = hdrDetailLabelX + 21.7; // 38.5
  const hdrDetailValueX = hdrDetailColonX + 2.4; // 40.9
  const detailValueMaxW = insetRight - headerPadX - hdrDetailValueX; // ~152.3mm
  const detailLineH = 3.95;

  const officeLines = wrapTextLines(pdf, settings.office, detailValueMaxW);
  const contactLines = wrapTextLines(pdf, settings.contactPerson, detailValueMaxW);
  const npwpLines = wrapTextLines(pdf, settings.npwp, detailValueMaxW);
  const nppkbLines = wrapTextLines(pdf, settings.nppkb, detailValueMaxW - 55);

  const detailRows: Array<{ label: string; lines: string[]; isLast?: boolean }> = [
    { label: 'Office', lines: officeLines },
    { label: 'Contact Person', lines: contactLines },
    { label: 'NPWP', lines: npwpLines },
    { label: 'NPPKB', lines: nppkbLines, isLast: true },
  ];

  const totalDetailLines = detailRows.reduce((sum, r) => sum + r.lines.length, 0);
  const headerBoxH =
    headerPadTop +
    logoDrawH +
    1.2 +
    taglineLines.length * taglineLineH +
    2.6 +
    totalDetailLines * detailLineH +
    headerPadBottom;

  // Draw header background + black border
  pdf.setFillColor(blueRgb[0], blueRgb[1], blueRgb[2]);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.4);
  pdf.rect(insetLeft, y, insetWidth, headerBoxH, 'FD');

  // Draw logo inside header
  let hy = y + headerPadTop;
  if (settings.logoDataUrl) {
    pdf.setFont('times', 'bold');
    pdf.setFontSize(customTitleFontPt);
    pdf.setTextColor(32, 60, 100);
    const titleW = pdf.getTextWidth(settings.companyName);
    const gap = logoAsset ? 3.2 : 0;
    const totalW = logoDrawW + gap + titleW;
    const startX = insetLeft + (insetWidth - totalW) / 2;
    if (logoAsset) {
      pdf.addImage(logoAsset.dataUrl, logoAsset.format, startX, hy, logoDrawW, logoDrawH);
    }
    pdf.text(settings.companyName, startX + logoDrawW + gap, hy + logoDrawH * 0.72);
  } else if (logoAsset) {
    const logoX = insetLeft + (insetWidth - logoDrawW) / 2;
    pdf.addImage(logoAsset.dataUrl, logoAsset.format, logoX, hy, logoDrawW, logoDrawH);
  } else {
    pdf.setFont('times', 'bold');
    pdf.setFontSize(22);
    pdf.setTextColor(32, 60, 100);
    pdf.text(settings.companyName, 105, hy + 11, { align: 'center' });
  }

  // Draw tagline
  hy += logoDrawH + 1.2;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(0, 0, 0);
  for (const tLine of taglineLines) {
    hy += taglineLineH * 0.78;
    pdf.text(tLine, 105, hy, { align: 'center' });
    hy += taglineLineH * 0.22;
  }

  // Draw company details
  hy += 2.6;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(8.25);
  pdf.setTextColor(0, 0, 0);
  for (const row of detailRows) {
    const rowFirstBaseline = hy + detailLineH * 0.76;
    pdf.text(row.label, hdrDetailLabelX, rowFirstBaseline);
    pdf.text(':', hdrDetailColonX, rowFirstBaseline);
    for (let i = 0; i < row.lines.length; i++) {
      const baseline = hy + i * detailLineH + detailLineH * 0.76;
      pdf.text(row.lines[i], hdrDetailValueX, baseline);
    }
    if (row.isLast) {
      const emailBaseline = hy + (row.lines.length - 1) * detailLineH + detailLineH * 0.76;
      pdf.setFont('times', 'bold');
      pdf.setFontSize(8.6);
      pdf.text(`email: ${settings.email}`, insetRight - headerPadX, emailBaseline, {
        align: 'right',
      });
      pdf.setFont('times', 'normal');
      pdf.setFontSize(8.25);
    }
    hy += row.lines.length * detailLineH;
  }

  y += headerBoxH;

  // =========================================================
  // 2. INVOICE Title
  // =========================================================
  y += 3.7; // paddingTop: 14px
  pdf.setFont('times', 'normal');
  pdf.setFontSize(21);
  pdf.setTextColor(0, 0, 0);
  y += 6.2;
  pdf.text('INVOICE', 105, y, { align: 'center' });
  y += 3.4 + 1.4; // paddingBottom: 13px

  // =========================================================
  // 3. Customer Box + Invoice Metadata
  // =========================================================
  const rowTop = y;
  const custBoxW = insetWidth * 0.54; // 99.36mm
  const custPadX = 5.8; // 22px
  const custPadY = 3.7; // 14px
  const custInnerW = custBoxW - custPadX * 2;
  const custLineH = 5.25;

  const rawCustomerLines = invoice.customerLines
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0);

  pdf.setFont('times', 'bold');
  pdf.setFontSize(10.5);
  const wrappedCustomerLines: string[] = [];
  if (rawCustomerLines.length > 0) {
    for (const line of rawCustomerLines) {
      wrappedCustomerLines.push(...(pdf.splitTextToSize(line, custInnerW) as string[]));
    }
  } else {
    wrappedCustomerLines.push('Belum diisi');
  }

  const custBoxH = Math.max(
    30.7,
    custPadY + 5.6 + wrappedCustomerLines.length * custLineH + custPadY
  );

  // Draw rounded blue customer box
  pdf.setFillColor(blueRgb[0], blueRgb[1], blueRgb[2]);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.4);
  pdf.roundedRect(insetLeft, rowTop, custBoxW, custBoxH, 6.8, 6.8, 'FD');

  // Draw "Customer Name :"
  let cy = rowTop + custPadY + 3.8;
  pdf.setFont('times', 'italic');
  pdf.setFontSize(10.5);
  pdf.setTextColor(0, 0, 0);
  pdf.text('Customer Name :', insetLeft + custPadX, cy);

  // Draw customer lines
  cy += 5.4;
  pdf.setFont('times', rawCustomerLines.length > 0 ? 'bold' : 'italic');
  pdf.setFontSize(10.5);
  if (rawCustomerLines.length === 0) {
    pdf.setTextColor(120, 120, 120);
  } else {
    pdf.setTextColor(0, 0, 0);
  }
  for (const cLine of wrappedCustomerLines) {
    pdf.text(cLine, insetLeft + custPadX, cy);
    cy += custLineH;
  }
  pdf.setTextColor(0, 0, 0);

  // Right Metadata Block
  const metaLeft = insetLeft + insetWidth * 0.58; // leaves ~4% gap (7.36mm)
  const metaColonX = metaLeft + 33.8;
  const metaValX = metaColonX + 2.6;
  const metaValMaxW = insetRight - metaValX;
  let my = rowTop + 2.65 + 3.7;
  const metaRowGap = 7.9;

  pdf.setFontSize(10.5);

  // Invoice No.
  pdf.setFont('times', 'bold');
  pdf.text('Invoice No.', metaLeft, my);
  pdf.setFont('times', 'normal');
  pdf.text(':', metaColonX, my);
  const invNoLines = wrapTextLines(pdf, invoice.invoiceNo, metaValMaxW);
  for (let i = 0; i < invNoLines.length; i++) {
    pdf.text(invNoLines[i], metaValX, my + i * 4.8);
  }
  my += Math.max(metaRowGap, invNoLines.length * 4.8 + 2.6);

  // Order Date
  pdf.setFont('times', 'bold');
  pdf.text('Order Date', metaLeft, my);
  pdf.setFont('times', 'normal');
  pdf.text(':', metaColonX, my);
  const orderDateLines = wrapTextLines(pdf, invoice.orderDate, metaValMaxW);
  for (let i = 0; i < orderDateLines.length; i++) {
    drawOrdinalLine(pdf, orderDateLines[i], metaValX, my + i * 4.8, 10.5);
  }
  my += Math.max(metaRowGap, orderDateLines.length * 4.8 + 2.6);

  // Term of Payment
  pdf.setFont('times', 'bold');
  pdf.text('Term of Payment', metaLeft, my);
  pdf.text(':', metaColonX, my);
  const termLines = wrapTextLines(pdf, invoice.termOfPayment, metaValMaxW);
  for (let i = 0; i < termLines.length; i++) {
    pdf.text(termLines[i], metaValX, my + i * 4.8);
  }
  const metaBottom = my + (termLines.length - 1) * 4.8 + 1.5;

  // 20px (~5.3mm) gap below Customer Box before table
  y = Math.max(rowTop + custBoxH, metaBottom) + 5.3;

  // =========================================================
  // 4. Line Items Table (Full outer width 197mm)
  // =========================================================
  const cols = [
    { key: 'no', label: 'No.', x: outerLeft, w: outerWidth * 0.055 },
    { key: 'desc', label: 'Description', x: outerLeft + outerWidth * 0.055, w: outerWidth * 0.445 },
    { key: 'qty', label: 'Qty', x: outerLeft + outerWidth * 0.5, w: outerWidth * 0.07 },
    { key: 'unit', label: 'Unit', x: outerLeft + outerWidth * 0.57, w: outerWidth * 0.09 },
    { key: 'price', label: 'Unit Price', x: outerLeft + outerWidth * 0.66, w: outerWidth * 0.17 },
    { key: 'amount', label: 'Amount', x: outerLeft + outerWidth * 0.83, w: outerWidth * 0.17 },
  ];

  const drawTableHeader = (startY: number): number => {
    const headerH = 7.2;
    pdf.setLineWidth(0.33);
    pdf.setDrawColor(0, 0, 0);
    pdf.setFillColor(blueRgb[0], blueRgb[1], blueRgb[2]);

    for (const col of cols) {
      pdf.rect(col.x, startY, col.w, headerH, 'FD');
    }

    pdf.setFont('times', 'normal');
    pdf.setFontSize(10.5);
    pdf.setTextColor(0, 0, 0);

    for (const col of cols) {
      pdf.text(col.label, col.x + col.w / 2, startY + 4.85, { align: 'center' });
    }
    return startY + headerH;
  };

  y = drawTableHeader(y);

  const isSingleItem = invoice.items.length === 1;
  const descCol = cols[1];
  const descPadX = 2.1;
  const descPadTop = 1.6;
  const descPadBottom = isSingleItem ? 11.1 : 3.7;
  const detailLabelX = descCol.x + descPadX;
  const detailColonX = detailLabelX + 31.2; // ~118px
  const detailValX = detailColonX + 3.6;
  const detailValMaxW = descCol.x + descCol.w - descPadX - detailValX;
  const rowLineH = 5.15;

  for (let idx = 0; idx < invoice.items.length; idx++) {
    const item = invoice.items[idx];
    const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
    const visibleDetails = item.details.filter(
      (d) => d.label.trim() !== '' || d.value.trim() !== ''
    );

    pdf.setFont('times', 'normal');
    pdf.setFontSize(10.5);

    const titleLines = wrapTextLines(pdf, item.title || '', descCol.w - descPadX * 2);
    const preparedDetails = visibleDetails.map((d) => ({
      label: d.label,
      valueLines: wrapTextLines(pdf, d.value, detailValMaxW),
    }));

    const detailLineCount = preparedDetails.reduce(
      (sum, d) => sum + Math.max(1, d.valueLines.length),
      0
    );

    const contentH =
      titleLines.length * rowLineH +
      (preparedDetails.length > 0 ? 0.5 : 0) +
      detailLineCount * rowLineH;
    const rowH = descPadTop + contentH + descPadBottom;

    // Page break if row overflows printable area
    if (y + rowH > bottomLimit) {
      pdf.addPage();
      y = topMargin;
      y = drawTableHeader(y);
    }

    // Draw cell borders for the row
    pdf.setLineWidth(0.33);
    pdf.setDrawColor(0, 0, 0);
    for (const col of cols) {
      pdf.rect(col.x, y, col.w, rowH, 'S');
    }

    // Draw cell contents
    pdf.setFont('times', 'normal');
    pdf.setFontSize(10.5);
    pdf.setTextColor(0, 0, 0);
    const firstBaseline = y + descPadTop + 3.6;

    // No.
    pdf.text(String(idx + 1), cols[0].x + cols[0].w / 2, firstBaseline, { align: 'center' });
    // Qty
    pdf.text(String(item.qty), cols[2].x + cols[2].w / 2, firstBaseline, { align: 'center' });
    // Unit
    pdf.text(item.unit || '', cols[3].x + cols[3].w / 2, firstBaseline, { align: 'center' });
    // Unit Price
    pdf.text(formatIDR(item.unitPrice, true), cols[4].x + cols[4].w / 2, firstBaseline, {
      align: 'center',
    });
    // Amount
    pdf.text(formatIDR(lineAmount, true), cols[5].x + cols[5].w / 2, firstBaseline, {
      align: 'center',
    });

    // Description title + details
    let dy = firstBaseline;
    for (const tLine of titleLines) {
      if (tLine) {
        pdf.text(tLine, detailLabelX, dy);
      }
      dy += rowLineH;
    }

    if (preparedDetails.length > 0) {
      dy += 0.5;
      for (const detail of preparedDetails) {
        if (detail.label) {
          pdf.text(detail.label, detailLabelX, dy);
          pdf.text(':', detailColonX, dy);
        }
        const vLines = detail.valueLines.length > 0 ? detail.valueLines : [''];
        for (let vIdx = 0; vIdx < vLines.length; vIdx++) {
          if (vLines[vIdx]) {
            drawOrdinalLine(pdf, vLines[vIdx], detailValX, dy + vIdx * rowLineH, 10.5);
          }
        }
        dy += vLines.length * rowLineH;
      }
    }

    y += rowH;
  }

  // =========================================================
  // 5. Totals & Terbilang (aligned with Unit Price & Amount)
  // =========================================================
  const totalAmount = calculateInvoiceTotal(invoice.items);
  const saysText = numberToTerbilang(totalAmount);
  const hasNote = invoice.amountNote.trim() !== '';

  pdf.setFont('times', 'bolditalic');
  pdf.setFontSize(10.5);
  const saysWrapped = wrapTextLines(pdf, `Says: (${saysText})`, insetWidth);

  const totalsNeededH = 5.3 + 5 + (hasNote ? 6.2 : 0) + 6.2 + saysWrapped.length * 5.0;
  if (y + totalsNeededH > bottomLimit) {
    pdf.addPage();
    y = topMargin;
  }

  y += 5.3 + 3.6; // 20px top padding + baseline

  const totalLabelRightX = outerLeft + outerWidth * 0.83 - 3.2; // 19% column right-aligned with pr-3
  const amountCenterX = cols[5].x + cols[5].w / 2;

  pdf.setFont('times', 'bold');
  pdf.setFontSize(10.5);
  pdf.text('TOTAL AMOUNT :', totalLabelRightX, y, { align: 'right' });

  pdf.setFont('times', 'normal');
  pdf.text(formatIDR(totalAmount, false), amountCenterX, y, { align: 'center' });

  if (hasNote) {
    y += 6.2;
    pdf.setFont('times', 'normal');
    pdf.text(invoice.amountNote, amountCenterX, y, { align: 'center' });
  }

  y += 6.2;
  pdf.setFont('times', 'bolditalic');
  pdf.setFontSize(10.5);
  const saysRightX = outerLeft + outerWidth - 3.2;
  for (let i = 0; i < saysWrapped.length; i++) {
    pdf.text(saysWrapped[i], saysRightX, y + i * 5.0, { align: 'right' });
  }
  y += (saysWrapped.length - 1) * 5.0 + 1.5;

  // =========================================================
  // 6. Footer: Bank Details & Signature
  // =========================================================
  const footerNeededH = 48;
  if (y + footerNeededH > bottomLimit) {
    pdf.addPage();
    y = topMargin;
  }

  const footerTop = y + 5.3; // 20px top padding
  let fy = footerTop + 3.6;

  // Left: Bank Details
  pdf.setFont('times', 'bolditalic');
  pdf.setFontSize(10.5);
  pdf.text('Please transfer your payment to:', insetLeft, fy);

  fy += 3.7 + 5.2;
  pdf.setFont('times', 'normal');
  pdf.text(invoice.bankName || '', insetLeft, fy);
  fy += 5.35;
  pdf.text(`Account No. ${invoice.bankAccountNo || ''}`, insetLeft, fy);
  fy += 5.35;
  pdf.text(invoice.bankAccountHolder || '', insetLeft, fy);

  // Right: Best Regards & Signatory
  const sigBoxCenterX = insetRight - 2.65 - 27.75; // 210px wide box with 10px right margin
  let sy = footerTop + 7.4 + 3.6; // marginTop: 28px

  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.text('Best Regards,', sigBoxCenterX, sy, { align: 'center' });

  const sigSlotTop = sy + 1.5;
  const sigSlotH = 20.6; // 78px
  if (signatureAsset) {
    const maxSigH = 18.5;
    const maxSigW = 48;
    const ratio = signatureAsset.width / signatureAsset.height;
    let drawW = maxSigH * ratio;
    let drawH = maxSigH;
    if (drawW > maxSigW) {
      drawW = maxSigW;
      drawH = drawW / ratio;
    }
    const sigX = sigBoxCenterX - drawW / 2;
    const sigY = sigSlotTop + (sigSlotH - drawH) / 2;
    pdf.addImage(signatureAsset.dataUrl, signatureAsset.format, sigX, sigY, drawW, drawH);
  }

  sy = sigSlotTop + sigSlotH + 3.6;
  pdf.text(invoice.signatoryName || '', sigBoxCenterX, sy, { align: 'center' });
  sy += 5.1;
  pdf.text(invoice.signatoryTitle || '', sigBoxCenterX, sy, { align: 'center' });

  const safeNo = (invoice.invoiceNo || 'Yokatta_Invoice')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-');
  const filename = `Invoice_${safeNo}.pdf`;
  pdf.save(filename);
  return filename;
}
