"use client";

import React, { useState } from "react";
import { Star, Check, EyeOff, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type ReviewStatus = "published" | "pending" | "hidden";

interface AdminReview {
  id: string;
  customer: string;
  product: string;
  rating: number;
  comment: string;
  date: string;
  status: ReviewStatus;
}

const INITIAL_REVIEWS: AdminReview[] = [
  {
    id: "rev-1",
    customer: "Astrid Lindqvist",
    product: "Apex Sub-Zero Expedition Parka",
    rating: 5,
    comment:
      "Incredible warmth in freezing wind. Zippers and pockets feel rock solid.",
    date: "2026-11-22",
    status: "published",
  },
  {
    id: "rev-2",
    customer: "Marcello Vane",
    product: "Matterhorn 3L Technical Storm Shell",
    rating: 5,
    comment: "Lightweight, completely windproof, and great sleeve mobility.",
    date: "2026-11-23",
    status: "pending",
  },
  {
    id: "rev-3",
    customer: "Elena Rostova",
    product: "St. Moritz 8-Ply Cashmere Turtleneck",
    rating: 4,
    comment: "Ultra soft fabric and clean drape. Runs slightly relaxed.",
    date: "2026-11-24",
    status: "published",
  },
];

const STATUS_BADGE: Record<ReviewStatus, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  hidden: "border-gray-200 bg-gray-100 text-gray-600",
};

export default function AdminReviewsView() {
  const { dict } = useI18n();
  const r = dict.admin.reviews;

  const [reviews, setReviews] = useState<AdminReview[]>(INITIAL_REVIEWS);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");

  const statusLabels: Record<ReviewStatus, string> = {
    published: r.published,
    pending: r.pending,
    hidden: r.hidden,
  };

  const filtered =
    filter === "all"
      ? reviews
      : reviews.filter((item) => item.status === filter);

  const setStatus = (id: string, status: ReviewStatus) => {
    setReviews((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const removeReview = (id: string) => {
    setReviews((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
          {r.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
          {r.title} ({filtered.length})
        </h1>
        <p className="mt-1 text-xs text-gray-500">{r.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
        {(
          [
            { id: "all", label: r.filterAll },
            { id: "published", label: r.filterPublished },
            { id: "pending", label: r.filterPending },
            { id: "hidden", label: r.filterHidden },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition ${
              filter === tab.id
                ? "bg-gray-900 font-bold text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center font-mono text-xs text-gray-500">
            {r.empty}
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">
                    {item.customer}
                  </span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs font-medium text-gray-600">
                    {item.product}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      STATUS_BADGE[item.status]
                    }`}
                  >
                    {statusLabels[item.status]}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                  ))}
                  <span className="ml-2 font-mono text-[11px] text-gray-400">
                    {item.date}
                  </span>
                </div>

                <p className="text-xs text-gray-600">{item.comment}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => setStatus(item.id, "published")}
                    className="inline-flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-gray-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{r.approve}</span>
                  </button>
                )}
                {item.status !== "hidden" && (
                  <button
                    type="button"
                    onClick={() => setStatus(item.id, "hidden")}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{r.hide}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeReview(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{r.delete}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
