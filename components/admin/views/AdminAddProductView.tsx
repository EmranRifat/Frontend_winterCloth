"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ArrowLeft, CheckCircle2, Terminal } from "lucide-react";
import AddProductForm, {
  type ProductPayload,
} from "@/components/admin/forms/AddProductForm";
import { useAdminProductStore } from "@/store/useAdminProductStore";
import { useCreateProductData } from "@/hooks/useProducts";
import { useI18n } from "@/i18n/I18nProvider";

interface SubmittedSummary {
  savedVia: "api" | "local";
  submittedAt: string;
  preview: Record<string, unknown>;
}

function summarizeImageValue(value: string): string {
  if (value.startsWith("data:image/")) {
    return `${value.slice(0, 48)}... (${value.length} chars base64)`;
  }
  return value;
}

export default function AdminAddProductView() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const addProduct = useAdminProductStore((state) => state.addProduct);
  const { mutateAsync: createProduct, isPending } = useCreateProductData();
  const submittingRef = useRef(false);

  const [formKey, setFormKey] = useState(0);
  const [lastSubmitted, setLastSubmitted] = useState<SubmittedSummary | null>(
    null
  );

  const handleProductCreated = async (payload: ProductPayload) => {
    if (submittingRef.current || isPending) return;
    submittingRef.current = true;

    try {
      const thumbnailFileInfo = payload.thumbnail_file
        ? {
            name: payload.thumbnail_file.name,
            type: payload.thumbnail_file.type,
            size: payload.thumbnail_file.size,
          }
        : null;

      const readableSummary = {
        name: payload.name,
        category: payload.category,
        price: payload.price,
        stock: payload.stock,
        in_stock: payload.in_stock,
        status: "pending",
        description: payload.description,
        thumbnail: summarizeImageValue(payload.thumbnail),
        thumbnail_file: thumbnailFileInfo,
      };

      console.group("Add Product Submitted");
      console.log("Submitted Product Data:", payload);
      console.log("Readable Summary:", readableSummary);
      console.groupEnd();

      const apiResponse = await createProduct({
        name: payload.name,
        price: payload.price,
        in_stock: payload.in_stock,
        description: payload.description,
        category: payload.category,
        thumbnail: payload.thumbnail,
        thumbnail_file: payload.thumbnail_file,
        stock: payload.stock,
        status: "pending",
      });

      console.log("POST /api/product response:", apiResponse);

      if (apiResponse.status === "success" && apiResponse.product_data) {
        addProduct(
          {
            ...payload,
            thumbnail: apiResponse.product_data.thumbnail || payload.thumbnail,
          },
          { id: apiResponse.product_data.id, status: "pending" }
        );
        toast.success(
          apiResponse.message || `Product "${payload.name}" created successfully!`
        );
        setFormKey((prev) => prev + 1);
        setLastSubmitted({
          savedVia: "api",
          submittedAt: new Date().toLocaleTimeString(),
          preview: readableSummary,
        });
      } else {
        toast.error(
          apiResponse.message || "Failed to create product on server."
        );
      }
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={localePath("/admin/products")}
            className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-gray-600 transition hover:text-gray-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{a.backToCatalog}</span>
          </Link>
          <h1 className="font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {a.addProductTitle}
          </h1>
        </div>
      </div>

      {lastSubmitted && (
        <div className="mx-auto max-w-2xl space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Product created at {lastSubmitted.submittedAt}
                </p>
                <p className="text-xs text-emerald-800">
                  {lastSubmitted.savedVia === "api"
                    ? "Saved to backend API and logged to browser console."
                    : "Saved locally and logged to browser console."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormKey((prev) => prev + 1);
                  setLastSubmitted(null);
                }}
                className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 cursor-pointer"
              >
                Add Another
              </button>
              <Link
                href={localePath("/admin/products")}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                View Products
              </Link>
            </div>
          </div>

          <details className="rounded-lg border border-emerald-200 bg-slate-950 text-slate-100">
            <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 font-mono text-xs font-semibold text-emerald-300">
              <Terminal className="h-3.5 w-3.5" />
              <span>Submitted Data Preview</span>
            </summary>
            <pre className="max-h-60 overflow-auto border-t border-slate-800 p-3 font-mono text-[11px] leading-relaxed text-slate-200">
              {JSON.stringify(lastSubmitted.preview, null, 2)}
            </pre>
          </details>
        </div>
      )}

      <AddProductForm
        key={formKey}
        isSubmitting={isPending}
        onProductCreated={handleProductCreated}
        onCancel={() => router.push(localePath("/admin/products"))}
      />
    </div>
  );
}
