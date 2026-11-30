"use client";

import { useState } from "react";
import {
  CircleHelp,
  Phone,
  MessageCircle,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Send,
  FileQuestion,
  Clock,
  Shield,
} from "lucide-react";
import type { CustomerHelpData } from "../types";
import { getCustomerString } from "../translations";
import { submitCustomerHelpTicketAction } from "../server/actions";

interface CustomerHelpViewProps {
  data: CustomerHelpData;
  lang?: "en" | "ur";
}

export function CustomerHelpView({ data, lang = "en" }: CustomerHelpViewProps) {
  const isUrdu = lang === "ur";
  const [openFaq, setOpenFaq] = useState<string | null>(data.faqs[0]?.id || null);

  // Problem form
  const [category, setCategory] = useState("LEDGER");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleFaq = (id: string) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      setIsSubmitting(true);
      await submitCustomerHelpTicketAction({ category, message: message.trim() });
      setSubmitted(true);
      setMessage("");
      setTimeout(() => setSubmitted(false), 5000);
    } catch {
      // Ignored
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${data.whatsappNumber}?text=${encodeURIComponent(
    isUrdu
      ? "السلام علیکم! مجھے کامران کریانہ اسٹور کے کھاتے کے حوالے سے رہنمائی چاہیے۔"
      : "Assalam-o-Alaikum, I need help regarding my KKGS Khata account."
  )}`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CircleHelp className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("helpTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("helpSubtitle", lang)}
          </p>
        </div>

        {/* Hotlines */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <a
            href={`tel:${data.hotlinePhone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-xs font-semibold text-[var(--text-strong)] transition"
          >
            <Phone className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <span>{getCustomerString("directCall", lang)}</span>
          </a>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{getCustomerString("whatsappStore", lang)}</span>
          </a>
        </div>
      </div>

      {/* Process Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dispute Explainer */}
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[var(--danger)]">
            <AlertTriangle className="h-4 w-4" />
            <h3 className="font-bold text-sm text-[var(--text-strong)]">
              {isUrdu ? "کھاتے کے اعتراض کا طریقہ کار" : "How Disputes Work"}
            </h3>
          </div>
          <ol className="list-decimal ps-4 space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
            <li>
              {isUrdu
                ? "کھاتہ صفحے پر جا کر متعلقہ اندراج کو کھولیں اور 'اعتراض درج کریں' پر کلک کریں۔"
                : "Open any entry from your Ledger (/me/ledger) and click 'Report Dispute'."}
            </li>
            <li>
              {isUrdu
                ? "وجہ کا انتخاب کریں (مثلاً غلط رقم یا سامان موصول نہیں ہوا) اور بھیج دیں۔"
                : "Select the reason (e.g. wrong amount, already paid, or items missing) and submit."}
            </li>
            <li>
              {isUrdu
                ? "دکاندار کو فوری الرٹ موصول ہوگا اور وہ دکان کی اصل پرچی چیک کر کے کھاتہ درست کر دے گا۔"
                : "The shopkeeper receives an urgent alert to cross-verify physical counter slips and rectify the entry."}
            </li>
          </ol>
        </div>

        {/* Approval Explainer */}
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[var(--success)]">
            <CheckCircle2 className="h-4 w-4" />
            <h3 className="font-bold text-sm text-[var(--text-strong)]">
              {isUrdu ? "آن لائن رقم کی منظوری کا طریقہ" : "How Payments Are Approved"}
            </h3>
          </div>
          <ol className="list-decimal ps-4 space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
            <li>
              {isUrdu
                ? "ایزی پیسہ، جاز کیش یا بینک اکاؤنٹ میں رقم منتقل کر کے ٹرانزیکشن آئی ڈی درج کریں۔"
                : "Transfer funds to the store's Easypaisa, JazzCash, or Bank and submit the Transaction ID."}
            </li>
            <li>
              {isUrdu
                ? "دکاندار اپنے بینک نوٹیفکیشن سے رقم کی تصدیق کرتا ہے۔"
                : "The shopkeeper matches the transaction reference against their bank credit notification."}
            </li>
            <li>
              {isUrdu
                ? "تصدیق ہوتے ہی کھاتے میں رقم جمع ہو جاتی ہے اور باضابطہ رسید جاری ہو جاتی ہے۔"
                : "Once verified, the payment is credited to your ledger and an authentic digital receipt is issued."}
            </li>
          </ol>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)] pb-3 border-b border-[var(--line)]">
          {getCustomerString("faqSectionTitle", lang)}
        </h3>

        <div className="space-y-3">
          {data.faqs.map((faq) => {
            const isOpen = openFaq === faq.id;

            return (
              <div
                key={faq.id}
                className="border border-[var(--line)] rounded-2xl bg-[var(--paper)] overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-4 flex items-center justify-between text-start text-xs sm:text-sm font-semibold text-[var(--text-strong)] hover:bg-[var(--muted-bg)] transition"
                >
                  <span>{isUrdu ? faq.questionUrdu : faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 shrink-0 ms-2 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-[var(--text-muted)] leading-relaxed border-t border-[var(--line)]/60 bg-[var(--card)]/40">
                    <p>{isUrdu ? faq.answerUrdu : faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report a Problem Form */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)] pb-3 border-b border-[var(--line)]">
          {getCustomerString("reportIssueTitle", lang)}
        </h3>

        <form onSubmit={handleTicketSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("issueCategoryLabel", lang)}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            >
              <option value="LEDGER">{getCustomerString("issueCategoryLedger", lang)}</option>
              <option value="DELIVERY">{getCustomerString("issueCategoryDelivery", lang)}</option>
              <option value="PAYMENT">{getCustomerString("issueCategoryPayment", lang)}</option>
              <option value="OTHER">{getCustomerString("issueCategoryOther", lang)}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              {getCustomerString("issueMessageLabel", lang)} *
            </label>
            <textarea
              required
              rows={4}
              placeholder={isUrdu ? "اپنا مسئلہ یا سوال یہاں تفصیل سے لکھیں..." : "Write your inquiry or problem here..."}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {submitted ? (
              <span className="text-xs text-[var(--success)] font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                {getCustomerString("issueSubmittedToast", lang)}
              </span>
            ) : <span />}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-xs shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSubmitting ? getCustomerString("loading", lang) : getCustomerString("issueSubmitBtn", lang)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
