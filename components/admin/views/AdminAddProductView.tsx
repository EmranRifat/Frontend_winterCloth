"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AddProductForm, {
  type ProductPayload,
} from "@/components/admin/forms/AddProductForm";
import { useAdminProductStore } from "@/store/useAdminProductStore";
import { useI18n } from "@/i18n/I18nProvider";

export default function AdminAddProductView() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const addProduct = useAdminProductStore((state) => state.addProduct);

  const handleProductCreated = (payload: ProductPayload) => {
    addProduct(payload);
    router.push(localePath("/admin/products"));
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

      <AddProductForm
        onProductCreated={handleProductCreated}
        onCancel={() => router.push(localePath("/admin/products"))}
      />
    </div>
  );
}
