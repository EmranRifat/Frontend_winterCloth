"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Check,
  ThermometerSnowflake,
  ShieldCheck,
  Truck,
  RotateCcw,
  Ruler,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Star,
  ArrowRight,
} from "lucide-react";
import { Product } from "@/types/product";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useI18n } from "@/i18n/I18nProvider";
import ProductCard from "./ProductCard";

const emptySubscribe = () => () => { };

interface ProductDetailsViewProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailsView({
  product,
  relatedProducts,
}: ProductDetailsViewProps) {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const p = dict.product;

  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || product.thumbnail
  );
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes[1] || product.availableSizes[0] || "M"
  );
  const [selectedColor, setSelectedColor] = useState(
    product.availableColors[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<string>("features");

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const addItem = useCartStore((state) => state.addItem);
  const closeCart = useCartStore((state) => state.closeCart);
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const isFavorited = isHydrated && isInWishlist(product.id);

  const currentVariant = product.variants.find(
    (v) => v.size === selectedSize && v.colorName === selectedColor.name
  );
  const remainingStock = currentVariant ? currentVariant.stock : 8;

  const handleAddToCart = () => {
    addItem(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleOrderNow = () => {
    addItem(product, selectedSize, selectedColor, quantity);
    closeCart();
    router.push(localePath("/checkout"));
  };

  const toggleAccordion = (section: string) => {
    setActiveAccordion(activeAccordion === section ? "" : section);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center space-x-2 text-xs font-mono text-slate-500 mb-8 uppercase tracking-wider">
          <Link href={localePath("/")} className="hover:text-slate-900 transition">
            {dict.common.home}
          </Link>
          <span>/</span>
          <Link href={localePath("/shop")} className="hover:text-slate-900 transition">
            {dict.common.collection}
          </Link>
          <span>/</span>
          <Link
            href={localePath(`/shop?category=${product.category}`)}
            className="hover:text-slate-900 transition"
          >
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-sm">
              <Image
                src={selectedImage}
                alt={product.name}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center transition-all duration-500"
              />

              {product.temperatureRating && (
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-950/90 text-white backdrop-blur-md shadow-md">
                    <ThermometerSnowflake className="w-4 h-4 text-sky-400" />
                    {product.temperatureRating}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md shadow-sm transition ${isFavorited
                  ? "bg-rose-50 text-rose-500"
                  : "bg-white/80 text-slate-700 hover:text-slate-900 hover:bg-white"
                  }`}
                aria-label={isFavorited ? p.removeFromWishlist : p.addToWishlist}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? "fill-rose-500" : ""}`} />
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition ${selectedImage === img
                      ? "border-slate-950 ring-2 ring-slate-950/20"
                      : "border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100"
                      }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} angle ${idx + 1}`}
                      fill
                      unoptimized
                      sizes="150px"
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">
                  {p.insulation}
                </span>
                <span className="font-serif font-bold text-xs text-slate-900 line-clamp-1 mt-0.5">
                  {product.insulation}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">
                  {p.waterproof}
                </span>
                <span className="font-serif font-bold text-xs text-slate-900 line-clamp-1 mt-0.5">
                  {product.waterproofRating}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">
                  {p.garmentFit}
                </span>
                <span className="font-serif font-bold text-xs text-slate-900 line-clamp-1 mt-0.5">
                  {product.fit}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Garment Specs & Purchasing */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest font-bold text-sky-700">
                    {product.categoryName}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    SKU: {product.sku}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 uppercase tracking-tight">
                  {product.name}
                </h1>

                <p className="text-xs sm:text-sm text-slate-500 italic">
                  {product.tagline}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className="font-bold text-xs text-slate-900 font-mono">
                    {product.rating}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({product.reviewCount} {p.verifiedAlpineReviews})
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-black text-slate-950">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="font-mono text-base text-slate-400 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                </div>

                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
                  {p.freeExpressShipping}
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-900">
                    {p.colorway}
                  </span>
                  <span className="text-slate-600 font-medium">
                    {selectedColor.name}
                  </span>
                </div>
                <div className="flex gap-2.5">
                  {product.availableColors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`p-1 rounded-full border-2 transition ${selectedColor.name === color.name
                        ? "border-slate-950 scale-105"
                        : "border-transparent hover:border-slate-300"
                        }`}
                    >
                      <span
                        className="block w-7 h-7 rounded-full border border-black/10 shadow-sm"
                        style={{ backgroundColor: color.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-900">
                    {p.alpineSize}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(true)}
                    className="text-sky-700 hover:text-sky-900 font-semibold flex items-center gap-1 underline underline-offset-2"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>{p.sizeGuide}</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {product.availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition text-center ${selectedSize === size
                        ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                        : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                        }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>
                    {p.status}{" "}
                    <strong className="text-emerald-600 font-semibold">
                      {p.inStockTested}
                    </strong>
                  </span>
                  <span className="text-amber-700 font-medium">
                    {p.unitsAvailable
                      .replace("{count}", String(remainingStock))
                      .replace("{size}", selectedSize)}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                  <div className="flex items-center justify-between sm:justify-center border border-slate-300 rounded-lg px-2 py-1.5 bg-white shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-1 text-slate-600 hover:text-slate-950 cursor-pointer"
                      aria-label={dict.cart.decreaseQty}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(Math.min(remainingStock, quantity + 1))
                      }
                      disabled={quantity >= remainingStock}
                      className="p-1 text-slate-600 hover:text-slate-950 disabled:opacity-30 cursor-pointer"
                      aria-label={dict.cart.increaseQty}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 flex-1">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={isAdded}
                      className={`w-full px-3 py-2.5 rounded-lg text-[11px] uppercase font-bold tracking-wider shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap transition active:scale-[0.99] cursor-pointer ${
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-sky-600 hover:bg-sky-700 text-white"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{p.addedToExpeditionBag}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleOrderNow}
                      className="w-full px-3 py-2.5 rounded-lg text-[11px] uppercase font-bold tracking-wider shadow-sm bg-slate-950 hover:bg-slate-800 text-white flex items-center justify-center gap-1.5 whitespace-nowrap transition active:scale-[0.99] cursor-pointer"
                    >
                      <span>
                        {p.equipNow} • ${Number((product.price * quantity).toFixed(2))}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-sky-600" />
                  <span>{p.guaranteeCourier}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4 text-emerald-600" />
                  <span>{p.guaranteeReturns}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>{p.guaranteeRepair}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 space-y-2">
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("features")}
                  className="w-full px-4 py-3 bg-white hover:bg-slate-50 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-900 transition"
                >
                  <span>{p.engineeredFeatures}</span>
                  {activeAccordion === "features" ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {activeAccordion === "features" && (
                  <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 space-y-2">
                    <p className="leading-relaxed mb-3">{product.description}</p>
                    <ul className="space-y-1.5 list-disc pl-4">
                      {product.features.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("materials")}
                  className="w-full px-4 py-3 bg-white hover:bg-slate-50 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-900 transition"
                >
                  <span>{p.materialsProvenance}</span>
                  {activeAccordion === "materials" ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {activeAccordion === "materials" && (
                  <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 space-y-2">
                    <ul className="space-y-1.5 list-disc pl-4">
                      {product.materials.map((mat, i) => (
                        <li key={i}>{mat}</li>
                      ))}
                    </ul>
                    {product.weight && (
                      <p className="pt-2 text-slate-500">
                        {p.totalGarmentWeight}{" "}
                        <strong>{product.weight}</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("care")}
                  className="w-full px-4 py-3 bg-white hover:bg-slate-50 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-900 transition"
                >
                  <span>{p.careMaintenance}</span>
                  {activeAccordion === "care" ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {activeAccordion === "care" && (
                  <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 space-y-2">
                    <ul className="space-y-1.5 list-disc pl-4">
                      {product.careInstructions.map((instruction, i) => (
                        <li key={i}>{instruction}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <div className="flex justify-between items-end mb-8">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
                  {p.completeLayering}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight mt-1">
                  {p.recommendedPairings}
                </h3>
              </div>
              <Link
                href={localePath("/shop")}
                className="text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-sky-700 underline underline-offset-4"
              >
                {p.viewCatalog}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setShowSizeGuide(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 z-10 shadow-2xl border border-slate-100 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-sky-600" />
                <h3 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-950">
                  {p.sizingMatrixTitle}
                </h3>
              </div>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="text-slate-400 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {p.sizingMatrixDesc}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-mono uppercase">
                    <th className="p-3">{p.tableSize}</th>
                    <th className="p-3">{p.tableChest}</th>
                    <th className="p-3">{p.tableWaist}</th>
                    <th className="p-3">{p.tableSleeve}</th>
                    <th className="p-3">{p.tableHeight}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                  <tr>
                    <td className="p-3 font-bold text-slate-900">XS</td>
                    <td className="p-3">88 - 92</td>
                    <td className="p-3">74 - 78</td>
                    <td className="p-3">82</td>
                    <td className="p-3">165 - 172</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900">S</td>
                    <td className="p-3">93 - 98</td>
                    <td className="p-3">79 - 84</td>
                    <td className="p-3">84</td>
                    <td className="p-3">170 - 178</td>
                  </tr>
                  <tr className="bg-sky-50/50">
                    <td className="p-3 font-bold text-slate-900">M</td>
                    <td className="p-3">99 - 104</td>
                    <td className="p-3">85 - 90</td>
                    <td className="p-3">86</td>
                    <td className="p-3">175 - 183</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900">L</td>
                    <td className="p-3">105 - 110</td>
                    <td className="p-3">91 - 96</td>
                    <td className="p-3">88</td>
                    <td className="p-3">180 - 188</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900">XL</td>
                    <td className="p-3">111 - 118</td>
                    <td className="p-3">97 - 104</td>
                    <td className="p-3">90</td>
                    <td className="p-3">185 - 195</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="w-full py-3 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-wider hover:bg-slate-800 transition"
              >
                {p.closeSizingGuide}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
