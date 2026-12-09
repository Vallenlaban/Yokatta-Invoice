import {
  CompanySettings,
  InvoiceData,
  InvoiceLineItem,
  SavedCustomer,
  SavedFleet,
  ServicePresetKey,
} from '../types/invoice';
import { generateId } from '../utils/terbilang';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'PT. Yokatta Laban Investama',
  tagline: 'Rent Car, Airport Shuttle, Delievery Service, Japanese-Indonesian Translate (Freelance)',
  office:
    'Jl. Raya Dasana Indah Blok RA 05/24, Kel. Bojong Nangka Kec. Kelapa Dua, Karawaci, Kab. Tangerang, Banten',
  contactPerson: '+62 813 1916 6541',
  npwp: '73.712.658. 1-451.000',
  nppkb: '73.712.658. 1-451.000',
  email: 'omriyokatta@gmail.com',
  logoDataUrl: null,
  signatureDataUrl: null,
  bankName: 'Bank of BRI',
  bankAccountNo: '1145-01-000229-500',
  bankAccountHolder: 'Omri Silaban',
  signatoryName: 'LIKE JB TUMBUAN',
  signatoryTitle: 'Account',
  headerBgColor: '#8BC3EC',
};

export const DEFAULT_SAVED_CUSTOMERS: SavedCustomer[] = [
  {
    id: 'cust-mscm',
    label: 'MSCM Malaysia',
    customerLines: 'Mr. Nozaki MD\nMr. Ogawa\nMr. Azizul\nFrom: MSCM Malaysia',
    defaultTerm: 'Request',
  },
];

export const DEFAULT_SAVED_FLEET: SavedFleet[] = [
  {
    id: 'fleet-1',
    driver: 'Mr Marjuki',
    carType: 'Kijang Inova',
    plateNumber: 'B 1367 WZC',
  },
];

export function createSampleInvoice(settings: CompanySettings = DEFAULT_COMPANY_SETTINGS): InvoiceData {
  return {
    id: 'inv-sample-144',
    invoiceNo: 'YLI/144/12/26',
    orderDate: '14th - 17th Dec 2026',
    termOfPayment: 'Request',
    customerLines: 'Mr. Nozaki MD\nMr. Ogawa\nMr. Azizul\nFrom: MSCM Malaysia',
    items: [
      {
        id: 'item-1',
        title: 'Rent Car',
        qty: 1,
        unit: 'Unit',
        unitPrice: 7504000,
        details: [
          { id: 'd-1', label: 'Driver', value: 'Mr Marjuki' },
          { id: 'd-2', label: 'Car Type', value: 'Kijang Inova' },
          { id: 'd-3', label: 'Plate Number', value: 'B 1367 WZC' },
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

export function createPresetLineItem(preset: ServicePresetKey): InvoiceLineItem {
  switch (preset) {
    case 'rent_car':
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
