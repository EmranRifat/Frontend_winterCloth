export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export interface MockAdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  location: string;
  itemsCount: number;
  total: number;
  status: OrderStatus;
  courier: string;
  trackingNumber: string;
  date: string;
  paymentMethod: string;
  garments: string[];
}

export interface MockAdminCustomer {
  id: string;
  name: string;
  email: string;
  location: string;
  tier: "Arctic Circle" | "Summit Elite" | "Basecamp";
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export const INITIAL_ORDERS: MockAdminOrder[] = [
  {
    id: "ord-101",
    orderNumber: "NP-2026-8812A",
    customerName: "Astrid Lindqvist",
    customerEmail: "astrid@polar-inst.no",
    location: "Tromsø, Norway",
    itemsCount: 2,
    total: 1510,
    status: "processing",
    courier: "Alpine Air Courier",
    trackingNumber: "EXP-GLC-991823",
    date: "10 mins ago",
    paymentMethod: "Credit Card",
    garments: ["Apex Sub-Zero Parka (M)", "St. Moritz Cashmere (S)"],
  },
  {
    id: "ord-102",
    orderNumber: "NP-2026-7491C",
    customerName: "Marcello Vane",
    customerEmail: "marcello@alpinist.ch",
    location: "Zermatt, Switzerland",
    itemsCount: 3,
    total: 1160,
    status: "shipped",
    courier: "DHL Express Arctic",
    trackingNumber: "EXP-GLC-881234",
    date: "1 hour ago",
    paymentMethod: "Apple Pay",
    garments: ["Matterhorn 3L Storm Shell (L)", "Verbier Ski Bib (L)"],
  },
  {
    id: "ord-103",
    orderNumber: "NP-2026-6632K",
    customerName: "Elena Rostova",
    customerEmail: "elena@vogue-ski.com",
    location: "St. Moritz, Engadin",
    itemsCount: 1,
    total: 680,
    status: "shipped",
    courier: "FedEx Alpine Priority",
    trackingNumber: "EXP-GLC-774912",
    date: "4 hours ago",
    paymentMethod: "Klarna",
    garments: ["Aura Cloud Oversized Down Puffer (S)"],
  },
  {
    id: "ord-104",
    orderNumber: "NP-2026-5519P",
    customerName: "Julian Thorne",
    customerEmail: "j.thorne@aspen-lodge.com",
    location: "Aspen, Colorado, USA",
    itemsCount: 2,
    total: 575,
    status: "delivered",
    courier: "Alpine Air Courier",
    trackingNumber: "EXP-GLC-663812",
    date: "Yesterday",
    paymentMethod: "Credit Card",
    garments: ["Lofoten Arctic Grip Boot (M)", "Tromsø Royal Alpaca Set (M)"],
  },
  {
    id: "ord-105",
    orderNumber: "NP-2026-4402Z",
    customerName: "Freja Sorensen",
    customerEmail: "freja@oslo-outdoors.no",
    location: "Oslo, Norway",
    itemsCount: 1,
    total: 1250,
    status: "delivered",
    courier: "DHL Express Arctic",
    trackingNumber: "EXP-GLC-551904",
    date: "2 days ago",
    paymentMethod: "Credit Card",
    garments: ["Chamonix Merino Shearling Aviator (M)"],
  },
];

export const MOCK_CUSTOMERS: MockAdminCustomer[] = [
  {
    id: "cust-01",
    name: "Astrid Lindqvist",
    email: "astrid@polar-inst.no",
    location: "Tromsø, Norway",
    tier: "Arctic Circle",
    ordersCount: 7,
    totalSpent: 6420,
    lastOrderDate: "10 mins ago",
  },
  {
    id: "cust-02",
    name: "Marcello Vane",
    email: "marcello@alpinist.ch",
    location: "Zermatt, Switzerland",
    tier: "Summit Elite",
    ordersCount: 5,
    totalSpent: 4180,
    lastOrderDate: "1 hour ago",
  },
  {
    id: "cust-03",
    name: "Elena Rostova",
    email: "elena@vogue-ski.com",
    location: "St. Moritz, Engadin",
    tier: "Summit Elite",
    ordersCount: 4,
    totalSpent: 3290,
    lastOrderDate: "4 hours ago",
  },
  {
    id: "cust-04",
    name: "Julian Thorne",
    email: "j.thorne@aspen-lodge.com",
    location: "Aspen, Colorado, USA",
    tier: "Basecamp",
    ordersCount: 2,
    totalSpent: 1245,
    lastOrderDate: "Yesterday",
  },
  {
    id: "cust-05",
    name: "Freja Sorensen",
    email: "freja@oslo-outdoors.no",
    location: "Oslo, Norway",
    tier: "Arctic Circle",
    ordersCount: 6,
    totalSpent: 5110,
    lastOrderDate: "2 days ago",
  },
];

export const formatMoney = (val: number) => `$${val.toLocaleString()}`;
