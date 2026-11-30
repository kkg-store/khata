"use client";

import React, { useState, useTransition } from "react";
import {
  Search,
  Filter,
  Download,
  Mail,
  RefreshCw,
  Printer,
  Share2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  SlidersHorizontal,
  ExternalLink,
  ChevronRight,
  Eye,
  Send,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Sheet } from "@/components/ui/Sheet";
import { StatusChip } from "@/components/ui/StatusChip";
import { ReceiptSlip, ReceiptItem } from "@/components/ui/ReceiptSlip";
import { PixelSprite } from "@/components/art/PixelSprite";
import {
  resendReceiptAction,
  bulkResendReceiptsAction,
  fixReceiptEmailAndRetryAction,
  updateReceiptSettingsAction,
} from "@/app/actions/receipts";

export interface ReceiptRowDto {
  id: string;
  number: string;
  issuedAt: string;
  type: string;
  status: string;
  amountPaisa: string;
  amountFormatted: string;
  balanceBeforeFormatted: string | null;
  balanceAfterFormatted: string | null;
  customer: {
    id: string;
    name: string;
    urduName: string | null;
    phone: string | null;
    khataNumber: string;
    email: string | null;
  } | null;
  latestDelivery: {
    id: string;
    status: string;
    channel: string;
    toAddressMasked: string;
    error: string | null;
    sentAt: string | null;
    createdAt: string;
  } | null;
  deliveries: Array<{
    id: string;
    status: string;
    channel: string;
    toAddressMasked: string;
    error: string | null;
    sentAt: string | null;
    createdAt: string;
  }>;
  lines: Array<{
    id: string;
    name: string;
    qty: number;
    rate: number;
    amount: number;
  }>;
}

export interface ReceiptSettingsDto {
  autoSendPayment: boolean;
  autoSendPos: boolean;
  autoSendCreditNote: boolean;
  autoSendInstallment: boolean;
  includeBalance: boolean;
  defaultLang: string;
  footerNote: string | null;
  returnPolicy: string | null;
  logoUrl: string | null;
}

interface ReceiptsClientProps {
  receipts: ReceiptRowDto[];
  totalCount: number;
  failedCount: number;
  initialSettings: ReceiptSettingsDto;
  shopBranding: {
    name: string;
    fullName: string;
    phone: string;
    address: string;
  };
  lang: string;
}

