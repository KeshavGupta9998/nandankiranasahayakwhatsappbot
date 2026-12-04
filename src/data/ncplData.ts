import type { ReactNode } from 'react';

export type Language = 'en' | 'hi';

export type ConversationStep =
  | 'lang_select'
  | 'onboarding_shop'
  | 'main_menu'
  | 'qr_cashback';

export interface Sku {
  id: string;
  nameEn: string;
  nameHi: string;
  packEn: string;
  packHi: string;
  price: number;
  margin: string;
  highlightEn: string;
  highlightHi: string;
}

export interface Distributor {
  name: string;
  phone: string;
  eta: string;
}

export interface OrderItem {
  skuId: string;
  qty: number;
}

export interface OrderRecord {
  id: string;
  items: OrderItem[];
  total: number;
  rebate: number;
  statusEn: string;
  statusHi: string;
}

export interface DistributorAlert {
  orderId: string;
  shopName: string;
  pinCode: string;
  distributor: string;
  items: string[];
  total: number;
  rebate: number;
  time: string;
}

export interface ChatButton {
  label: string;
  icon?: string;
  onClick: () => void;
}

export interface QuickChip {
  label: string;
  onClick: () => void;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  time: string;
  text?: string;
  content?: ReactNode;
  buttons?: ChatButton[];
}

export const SKUS: Sku[] = [
  {
    id: 'chivda45',
    nameEn: 'Nandan Masala Chivda ₹45',
    nameHi: 'नंदन मसाला चिवड़ा ₹45',
    packEn: 'GT-Exclusive Master Box · 24 packs/box',
    packHi: 'GT-एक्सक्लूसिव मास्टर बॉक्स · 24 पैक/बॉक्स',
    price: 960,
    margin: '12.5%',
    highlightEn: 'Includes ₹5–₹7 QR Cashback inside',
    highlightHi: 'अंदर ₹5–₹7 QR कैशबैक कोड',
  },
  {
    id: 'namkeen20',
    nameEn: 'Nandan Assorted Namkeen ₹20 Counter Strip',
    nameHi: 'नंदन असॉर्टेड नमकीन ₹20 काउंटर स्ट्रिप',
    packEn: '40 packs per strip',
    packHi: '40 पैक प्रति स्ट्रिप',
    price: 700,
    margin: '13.0%',
    highlightEn: 'High-turn kirana counter hanger',
    highlightHi: 'तेज़ बिक्री वाला काउंटर हैंगर',
  },
  {
    id: 'sev50',
    nameEn: 'Nandan Crispy Sev & Bhujia ₹50 Combo Box',
    nameHi: 'नंदन क्रिस्पी सेव और भुजिया ₹50 कॉम्बो बॉक्स',
    packEn: '20 packs per box',
    packHi: '20 पैक प्रति बॉक्स',
    price: 880,
    margin: '12.0%',
    highlightEn: 'Barred from quick commerce apps',
    highlightHi: 'क्विक कॉमर्स ऐप्स से पूरी तरह बाहर',
  },
  {
    id: 'masalaKit',
    nameEn: 'Nandan Core Kitchen Masala Starter Kit',
    nameHi: 'नंदन कोर किचन मसाला स्टार्टर किट',
    packEn: '₹60–₹350 Packs · Assorted 12-unit pack',
    packHi: '₹60–₹350 पैक · असॉर्टेड 12-यूनिट पैक',
    price: 2400,
    margin: '14.0%',
    highlightEn: 'Complete daily kitchen spice mix',
    highlightHi: 'दैनिक रसोई मसालों का पूरा पैक',
  },
  {
    id: 'beverageJar',
    nameEn: 'Nandan Health Beverage Family Jar (₹290 MRP)',
    nameHi: 'नंदन हेल्थ बेवरेज फैमिली जार (₹290 MRP)',
    packEn: '6 jars per case',
    packHi: '6 जार प्रति केस',
    price: 1450,
    margin: '15.0%',
    highlightEn: 'Highest GT margin SKU',
    highlightHi: 'सबसे ज़्यादा GT मार्जिन वाला पैक',
  },
];

export const DISTRIBUTOR_MAP: Record<string, Distributor> = {
  '411001': {
    name: 'Shree Ganesh Agencies, Pune',
    phone: '+91 98220 41101',
    eta: 'Within 18 hrs',
  },
  '302001': {
    name: 'Jaipur Foods & Distributors',
    phone: '+91 98290 30201',
    eta: 'Within 20 hrs',
  },
};

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'NCPL-8421',
    items: [
      { skuId: 'chivda45', qty: 2 },
      { skuId: 'namkeen20', qty: 1 },
    ],
    total: 2620,
    rebate: 39.3,
    statusEn: 'Out for Delivery · Dispatched 08:30 AM',
    statusHi: 'डिलीवरी के लिए निकला · सुबह 08:30 बजे रवाना',
  },
];

export function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatINR(num: number): string {
  return '₹' + Number(num).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
