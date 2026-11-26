"use client";

import React from "react";
import { useFormik } from "formik";
import { ProductCategory, GenderCategory } from "@/types/product";
import { useI18n } from "@/i18n/I18nProvider";

interface ProductFormProps {
  onProductCreated: (product: ProductPayload) => void;
  onCancel: () => void;
}

export interface ProductPayload {
  name: string;
  description: string;
  category: ProductCategory;
  gender: GenderCategory;
  price: number;
  original_price: number | null;
  thumbnail: string;
  sku: string | null;
  stock: number;
  in_stock: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
}

interface ProductFormValues {
  name: string;
  description: string;
  category: ProductCategory;
  gender: GenderCategory;
  price: string;
  originalPrice: string;
  thumbnail: string;
  stock: string;
  sku: string;
  inStock: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
}

const initialValues: ProductFormValues = {
  name: "",
  description: "",
  category: "parkas-down",
  gender: "unisex",
  price: "",
  originalPrice: "",
  thumbnail: "",
  stock: "10",
  sku: "",
  inStock: true,
  isNewArrival: false,
  isFeatured: false,
  isBestSeller: false,
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

export default function AddProductForm({
  onProductCreated,
  onCancel,
}: ProductFormProps) {
  const { dict } = useI18n();
  const f = dict.admin.productForm;
  const catNames = dict.home.categories.items;

  const categories: { label: string; value: ProductCategory }[] = [
    { label: catNames["parkas-down"].name, value: "parkas-down" },
    { label: catNames["technical-shells"].name, value: "technical-shells" },
    { label: catNames["knitwear-cashmere"].name, value: "knitwear-cashmere" },
    { label: catNames["ski-snowboard"].name, value: "ski-snowboard" },
    { label: catNames["thermal-boots"].name, value: "thermal-boots" },
    { label: catNames["accessories"].name, value: "accessories" },
    { label: dict.common.men, value: "men" },
    { label: dict.common.women, value: "women" },
    { label: dict.common.kids, value: "kids" },
  ];

  const formik = useFormik<ProductFormValues>({
    initialValues,

    validate: (values) => {
      const errors: Partial<Record<keyof ProductFormValues, string>> = {};

      if (!values.name.trim()) {
        errors.name = f.errName;
      }

      const price = Number(values.price);
      if (!values.price || !Number.isFinite(price) || price <= 0) {
        errors.price = f.errPrice;
      }

      if (!values.thumbnail.trim()) {
        errors.thumbnail = f.errImageRequired;
      } else {
        try {
          const url = new URL(values.thumbnail);
          if (!["http:", "https:"].includes(url.protocol)) {
            errors.thumbnail = f.errImageInvalid;
          }
        } catch {
          errors.thumbnail = f.errImageInvalid;
        }
      }

      if (values.originalPrice) {
        const originalPrice = Number(values.originalPrice);
        if (!Number.isFinite(originalPrice) || originalPrice < 0) {
          errors.originalPrice = f.errOriginalPrice;
        }
      }

      const stock = Number(values.stock);
      if (values.stock === "" || !Number.isInteger(stock) || stock < 0) {
        errors.stock = f.errStock;
      }

      return errors;
    },

    onSubmit: (values) => {
      const productData: ProductPayload = {
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category,
        gender: values.gender,
        price: Number(values.price),
        original_price: values.originalPrice ? Number(values.originalPrice) : null,
        thumbnail: values.thumbnail.trim(),
        sku: values.sku.trim() || null,
        stock: Number(values.stock),
        in_stock: values.inStock,
        is_new_arrival: values.isNewArrival,
        is_featured: values.isFeatured,
        is_best_seller: values.isBestSeller,
      };

      onProductCreated(productData);
    },
  });

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-900">{f.title}</h2>
        <p className="mt-1 text-sm text-slate-500">{f.subtitle}</p>
      </div>

      <div className="space-y-4">
        <h3 className="border-b border-slate-200 pb-2 font-semibold text-slate-900">
          {f.basicInfo}
        </h3>

        <div>
          <label className={labelClass}>{f.productName}</label>
          <input
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder={f.productNamePlaceholder}
            className={inputClass}
          />
          {formik.touched.name && formik.errors.name && (
            <p className="mt-1 text-xs text-rose-600">{formik.errors.name}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>{f.description}</label>
          <textarea
            name="description"
            rows={4}
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder={f.descriptionPlaceholder}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>{f.category}</label>
            <select
              name="category"
              value={formik.values.category}
              onChange={formik.handleChange}
              className={inputClass}
            >
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>{f.gender}</label>
            <select
              name="gender"
              value={formik.values.gender}
              onChange={formik.handleChange}
              className={inputClass}
            >
              <option value="unisex">{f.unisex}</option>
              <option value="men">{dict.common.men}</option>
              <option value="women">{dict.common.women}</option>
              <option value="kids">{dict.common.kids}</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>{f.sku}</label>
          <input
            name="sku"
            value={formik.values.sku}
            onChange={formik.handleChange}
            placeholder={f.skuPlaceholder}
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="border-b border-slate-200 pb-2 font-semibold text-slate-900">
          {f.pricingInventory}
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>{f.price}</label>
            <input
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              value={formik.values.price}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="0.00"
              className={inputClass}
            />
            {formik.touched.price && formik.errors.price && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.price}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>{f.originalPrice}</label>
            <input
              type="number"
              name="originalPrice"
              min="0"
              step="0.01"
              value={formik.values.originalPrice}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder={f.optional}
              className={inputClass}
            />
            {formik.touched.originalPrice && formik.errors.originalPrice && (
              <p className="mt-1 text-xs text-rose-600">
                {formik.errors.originalPrice}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>{f.stockQty}</label>
            <input
              type="number"
              name="stock"
              min="0"
              step="1"
              value={formik.values.stock}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass}
            />
            {formik.touched.stock && formik.errors.stock && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.stock}</p>
            )}
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-900">
          {f.productImage}
        </h3>

        <label className={labelClass}>{f.imageUrl}</label>
        <input
          name="thumbnail"
          type="url"
          value={formik.values.thumbnail}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="https://example.com/product.jpg"
          className={inputClass}
        />
        {formik.touched.thumbnail && formik.errors.thumbnail && (
          <p className="mt-1 text-xs text-rose-600">{formik.errors.thumbnail}</p>
        )}
      </div>

      <div>
        <h3 className="mb-3 border-b border-slate-200 pb-2 font-semibold text-slate-900">
          {f.productStatus}
        </h3>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: f.inStock, name: "inStock" },
            { label: f.newArrival, name: "isNewArrival" },
            { label: f.featured, name: "isFeatured" },
            { label: f.bestSeller, name: "isBestSeller" },
          ].map((item) => (
            <label
              key={item.name}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 hover:bg-slate-100"
            >
              <input
                type="checkbox"
                name={item.name}
                checked={
                  formik.values[item.name as keyof ProductFormValues] as boolean
                }
                onChange={formik.handleChange}
                className="accent-gray-900"
              />
              {item.label}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          {f.cancel}
        </button>

        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          {formik.isSubmitting ? f.creating : f.createProduct}
        </button>
      </div>
    </form>
  );
}