export function ReceiptsClient({
  receipts: initialReceipts,
  totalCount,
  failedCount: initialFailedCount,
  initialSettings,
  shopBranding,
  lang,
}: ReceiptsClientProps) {
  const isUrdu = lang === "ur";
  const [receipts, setReceipts] = useState<ReceiptRowDto[]>(initialReceipts);
  const [activeTab, setActiveTab] = useState<"ALL" | "FAILED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modals & Panels
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptRowDto | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [fixEmailReceipt, setFixEmailReceipt] = useState<ReceiptRowDto | null>(null);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Settings State
  const [settings, setSettings] = useState<ReceiptSettingsDto>(initialSettings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Filtered Receipts
  const filteredReceipts = receipts.filter((r) => {
    if (activeTab === "FAILED") {
      const isFailed =
        r.latestDelivery?.status === "FAILED" || r.latestDelivery?.status === "BOUNCED";
      if (!isFailed) return false;
    }

    if (typeFilter !== "ALL" && r.type !== typeFilter) return false;

    if (deliveryFilter !== "ALL") {
      const status = r.latestDelivery?.status || "NOT_SENT";
      if (deliveryFilter === "SENT" && status !== "SENT" && status !== "DELIVERED") return false;
      if (deliveryFilter === "FAILED" && status !== "FAILED" && status !== "BOUNCED") return false;
      if (deliveryFilter === "NOT_SENT" && r.latestDelivery) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchNumber = r.number.toLowerCase().includes(q);
      const matchCustomer =
        r.customer?.name.toLowerCase().includes(q) ||
        r.customer?.urduName?.toLowerCase().includes(q) ||
        r.customer?.phone?.includes(q) ||
        r.customer?.khataNumber.toLowerCase().includes(q);
      if (!matchNumber && !matchCustomer) return false;
    }

    return true;
  });

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredReceipts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredReceipts.map((r) => r.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleResendSingle = (receipt: ReceiptRowDto) => {
    startTransition(async () => {
      const res = await resendReceiptAction(receipt.id);
      if (res.ok) {
        setFeedbackMsg(isUrdu ? "رسید کامیابی سے دوبارہ بھیج دی گئی۔" : "Receipt resent successfully.");
      } else {
        setFeedbackMsg(res.error || "Failed to resend");
      }
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleBulkResend = () => {
    if (selectedIds.size === 0) return;
    startTransition(async () => {
      const ids = Array.from(selectedIds);
      const res = await bulkResendReceiptsAction(ids);
      if (res.ok) {
        setFeedbackMsg(
          isUrdu
            ? `${res.sentCount} منتخب شدہ رسیدیں دوبارہ بھیج دی گئیں۔`
            : `${res.sentCount} selected receipts resent.`
        );
        setSelectedIds(new Set());
      }
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleFixEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fixEmailReceipt || !newEmailInput.trim()) return;
    startTransition(async () => {
      const res = await fixReceiptEmailAndRetryAction(fixEmailReceipt.id, newEmailInput);
      if (res.ok) {
        setFeedbackMsg(isUrdu ? "ای میل اپڈیٹ ہو گئی اور رسید بھیج دی گئی۔" : "Email updated and receipt resent.");
        setFixEmailReceipt(null);
        setNewEmailInput("");
      } else {
        setFeedbackMsg(res.error || "Failed to update");
      }
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateReceiptSettingsAction({
        autoSendPayment: settings.autoSendPayment,
        autoSendPos: settings.autoSendPos,
        autoSendCreditNote: settings.autoSendCreditNote,
        autoSendInstallment: settings.autoSendInstallment,
        includeBalance: settings.includeBalance,
        defaultLang: settings.defaultLang,
        footerNote: settings.footerNote || undefined,
        returnPolicy: settings.returnPolicy || undefined,
      });
      setIsSettingsOpen(false);
      setFeedbackMsg(isUrdu ? "ترتیبات محفوظ ہو گئیں۔" : "Receipt settings saved.");
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch {
      setFeedbackMsg("Failed to save settings");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ["Receipt Number", "Date", "Customer", "Phone", "Khata #", "Type", "Amount (PKR)", "Status"];
    const rows = filteredReceipts.map((r) => [
      r.number,
      new Date(r.issuedAt).toLocaleDateString("en-PK"),
      `"${r.customer?.name || "Counter Customer"}"`,
      r.customer?.phone || "—",
      r.customer?.khataNumber || "—",
      r.type,
      (Number(r.amountPaisa) / 100).toFixed(2),
      r.latestDelivery?.status || "ISSUED",
    ]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `receipts_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const handleCopyLink = (number: string) => {
    const url = `${window.location.origin}/verify/${number}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(number);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-4 sm:p-6" dir={isUrdu ? "rtl" : "ltr"}>
      {/* Top Header & Quick Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--kkgs-pine)]">
              {isUrdu ? "رسیدوں کا ریکارڈ (Receipts)" : "Digital Receipts Ledger"}
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-slate)] font-mono">
              {totalCount} {isUrdu ? "کل جاری شدہ" : "total"}
            </span>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "ڈیجیٹل کاؤنٹر رسیدیں، ای میل ڈیلیوری سٹیٹس اور تھرمل سلپ پرنٹ"
              : "Issued digital receipts, automated delivery status, and thermal slips."}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isUrdu ? "ایکسپورٹ CSV" : "Export CSV"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{isUrdu ? "رسید ترتیبات" : "Receipt Settings"}</span>
          </Button>
        </div>
      </div>

      {/* Global Alerts / Toasts */}
      {feedbackMsg && (
        <div className="p-3 bg-[var(--success-bg)] border border-[var(--success)] text-[var(--success)] rounded-lg text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-xs hover:underline">
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "ALL"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>{isUrdu ? "تمام رسیدیں" : "All Receipts"}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
            {receipts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("FAILED")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "FAILED"
              ? "bg-[var(--danger)] text-white shadow-xs"
              : "text-[var(--danger)] hover:bg-[var(--danger-bg)]"
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{isUrdu ? "ناکام ڈیلیوریز" : "Failed Deliveries"}</span>
          {initialFailedCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
              {initialFailedCount}
            </span>
          )}
        </button>
      </div>

      {/* Toolbar / Filters & Bulk Actions */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[var(--paper)] p-3 rounded-xl border border-[var(--line)]">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[var(--kkgs-stone)]" />
            <input
              type="text"
              placeholder={isUrdu ? "رسید #، گاہک، فون..." : "Search receipt #, customer, phone..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full ps-8 pe-3 py-1.5 bg-white border border-[var(--line)] rounded-lg text-xs outline-none focus:border-[var(--kkgs-pine)]"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="p-1.5 bg-white border border-[var(--line)] rounded-lg text-xs text-[var(--kkgs-pine)] outline-none"
          >
            <option value="ALL">{isUrdu ? "تمام اقسام" : "All Types"}</option>
            <option value="PAYMENT_RECEIVED">{isUrdu ? "وصولی رسید" : "Payment Received"}</option>
            <option value="UDHAAR_ENTRY">{isUrdu ? "ادھار انوائس" : "Udhaar Entry"}</option>
            <option value="RETURN_CREDIT">{isUrdu ? "واپسی کریڈٹ" : "Return Credit"}</option>
            <option value="INSTALLMENT_PAYMENT">{isUrdu ? "قسط ادائیگی" : "Installment"}</option>
          </select>

          {/* Delivery Status Filter */}
          <select
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
            className="p-1.5 bg-white border border-[var(--line)] rounded-lg text-xs text-[var(--kkgs-pine)] outline-none"
          >
            <option value="ALL">{isUrdu ? "تمام ڈیلیوری سٹیٹس" : "All Delivery Status"}</option>
            <option value="SENT">{isUrdu ? "ارسال شدہ (Sent)" : "Sent / Delivered"}</option>
            <option value="FAILED">{isUrdu ? "ناکام (Failed/Bounced)" : "Failed / Bounced"}</option>
            <option value="NOT_SENT">{isUrdu ? "صرف کاؤنٹر" : "Counter Only"}</option>
          </select>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-[var(--line)]">
            <span className="text-xs font-bold text-[var(--kkgs-pine)]">
              {selectedIds.size} {isUrdu ? "منتخب شدہ" : "selected"}
            </span>
            <Button
              size="sm"
              variant="primary"
              disabled={isPending}
              onClick={handleBulkResend}
              className="h-7 text-xs flex items-center gap-1"
            >
              <Send className="h-3 w-3" />
              <span>{isUrdu ? "دوبارہ بھیجیں" : "Resend"}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                <th className="p-3 w-8 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredReceipts.length > 0 && selectedIds.size === filteredReceipts.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-[var(--line)]"
                    aria-label="Select all"
                  />
                </th>
                <th className="p-3 text-start">{isUrdu ? "رسید نمبر" : "Receipt #"}</th>
                <th className="p-3 text-start">{isUrdu ? "تاریخ و وقت" : "Date & Time"}</th>
                <th className="p-3 text-start">{isUrdu ? "گاہک کا نام" : "Customer"}</th>
                <th className="p-3 text-start">{isUrdu ? "قسم" : "Type"}</th>
                <th className="p-3 text-end">{isUrdu ? "رقم" : "Amount"}</th>
                <th className="p-3 text-start">{isUrdu ? "ای میل ڈیلیوری" : "Delivery"}</th>
                <th className="p-3 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {filteredReceipts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="p-3 bg-[var(--paper)] rounded-full">
                        <PixelSprite name="ledger" scale={3} />
                      </div>
                      <p className="font-bold text-sm text-[var(--kkgs-pine)]">
                        {isUrdu ? "کوئی رسید نہیں ملی" : "No receipts found"}
                      </p>
                      <p className="text-xs text-[var(--kkgs-slate)]">
                        {isUrdu
                          ? "فلٹر تبدیل کریں یا کاؤنٹر سے نئی سیل مکمل کریں"
                          : "Try adjusting filters or complete a sale at the POS."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((r) => {
                  const isSelected = selectedIds.has(r.id);
                  const isFailed =
                    r.latestDelivery?.status === "FAILED" ||
                    r.latestDelivery?.status === "BOUNCED";

                  return (
                    <tr
                      key={r.id}
                      className={`hover:bg-[var(--paper)]/50 transition-colors ${
                        isSelected ? "bg-[var(--paper)]" : ""
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(r.id)}
                          className="rounded border-[var(--line)]"
                          aria-label={`Select receipt ${r.number}`}
                        />
                      </td>

                      <td className="p-3 font-mono font-bold text-[var(--kkgs-pine)]">
                        <button
                          onClick={() => setSelectedReceipt(r)}
                          className="hover:underline flex items-center gap-1 text-start"
                        >
                          {r.number}
                        </button>
                      </td>

                      <td className="p-3 text-[var(--kkgs-slate)] whitespace-nowrap">
                        {new Date(r.issuedAt).toLocaleDateString("en-PK", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-[var(--kkgs-pine)]">
                          {r.customer ? (isUrdu && r.customer.urduName ? r.customer.urduName : r.customer.name) : (isUrdu ? "کاؤنٹر گاہک" : "Counter Customer")}
                        </div>
                        {r.customer?.phone && (
                          <div className="text-[11px] text-[var(--kkgs-slate)] font-mono">
                            {r.customer.phone}
                          </div>
                        )}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            r.type === "PAYMENT_RECEIVED"
                              ? "bg-[var(--success-bg)] text-[var(--success)]"
                              : r.type === "UDHAAR_ENTRY"
                              ? "bg-[var(--warning-bg)] text-[var(--warning)]"
                              : "bg-[var(--paper)] text-[var(--kkgs-pine)]"
                          }`}
                        >
                          {r.type.replace("_", " ")}
                        </span>
                      </td>

                      <td className="p-3 text-end font-bold font-mono text-[var(--kkgs-pine)]">
                        {r.amountFormatted}
                      </td>

                      <td className="p-3">
                        {r.latestDelivery ? (
                          <div className="flex items-center gap-1.5">
                            {isFailed ? (
                              <span className="flex items-center gap-1 text-[var(--danger)] text-[11px] font-medium">
                                <XCircle className="h-3.5 w-3.5" />
                                <span>{isUrdu ? "ناکام" : "Failed"}</span>
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-[var(--success)] text-[11px] font-medium">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{r.latestDelivery.status}</span>
                              </span>
                            )}
                            <span className="text-[10px] text-[var(--kkgs-stone)] font-mono">
                              ({r.latestDelivery.toAddressMasked})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[var(--kkgs-stone)]">
                            {isUrdu ? "صرف پرنٹ" : "Counter only"}
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedReceipt(r)}
                            className="p-1 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] rounded hover:bg-[var(--paper)]"
                            title={isUrdu ? "رسید دیکھیں" : "View thermal receipt"}
                            aria-label="View thermal receipt"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleResendSingle(r)}
                            disabled={isPending}
                            className="p-1 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] rounded hover:bg-[var(--paper)]"
                            title={isUrdu ? "ای میل دوبارہ ارسال کریں" : "Resend by email"}
                            aria-label="Resend receipt"
                          >
                            <Mail className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleCopyLink(r.number)}
                            className="p-1 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] rounded hover:bg-[var(--paper)]"
                            title={isUrdu ? "تصدیقی لنک کاپی کریں" : "Copy verification link"}
                            aria-label="Copy verification link"
                          >
                            {copiedToken === r.number ? (
                              <Check className="h-4 w-4 text-[var(--success)]" />
                            ) : (
                              <Share2 className="h-4 w-4" />
                            )}
                          </button>

                          {isFailed && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setFixEmailReceipt(r);
                                setNewEmailInput(r.customer?.email || "");
                              }}
                              className="h-6 text-[10px] px-1.5 text-[var(--danger)] border-[var(--danger)]"
                            >
                              {isUrdu ? "ای میل درست کریں" : "Fix Email"}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Receipt Detail / Thermal Slip View */}
      <Dialog
        open={Boolean(selectedReceipt)}
        onOpenChange={(open) => !open && setSelectedReceipt(null)}
      >
        <DialogHeader>
          <DialogTitle>
            {isUrdu ? `رسید #${selectedReceipt?.number}` : `Receipt #${selectedReceipt?.number}`}
          </DialogTitle>
        </DialogHeader>

        {selectedReceipt && (
          <div className="space-y-4">
            {/* The Thermal Slip */}
            <div className="max-h-[60vh] overflow-y-auto p-2 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
              <ReceiptSlip
                shopName={shopBranding.fullName}
                shopAddress={shopBranding.address}
                shopPhone={shopBranding.phone}
                receiptNo={selectedReceipt.number}
                date={new Date(selectedReceipt.issuedAt).toLocaleString("en-PK")}
                customerName={selectedReceipt.customer?.name || "Counter Customer"}
                customerPhone={selectedReceipt.customer?.phone || undefined}
                items={
                  selectedReceipt.lines.length > 0
                    ? selectedReceipt.lines
                    : [
                        {
                          name: selectedReceipt.type.replace("_", " "),
                          qty: 1,
                          rate: Number(selectedReceipt.amountPaisa) / 100,
                          amount: Number(selectedReceipt.amountPaisa) / 100,
                        },
                      ]
                }
                subtotal={Number(selectedReceipt.amountPaisa) / 100}
                netTotal={Number(selectedReceipt.amountPaisa) / 100}
                previousBalance={
                  selectedReceipt.balanceBeforeFormatted
                    ? parseFloat(selectedReceipt.balanceBeforeFormatted.replace(/[^0-9.-]+/g, "")) || 0
                    : 0
                }
                newBalance={
                  selectedReceipt.balanceAfterFormatted
                    ? parseFloat(selectedReceipt.balanceAfterFormatted.replace(/[^0-9.-]+/g, "")) || 0
                    : 0
                }
                paymentMethod={selectedReceipt.type}
              />
            </div>

            {/* Delivery Logs */}
            <div className="space-y-2 p-3 bg-white rounded-lg border border-[var(--line)] text-xs">
              <h4 className="font-bold text-[var(--kkgs-pine)]">
                {isUrdu ? "ڈیلیوری لاگز (Delivery Log)" : "Delivery Log"}
              </h4>
              {selectedReceipt.deliveries.length === 0 ? (
                <p className="text-[var(--kkgs-slate)] text-[11px]">
                  {isUrdu ? "اس رسید کی کوئی ای میل ڈیلیوری ریکارڈ نہیں ہوئی۔" : "No email delivery history."}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selectedReceipt.deliveries.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between text-[11px] p-1.5 rounded bg-[var(--paper)]"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            d.status === "FAILED" || d.status === "BOUNCED"
                              ? "bg-[var(--danger)]"
                              : "bg-[var(--success)]"
                          }`}
                        />
                        <span className="font-medium font-mono">{d.toAddressMasked}</span>
                        {d.error && (
                          <span className="text-[var(--danger)] text-[10px] truncate max-w-xs">
                            ({d.error})
                          </span>
                        )}
                      </div>
                      <span className="text-[var(--kkgs-stone)]">
                        {new Date(d.createdAt).toLocaleTimeString("en-PK", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line)]">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
                className="flex items-center gap-1 text-xs"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{isUrdu ? "پرنٹ کریں" : "Print Slip"}</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleResendSingle(selectedReceipt)}
                disabled={isPending}
                className="flex items-center gap-1 text-xs"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{isUrdu ? "ای میل بھیجیں" : "Resend Email"}</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Sheet: Receipt Settings Panel */}
      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <div className="mb-4 pb-3 border-b border-[var(--line)]">
          <h2 className="font-display text-lg font-bold text-[var(--kkgs-pine)]">
            {isUrdu ? "رسید کی ترتیبات (Receipt Settings)" : "Receipt Settings"}
          </h2>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "خودکار ای میل ترسیل، فوٹر نوٹ اور واپسی پالیسی کی ترتیب"
              : "Auto-send toggles, footer notes, and return policy."}
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
          <div className="space-y-3 p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
            <h4 className="font-bold text-[var(--kkgs-pine)]">
              {isUrdu ? "خودکار ترسیل (Automated Sending)" : "Automated Triggers"}
            </h4>

            <label className="flex items-center justify-between cursor-pointer">
              <span>{isUrdu ? "ادائیگی وصولی پر ای میل بھیجیں" : "Send on Payment Received"}</span>
              <input
                type="checkbox"
                checked={settings.autoSendPayment}
                onChange={(e) => setSettings({ ...settings, autoSendPayment: e.target.checked })}
                className="rounded"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span>{isUrdu ? "کاؤنٹر پی او ایس سیل پر ای میل بھیجیں" : "Send on POS Cash Sale"}</span>
              <input
                type="checkbox"
                checked={settings.autoSendPos}
                onChange={(e) => setSettings({ ...settings, autoSendPos: e.target.checked })}
                className="rounded"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span>{isUrdu ? "کریڈٹ نوٹ / واپسی پر ای میل بھیجیں" : "Send on Credit Note / Return"}</span>
              <input
                type="checkbox"
                checked={settings.autoSendCreditNote}
                onChange={(e) => setSettings({ ...settings, autoSendCreditNote: e.target.checked })}
                className="rounded"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span>{isUrdu ? "قسط جمع ہونے پر ای میل بھیجیں" : "Send on Installment Paid"}</span>
              <input
                type="checkbox"
                checked={settings.autoSendInstallment}
                onChange={(e) => setSettings({ ...settings, autoSendInstallment: e.target.checked })}
                className="rounded"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-[var(--line)]">
              <span>{isUrdu ? "رسید پر پچھلا اور نیا بقایا دکھائیں" : "Include Balance Before & After"}</span>
              <input
                type="checkbox"
                checked={settings.includeBalance}
                onChange={(e) => setSettings({ ...settings, includeBalance: e.target.checked })}
                className="rounded"
              />
            </label>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[var(--kkgs-pine)] block">
              {isUrdu ? "ڈیفالٹ زبان" : "Default Receipt Language"}
            </label>
            <select
              value={settings.defaultLang}
              onChange={(e) => setSettings({ ...settings, defaultLang: e.target.value })}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            >
              <option value="UR">اردو (Urdu)</option>
              <option value="EN">English</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[var(--kkgs-pine)] block">
              {isUrdu ? "فوٹر نوٹ (Footer Note)" : "Receipt Footer Note"}
            </label>
            <textarea
              rows={2}
              value={settings.footerNote || ""}
              onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
              placeholder={isUrdu ? "شکریہ برائے بروقت ادائیگی۔" : "Thank you for clearing your udhaar."}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[var(--kkgs-pine)] block">
              {isUrdu ? "واپسی پالیسی (Return Policy)" : "Store Return Policy"}
            </label>
            <textarea
              rows={2}
              value={settings.returnPolicy || ""}
              onChange={(e) => setSettings({ ...settings, returnPolicy: e.target.value })}
              placeholder={isUrdu ? "خراب مال 3 دن میں واپس لیا جائے گا۔" : "Damaged goods returnable within 3 days."}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            />
          </div>

          <Button type="submit" variant="primary" disabled={isSavingSettings} className="w-full py-2">
            {isSavingSettings ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "ترتیبات محفوظ کریں" : "Save Settings")}
          </Button>
        </form>
      </Sheet>

      {/* Modal: Fix Email & Retry */}
      <Dialog
        open={Boolean(fixEmailReceipt)}
        onOpenChange={(open) => !open && setFixEmailReceipt(null)}
      >
        <DialogHeader>
          <DialogTitle>{isUrdu ? "گاہک کا ای میل درست کریں" : "Fix Customer Email & Retry"}</DialogTitle>
        </DialogHeader>

        {fixEmailReceipt && (
          <form onSubmit={handleFixEmailSubmit} className="space-y-3 text-xs">
            <p className="text-[var(--kkgs-slate)]">
              {isUrdu
                ? `رسید #${fixEmailReceipt.number} کی ترسیل ناکام ہو گئی تھی۔ درست ای میل درج کریں۔`
                : `Delivery for receipt #${fixEmailReceipt.number} failed. Update customer email to retry.`}
            </p>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "نیا ای میل ایڈریس" : "Correct Email Address"}
              </label>
              <Input
                type="email"
                required
                value={newEmailInput}
                onChange={(e) => setNewEmailInput(e.target.value)}
                placeholder="customer@example.com"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setFixEmailReceipt(null)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isPending}>
                {isUrdu ? "محفوظ کریں اور بھیجیں" : "Update & Retry"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
