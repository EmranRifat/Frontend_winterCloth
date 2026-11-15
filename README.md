# NØRDEN ALPIN // Extreme Sub-Zero Outerwear & Alpine Essentials

A modern, luxury, fully responsive winter clothing e-commerce platform built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, **Axios**, **React Hook Form**, **Zustand**, and **Next.js Image**.

The platform is designed with an alpine editorial aesthetic and engineered to interface seamlessly with a **FastAPI + PostgreSQL** backend.

---

## 1. Quick Start with Yarn

### Install Dependencies
```bash
yarn install
```

### Run the Development Server
```bash
yarn dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Build for Production
```bash
yarn build
```

### Start the Production Server
```bash
yarn start
```

---

## 2. Technology Stack

- **Framework**: Next.js 16 (App Router + Turbopack + Partial Prerendering)
- **Package Manager**: **Yarn** (`yarn.lock` enabled)
- **Language**: TypeScript 5 (Strict Mode)
- **Styling**: Tailwind CSS v4 & Frosted Glass Utilities
- **Icons**: Lucide React (`lucide-react`)
- **State Management**: Zustand (`store/useCartStore.ts` & `store/useWishlistStore.ts`)
- **Forms**: React Hook Form (`react-hook-form`)
- **API Client**: Axios (`services/apiClient.ts`)
- **Media**: Next.js `<Image />` component with Unsplash CDN remote patterns

---

## 3. Key Pages & Routes

- **`/`** - Editorial Home: Alpine Hero, Disciplines Grid, Featured Drop, Materials Lab (Interactive 4-layer diagram), Expedition Lookbook, Field Reports.
- **`/shop`** - Comprehensive Catalog: Category filters, Gender filters, Price slider, In-stock toggle, Sort dropdown, and Live Search.
- **`/shop/[slug]`** - Product Detail: Multi-angle gallery, Temperature rating (-40°C), Size selector with live inventory, Interactive Size Guide Matrix, Features/Materials/Care accordions, and Recommended pairings.
- **`/cart`** - Dedicated Bag: Quantity controls, Free Shipping unlocked at $250 progress tracker, Promo code validator (`ARCTIC10`, `WINTER20`).
- **`/checkout`** - Secure Dispatch Checkout: React Hook Form address & credit card validation with 256-bit SSL styling.
- **`/checkout/success`** - Order Confirmed: Generated order ID, tracking number, printable invoice, and 4-stage fulfillment milestone tracker.
- **`/wishlist`** - Saved Garments: Persistent favorites drawer and quick move-to-bag.
- **`/about`** - Alpine Heritage: Brand story from Tromsø at 69°N, thermal science lab testing, and RDS down certification.
- **`/contact`** - Expedition Concierge: Polar expedition advisory and sizing consultation form.

---

## 4. FastAPI & PostgreSQL Backend Integration

The frontend includes an Axios client configured in `services/apiClient.ts`.

Configure your FastAPI URL in `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Expected Endpoints:
- `GET /api/v1/products` - Filtered & paginated product catalog
- `GET /api/v1/products/{slug}` - Single product details
- `GET /api/v1/categories` - Product categories
- `POST /api/v1/orders` - Order placement
- `GET /api/v1/orders/{order_id}` - Order status tracking

*Note: If the FastAPI server is offline during development, the frontend automatically falls back to rich mock data and local storage, ensuring full functionality out of the box.*
