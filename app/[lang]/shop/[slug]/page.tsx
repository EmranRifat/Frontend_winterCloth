import React, { Suspense } from "react";
import Link from "next/link";
import { productService } from "@/services/productService";
import { MOCK_PRODUCTS } from "@/data/mockProducts";
import ProductDetailsView from "@/components/products/ProductDetailsView";
import { Compass } from "lucide-react";
import { defaultLocale, hasLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

interface ProductPageProps {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return MOCK_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

async function ProductDetailContent({ params }: ProductPageProps) {
  const { lang, slug } = await params;
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const [product, dict] = await Promise.all([
    productService.getProductBySlug(slug),
    getDictionary(locale),
  ]);


  if (!product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white rounded-3xl p-10 max-w-md w-full text-center border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-xl font-bold uppercase text-slate-900">
            {dict.shop.notFoundTitle}
          </h2>
          <p className="text-xs text-slate-500">{dict.shop.notFoundDesc}</p>
          <Link
            href={localizePath(locale, "/shop")}
            className="inline-block px-6 py-3 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-wider hover:bg-slate-800 transition"
          >
            {dict.shop.exploreActive}
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts = await productService.getRelatedProducts(
    product.slug,
    product.category
  );

  return (
    <ProductDetailsView
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductDetailPage(props: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center bg-slate-50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
        </div>
      }
    >
      <ProductDetailContent {...props} />
    </Suspense>
  );
}
