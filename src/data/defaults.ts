import {
  CompanySettings,
  InvoiceData,
  InvoiceLineItem,
  SavedCustomer,
  SavedFleet,
  ServicePresetKey,
} from '../types/invoice';
import { generateId } from '../utils/terbilang';

// Nilai awal profil perusahaan untuk faktur dan halaman pengaturan.
export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'PT. Yokatta Laban Investama',
  tagline: 'Rent Car, Airport Shuttle, Delievery Service, Japanese-Indonesian Translate (Freelance)',
  office:
    'Jl. Kelapa No. 123, Tangerang',
  contactPerson: '+62 800 000 000',
  npwp: '00.000.000. 0-000.000',
  nppkb: '00.000.000. 0-000.000',
  email: 'kontak@gmail.com',
  logoDataUrl: null,
  signatureDataUrl: null,
  bankName: 'Bank of Indonesia',
  bankAccountNo: '0000-00-000000-000',
  bankAccountHolder: 'Joko Santoso',
  signatoryName: 'Andi Santoso',
  signatoryTitle: 'Account',
  headerBgColor: '#8BC3EC',
};

// Contoh pelanggan yang bisa dipakai sebagai data awal.
export const DEFAULT_SAVED_CUSTOMERS: SavedCustomer[] = [
  {
    id: 'cust-mscm',
    label: 'ABCD Company',
    customerLines: 'Mr. Bagus RD\nMr. Reza\nMr. Akmal\nFrom: MSCM Company',
    defaultTerm: 'Request',
  },
];

// Contoh data kendaraan dan pengemudi yang dapat digunakan kembali.
export const DEFAULT_SAVED_FLEET: SavedFleet[] = [
  {
    id: 'fleet-1',
    driver: 'Mr Lukman',
    carType: 'Kijang Inova',
    plateNumber: 'B 1234 CDE',
  },
];

// Membuat faktur contoh lengkap; profil pembayaran diambil dari pengaturan yang diberikan.
export function createSampleInvoice(settings: CompanySettings = DEFAULT_COMPANY_SETTINGS): InvoiceData {
  return {
    id: 'inv-sample-144',
    invoiceNo: 'YLI/144/12/26',
    orderDate: '14th - 17th Dec 2026',
    termOfPayment: 'Request',
    customerLines: 'Mr. Bagus RD\nMr. Reza\nMr. Akmal\nFrom: MSCM Company',
    items: [
      {
        id: 'item-1',
        title: 'Rent Car',
        qty: 1,
        unit: 'Unit',
        unitPrice: 7504000,
        details: [
          { id: 'd-1', label: 'Driver', value: 'Mr Lukman' },
          { id: 'd-2', label: 'Car Type', value: 'Kijang Inova' },
          { id: 'd-3', label: 'Plate Number', value: 'B 1234 CDE' },
          { id: 'd-4', label: 'Period', value: '14th - 17th Dec 2026' },
          { id: 'd-5', label: 'Pick up time', value: '11.00 am' },
          {
            id: 'd-6',
            label: 'Pick up Address',
            value: 'Soekarno - Hatta Airport,\nKarawang, Jababeka\nCikarang, Jakarta',
          },
        ],
      },
    ],
    amountNote: '(all include)',
    customSays: '',
    useAutoSays: true,
    bankName: settings.bankName,
    bankAccountNo: settings.bankAccountNo,
    bankAccountHolder: settings.bankAccountHolder,
    signatoryName: settings.signatoryName,
    signatoryTitle: settings.signatoryTitle,
    status: 'draft',
    updatedAt: new Date().toISOString(),
  };
}

// Membuat baris item kosong beserta label detail sesuai jenis layanan yang dipilih.
export function createPresetLineItem(preset: ServicePresetKey): InvoiceLineItem {
  switch (preset) {
    case 'rent_car':
      // Pola detail untuk layanan sewa mobil.
      return {
        id: generateId(),
        title: 'Rent Car',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        details: [
          { id: generateId(), label: 'Driver', value: '' },
          { id: generateId(), label: 'Car Type', value: '' },
          { id: generateId(), label: 'Plate Number', value: '' },
          { id: generateId(), label: 'Period', value: '' },
          { id: generateId(), label: 'Pick up time', value: '' },
          { id: generateId(), label: 'Pick up Address', value: '' },
        ],
      };
    case 'airport_shuttle':
      // Pola detail untuk layanan antar-jemput bandara.
      return {
        id: generateId(),
        title: 'Airport Shuttle',
        qty: 1,
        unit: 'Trip',
        unitPrice: 0,
        details: [
          { id: generateId(), label: 'Driver', value: '' },
          { id: generateId(), label: 'Car Type', value: '' },
          { id: generateId(), label: 'Plate Number', value: '' },
          { id: generateId(), label: 'Date', value: '' },
          { id: generateId(), label: 'Pick up time', value: '' },
          { id: generateId(), label: 'Route', value: 'Soekarno - Hatta Airport - ' },
        ],
      };
    case 'delivery_service':
      // Pola detail untuk layanan pengiriman barang.
      return {
        id: generateId(),
        title: 'Delivery Service',
        qty: 1,
        unit: 'Trip',
        unitPrice: 0,
        details: [
          { id: generateId(), label: 'Driver', value: '' },
          { id: generateId(), label: 'Vehicle', value: '' },
          { id: generateId(), label: 'Date', value: '' },
          { id: generateId(), label: 'Pick up Address', value: '' },
          { id: generateId(), label: 'Destination', value: '' },
        ],
      };
    case 'translate_service':
      // Pola detail untuk layanan penerjemah.
      return {
        id: generateId(),
        title: 'Japanese - Indonesian Translate',
        qty: 1,
        unit: 'Day',
        unitPrice: 0,
        details: [
          { id: generateId(), label: 'Translator', value: '' },
          { id: generateId(), label: 'Period', value: '' },
          { id: generateId(), label: 'Time', value: '' },
          { id: generateId(), label: 'Location', value: '' },
        ],
      };
    case 'custom':
    default:
      // Pola umum jika pengguna memilih layanan yang dibuat sendiri.
      return {
        id: generateId(),
        title: 'Service Item',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        details: [{ id: generateId(), label: 'Description', value: '' }],
      };
  }
}
