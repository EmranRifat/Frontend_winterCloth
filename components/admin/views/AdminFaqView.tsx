"use client";

import React, { useState } from "react";
import { HelpCircle, Plus, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type FaqTopic = "shipping" | "returns" | "payments" | "sizing";

interface FaqItem {
  id: string;
  topic: FaqTopic;
  questionBn: string;
  answerBn: string;
  questionEn: string;
  answerEn: string;
  published: boolean;
}

const INITIAL_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    topic: "shipping",
    questionBn: "অর্ডার ডেলিভারি হতে কত দিন সময় লাগে?",
    answerBn:
      "ঢাকার ভেতরে ২৪-৪৮ ঘণ্টা এবং ঢাকার বাইরে ৩-৫ কর্মদিবসের মধ্যে এক্সপ্রেস কুরিয়ারের মাধ্যমে ডেলিভারি করা হয়। $250-এর বেশি অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি।",
    questionEn: "How long does order delivery take?",
    answerEn:
      "Standard express delivery takes 1-2 business days inside Dhaka and 3-5 business days nationwide. Orders over $250 qualify for complimentary express shipping.",
    published: true,
  },
  {
    id: "faq-2",
    topic: "returns",
    questionBn: "পণ্য রিটার্ন বা সাইজ পরিবর্তনের নিয়ম কী?",
    answerBn:
      "পণ্য হাতে পাওয়ার ৩০ দিনের মধ্যে অব্যবহৃত ও ট্যাগ অক্ষুণ্ণ অবস্থায় সম্পূর্ণ ফ্রি রিটার্ন অথবা সাইজ পরিবর্তন করতে পারবেন।",
    questionEn: "What is your return and size exchange policy?",
    answerEn:
      "Unused items with original tags attached can be returned or exchanged free of charge within 30 days of delivery.",
    published: true,
  },
  {
    id: "faq-3",
    topic: "payments",
    questionBn: "কোন কোন পেমেন্ট পদ্ধতি গ্রহণ করা হয়?",
    answerBn:
      "আমরা ক্যাশ অন ডেলিভারি (COD), ক্রেডিট/ডেবিট কার্ড এবং বিকাশ/নগদ মোবাইল ব্যাংকিং গ্রহণ করি।",
    questionEn: "Which payment methods do you accept?",
    answerEn:
      "We accept Cash on Delivery (COD), major credit/debit cards, Apple/Google Pay, and mobile banking (bKash/Nagad).",
    published: true,
  },
  {
    id: "faq-4",
    topic: "sizing",
    questionBn: "সঠিক সাইজ কীভাবে নির্বাচন করব?",
    answerBn:
      "প্রতিটি পণ্যের পেজে থাকা 'সাইজ গাইড' দেখে বুক, কোমর ও উচ্চতা অনুযায়ী আপনার সঠিক সাইজ বেছে নিতে পারবেন।",
    questionEn: "How do I choose the right size?",
    answerEn:
      "Check the Size Guide on each product page to match your chest, waist, and height measurements. Our outerwear includes comfortable layering allowance.",
    published: true,
  },
];

export default function AdminFaqView() {
  const { locale, dict } = useI18n();
  const f = dict.admin.faq;

  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [openId, setOpenId] = useState<string | null>(INITIAL_FAQS[0].id);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [topic, setTopic] = useState<FaqTopic>("shipping");

  const topicLabels: Record<FaqTopic, string> = {
    shipping: f.topicShipping,
    returns: f.topicReturns,
    payments: f.topicPayments,
    sizing: f.topicSizing,
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;

    const newItem: FaqItem = {
      id: `faq-${Date.now()}`,
      topic,
      questionBn: question.trim(),
      answerBn: answer.trim(),
      questionEn: question.trim(),
      answerEn: answer.trim(),
      published: true,
    };

    setFaqs((prev) => [newItem, ...prev]);
    setOpenId(newItem.id);
    setQuestion("");
    setAnswer("");
  };

  const togglePublish = (id: string) => {
    setFaqs((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, published: !item.published } : item
      )
    );
  };

  const deleteFaq = (id: string) => {
    setFaqs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
          {f.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
          {f.title} ({faqs.length})
        </h1>
        <p className="mt-1 text-xs text-gray-500">{f.subtitle}</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <Plus className="h-4 w-4 text-gray-700" />
          <span>{f.addQuestion}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              {f.questionLabel}
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={f.questionPlaceholder}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              {f.categoryLabel}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as FaqTopic)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
            >
              <option value="shipping">{f.topicShipping}</option>
              <option value="returns">{f.topicReturns}</option>
              <option value="payments">{f.topicPayments}</option>
              <option value="sizing">{f.topicSizing}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            {f.answerLabel}
          </label>
          <textarea
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={f.answerPlaceholder}
            required
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            <span>{f.saveFaq}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          const qText = locale === "bn" ? item.questionBn : item.questionEn;
          const aText = locale === "bn" ? item.answerBn : item.answerEn;

          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <HelpCircle className="h-4 w-4 shrink-0 text-gray-500" />
                  <div className="space-y-0.5">
                    <span className="inline-block rounded bg-gray-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-gray-600">
                      {topicLabels[item.topic]}
                    </span>
                    <p className="text-sm font-bold text-gray-900">{qText}</p>
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(item.id)}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      item.published
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 bg-gray-100 text-gray-500"
                    }`}
                  >
                    {item.published ? f.published : f.draft}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFaq(item.id)}
                    aria-label={f.delete}
                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 text-xs leading-relaxed text-gray-700">
                  {aText}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
