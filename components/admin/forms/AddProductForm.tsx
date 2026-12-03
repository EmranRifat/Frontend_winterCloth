"use client";

import React, { useRef, useState } from "react";
import { useFormik } from "formik";
import { ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import { ProductCategory } from "@/types/product";
import { useI18n } from "@/i18n/I18nProvider";

export interface ProductPayload {
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  in_stock: boolean;
  description: string;
  thumbnail: string;
  thumbnail_file: File | null;
}

interface ProductFormProps {
  onProductCreated: (product: ProductPayload) => Promise<void> | void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

interface ProductFormValues {
  name: string;
  category: ProductCategory;
  price: string;
  stock: string;
  inStock: boolean;
  description: string;
  thumbnail: string;
}

const initialValues: ProductFormValues = {
  name: "",
  category: "parkas-down",
  price: "",
  stock: "10",
  inStock: true,
  description: "",
  thumbnail: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}


function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AddProductForm({
  onProductCreated,
  onCancel,
  isSubmitting = false,
}: ProductFormProps) {
  const { dict } = useI18n();
  const f = dict.admin.productForm;
  const catNames = dict.home.categories.items;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submittingRef = useRef(false);
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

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

      const stock = Number(values.stock);
      if (values.stock === "" || !Number.isInteger(stock) || stock < 0) {
        errors.stock = f.errStock;
      }

      if (!values.description.trim()) {
        errors.description = "Product description is required.";
      }

      const hasUploadedThumb = Boolean(thumbnailFile && thumbnailPreview);
      if (!hasUploadedThumb) {
        if (!values.thumbnail.trim()) {
          errors.thumbnail = f.errImageRequired;
        } else if (!values.thumbnail.startsWith("data:image/")) {
          try {
            const url = new URL(values.thumbnail);
            if (!["http:", "https:"].includes(url.protocol)) {
              errors.thumbnail = f.errImageInvalid;
            }
          } catch {
            errors.thumbnail = f.errImageInvalid;
          }
        }
      }

      return errors;
    },

    onSubmit: async (values, helpers) => {
      if (submittingRef.current || isSubmitting) return;
      submittingRef.current = true;

      const productData: ProductPayload = {
        name: values.name.trim(),
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        in_stock: values.inStock,
        description: values.description.trim(),
        thumbnail: thumbnailPreview || values.thumbnail.trim(),
        thumbnail_file: thumbnailFile,
      };

      try {
        await onProductCreated(productData);
      } finally {
        submittingRef.current = false;
        helpers.setSubmitting(false);
      }
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      formik.setFieldError("thumbnail", "Please select a valid image file.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setThumbnailFile(file);
      setThumbnailPreview(dataUrl);
      formik.setFieldValue("thumbnail", dataUrl);
      formik.setFieldTouched("thumbnail", true, false);
    } catch {
      formik.setFieldError("thumbnail", "Failed to read selected image.");
    }
  };

  const handleRemoveImage = () => {
    setThumbnailFile(null);
    setThumbnailPreview("");
    formik.setFieldValue("thumbnail", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const activePreviewUrl =
    thumbnailPreview ||
    (formik.values.thumbnail.startsWith("http") ||
      formik.values.thumbnail.startsWith("data:image/")
      ? formik.values.thumbnail
      : "");

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-900">{f.title}</h2>
        <p className="mt-1 text-sm text-slate-500">{f.subtitle}</p>
      </div>

      {/* Product Name */}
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

      {/* Category, Price, Stock */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
          <label className={labelClass}>{f.stockQty} *</label>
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

      {/* Description */}
      <div>
        <label className={labelClass}>{f.description} *</label>
        <textarea
          name="description"
          rows={3}
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={f.descriptionPlaceholder}
          className={inputClass}
        />
        {formik.touched.description && formik.errors.description && (
          <p className="mt-1 text-xs text-rose-600">
            {formik.errors.description}
          </p>
        )}
      </div>

      {/* Product Image (Upload or URL) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm font-medium text-gray-700">
            {f.productImage} *
          </label>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setImageMode("upload")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${imageMode === "upload"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
                }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setImageMode("url")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${imageMode === "url"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
                }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>URL</span>
            </button>
          </div>
        </div>

        {imageMode === "upload" ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-slate-900 hover:bg-slate-50"
          >
            <ImagePlus className="mb-1.5 h-7 w-7 text-slate-400" />
            <p className="text-sm font-medium text-slate-700">
              Click to upload product image
            </p>
            <p className="text-xs text-slate-500">PNG, JPG, WEBP</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        ) : (
          <input
            name="thumbnail"
            type="url"
            value={
              formik.values.thumbnail.startsWith("data:image/")
                ? ""
                : formik.values.thumbnail
            }
            onChange={(e) => {
              setThumbnailFile(null);
              setThumbnailPreview("");
              formik.handleChange(e);
            }}
            onBlur={formik.handleBlur}
            placeholder="https://example.com/product.jpg"
            className={inputClass}
          />
        )}

        {formik.touched.thumbnail && formik.errors.thumbnail && (
          <p className="text-xs text-rose-600">{formik.errors.thumbnail}</p>
        )}

        {activePreviewUrl && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="flex items-center gap-3 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePreviewUrl}
                alt="Product preview"
                className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">
                  {thumbnailFile ? thumbnailFile.name : "Image URL"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {thumbnailFile
                    ? `${thumbnailFile.type} · ${formatFileSize(thumbnailFile.size)}`
                    : formik.values.thumbnail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveImage}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          </div>
        )}
      </div>

      {/* In Stock */}
      <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
        <input
          type="checkbox"
          name="inStock"
          checked={formik.values.inStock}
          onChange={formik.handleChange}
          className="accent-gray-900"
        />
        <span>{f.inStock}</span>
      </label>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 cursor-pointer"
        >
          {f.cancel}
        </button>

        <button
          type="submit"
          disabled={formik.isSubmitting || isSubmitting}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {formik.isSubmitting || isSubmitting ? f.creating : f.createProduct}
        </button>
      </div>
    </form>
  );
}
