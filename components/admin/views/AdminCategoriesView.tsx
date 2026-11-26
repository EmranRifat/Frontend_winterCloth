"use client";

import React, { useState } from "react";
import { FolderTree, Plus, Trash2 } from "lucide-react";
import { CATEGORIES } from "@/data/mockProducts";
import { useI18n } from "@/i18n/I18nProvider";

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  itemCount: number;
  active: boolean;
}

export default function AdminCategoriesView() {
  const { dict } = useI18n();
  const c = dict.admin.categories;
  const localizedNames = dict.home.categories.items as Record<
    string,
    { name: string; tagline: string }
  >;

  const [categories, setCategories] = useState<AdminCategory[]>(() =>
    CATEGORIES.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      tagline: cat.tagline,
      itemCount: cat.itemCount,
      active: true,
    }))
  );

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const generatedSlug =
      slug.trim() ||
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    setCategories((prev) => [
      {
        id: `cat-${Date.now()}`,
        name: name.trim(),
        slug: generatedSlug || `cat-${Date.now()}`,
        tagline: tagline.trim() || "—",
        itemCount: 0,
        active: true,
      },
      ...prev,
    ]);
    setName("");
    setSlug("");
    setTagline("");
  };

  const toggleActive = (id: string) => {
    setCategories((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleDelete = (id: string) => {
    setCategories((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
          {c.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
          {c.title} ({categories.length})
        </h1>
        <p className="mt-1 text-xs text-gray-500">{c.subtitle}</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-4"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={c.namePlaceholder}
          required
          className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder={c.slugPlaceholder}
          className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder={c.descPlaceholder}
          className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gray-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" />
          <span>{c.addCategory}</span>
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{c.colCategory}</th>
                <th className="px-4 py-3.5">{c.colSlug}</th>
                <th className="px-4 py-3.5">{c.colProducts}</th>
                <th className="px-4 py-3.5">{c.colStatus}</th>
                <th className="px-4 py-3.5 text-right">{c.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => {
                const displayName = localizedNames[cat.id]?.name ?? cat.name;
                const displayTagline =
                  localizedNames[cat.id]?.tagline ?? cat.tagline;

                return (
                  <tr
                    key={cat.id}
                    className="transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/60"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                          <FolderTree className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {displayName}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            {displayTagline}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-gray-600">
                      /{cat.slug}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-gray-900">
                      {cat.itemCount} {c.productsCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(cat.id)}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase transition ${
                          cat.active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-gray-100 text-gray-500"
                        }`}
                      >
                        {cat.active ? c.active : c.hidden}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{c.delete}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
