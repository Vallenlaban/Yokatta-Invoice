export type InvoiceStatus = 'draft' | 'sent' | 'paid';

export type ServicePresetKey =
  | 'rent_car'
  | 'airport_shuttle'
  | 'delivery_service'
  | 'translate_service'
  | 'custom';

export interface ItemDetailRow {
  id: string;
  label: string;
  value: string;
}

export interface InvoiceLineItem {
  id: string;
  title: string;
  details: ItemDetailRow[];
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  office: string;
  contactPerson: string;
  npwp: string;
  nppkb: string;
  email: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
  bankName: string;
  bankAccountNo: string;
  bankAccountHolder: string;
  signatoryName: string;
  signatoryTitle: string;
  headerBgColor: string;
}

export interface InvoiceData {
  id: string;
  invoiceNo: string;
  orderDate: string;
  termOfPayment: string;
  customerLines: string;
  items: InvoiceLineItem[];
  amountNote: string;
  customSays: string;
  useAutoSays: boolean;
  bankName: string;
  bankAccountNo: string;
  bankAccountHolder: string;
  signatoryName: string;
  signatoryTitle: string;
  status: InvoiceStatus;
  updatedAt: string;
}

export interface SavedCustomer {
  id: string;
  label: string;
  customerLines: string;
  defaultTerm: string;
}

export interface SavedFleet {
  id: string;
  driver: string;
  carType: string;
  plateNumber: string;
}
