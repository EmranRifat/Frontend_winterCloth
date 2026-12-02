"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Check, ThermometerSnowflake, Eye, ImageOff } from "lucide-react";
import { Product } from "@/types/product";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useI18n } from "@/i18n/I18nProvider";

const emptySubscribe = () => () => { };

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { dict, localePath } = useI18n();
  const p = dict.product;

  const [selectedColor, setSelectedColor] = useState(product.availableColors[0]);
  const [isHovered, setIsHovered] = useState(false);
  const [addedRecently, setAddedRecently] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const addItem = useCartStore((state) => state.addItem);
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const isFavorited = isHydrated && isInWishlist(product.id);

  const defaultSize = product.availableSizes[1] || product.availableSizes[0] || "M";

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, defaultSize, selectedColor, 1);
    setAddedRecently(true);
    setTimeout(() => setAddedRecently(false), 2000);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  const displayImage =
    isHovered && product.images.length > 1
      ? product.images[1]
      : product.thumbnail || product.images[0];

  return (
    <div
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        <Link
          href={localePath(`/shop/${product.slug}`)}
          className="relative block w-full h-full"
        >
          {displayImage && !imgFailed ? (
            <Image
              src={displayImage}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              onError={() => setImgFailed(true)}
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center text-slate-400">
              <ImageOff className="h-8 w-8 text-slate-400" />
              <span className="line-clamp-2 font-serif text-xs font-semibold text-slate-600">
                {product.name}
              </span>
            </div>
          )}
        </Link>

        {/* Subtle hover bottom scrim for action bar contrast */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/45 via-slate-950/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.temperatureRating && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900/90 text-white backdrop-blur-md shadow-sm">
              <ThermometerSnowflake className="w-3 h-3 text-sky-400" />
              {product.temperatureRating.split(" / ")[0]}
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white shadow-sm">
              {p.bestSeller}
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-600 text-white shadow-sm">
              {p.newArrival}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isFavorited ? p.removeFromWishlist : p.addToWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 ${isFavorited
              ? "bg-rose-50 text-rose-500 shadow-sm"
              : "bg-white/80 text-slate-700 hover:text-slate-900 hover:bg-white"
            }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? "fill-rose-500" : ""}`} />
        </button>

        {/* Hover Action Bar */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {onQuickView && (
            <button
              type="button"
              onClick={handleQuickViewClick}
              className="flex-1 py-2.5 bg-white/95 hover:bg-white text-slate-900 rounded-xl text-xs font-semibold uppercase tracking-wider backdrop-blur-md shadow-md flex items-center justify-center gap-1.5 transition active:scale-95"
            >
              <Eye className="w-3.5 h-3.5 text-slate-700" />
              <span>{p.quickView}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={addedRecently || !product.inStock}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5 transition active:scale-95 ${addedRecently
                ? "bg-emerald-600 text-white"
                : "bg-slate-950 hover:bg-slate-800 text-white"
              }`}
          >
            {addedRecently ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{p.added}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 text-sky-400" />
                <span>{p.quickAdd}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-[10px] text-sky-700">
              {product.categoryName}
            </span>

            {product.availableColors.length > 1 && (
              <div className="flex items-center gap-1">
                {product.availableColors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    onClick={() => setSelectedColor(c)}
                    className={`w-3 h-3 rounded-full border transition-all ${selectedColor.name === c.name
                        ? "ring-2 ring-slate-900 scale-110"
                        : "border-slate-300 hover:scale-105"
                      }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link
            href={localePath(`/shop/${product.slug}`)}
            className="font-serif text-sm font-bold text-slate-900 hover:text-sky-600 line-clamp-1 transition"
          >
            {product.name}
          </Link>

          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
            {product.tagline}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-bold text-slate-950">
              ${product.price}
            </span>
            {product.originalPrice && (
              <span className="font-mono text-xs text-slate-400 line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[11px] text-slate-600 font-medium">
            <span className="text-amber-500">★</span>
            <span>{product.rating}</span>
            <span className="text-slate-400">({product.reviewCount})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
