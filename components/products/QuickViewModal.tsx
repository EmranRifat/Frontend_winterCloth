"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  ThermometerSnowflake,
  Check,
  ShoppingBag,
  ArrowRight,
  Plus,
  Minus,
} from "lucide-react";
import { Product } from "@/types/product";
import { useCartStore } from "@/store/useCartStore";
import { useI18n } from "@/i18n/I18nProvider";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({
  product,
  onClose,
}: QuickViewModalProps) {
  if (!product) return null;

  return <QuickViewContent product={product} onClose={onClose} />;
}

function QuickViewContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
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

  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="min-h-full flex items-center justify-center p-4 text-center sm:p-6">
        <div className="relative bg-white rounded-3xl max-w-4xl w-full text-left overflow-hidden shadow-2xl z-10 border border-slate-100 animate-in zoom-in-95 duration-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            aria-label={dict.common.close}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="bg-slate-50 p-6 flex flex-col justify-between">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm border border-slate-200/60">
                <Image
                  src={selectedImage}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                />

                {product.temperatureRating && (
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/90 text-white backdrop-blur-md">
                      <ThermometerSnowflake className="w-3.5 h-3.5 text-sky-400" />
                      {product.temperatureRating}
                    </span>
                  </div>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`relative w-16 h-20 rounded-xl overflow-hidden border-2 transition flex-shrink-0 ${
                        selectedImage === img
                          ? "border-slate-900 ring-2 ring-slate-900/20"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} thumb ${idx}`}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover object-center"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-sky-700 font-bold uppercase tracking-wider mb-1">
                    <span>{product.categoryName}</span>
                    <span className="text-slate-500 font-normal">
                      SKU: {product.sku}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-950">
                    {product.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 italic">
                    {product.tagline}
                  </p>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-2xl font-bold text-slate-950">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="font-mono text-sm text-slate-400 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                  <div className="ml-auto flex items-center gap-1 text-xs text-slate-600">
                    <span className="text-amber-500">★</span>
                    <span className="font-bold">{product.rating}</span>
                    <span className="text-slate-400">
                      ({product.reviewCount} {p.alpineReviews})
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {product.description}
                </p>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-slate-900">
                      {p.color}
                    </span>
                    <span className="text-slate-600 font-medium">
                      {selectedColor.name}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {product.availableColors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`group relative p-1 rounded-full border-2 transition ${
                          selectedColor.name === color.name
                            ? "border-slate-900"
                            : "border-transparent hover:border-slate-300"
                        }`}
                      >
                        <span
                          className="block w-6 h-6 rounded-full border border-black/10 shadow-inner"
                          style={{ backgroundColor: color.hex }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-slate-900">
                      {p.selectSize}
                    </span>
                    <span className="text-slate-500 font-medium">
                      {p.alpineFit}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.availableSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider border transition ${
                          selectedSize === size
                            ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                            : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex gap-3">
                  <div className="flex items-center border border-slate-300 rounded-xl px-2">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-1 text-slate-600 hover:text-slate-900"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-1 text-slate-600 hover:text-slate-900"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isAdded}
                    className={`flex-1 py-3.5 rounded-xl text-xs uppercase font-bold tracking-wider shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99] ${
                      isAdded
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-950 hover:bg-slate-800 text-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{p.addedToBag}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-sky-400" />
                        <span>{p.addToExpeditionBag}</span>
                      </>
                    )}
                  </button>
                </div>

                <Link
                  href={localePath(`/shop/${product.slug}`)}
                  onClick={onClose}
                  className="w-full py-2.5 text-center text-xs text-slate-600 hover:text-slate-950 font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>{p.viewFullSpecs}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
