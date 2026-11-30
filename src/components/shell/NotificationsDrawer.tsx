"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  CheckCheck,
  Settings,
  AlertTriangle,
  ArrowDownLeft,
  Server,
  UserCheck,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { PixelSprite } from "@/components/art/PixelSprite";
import { Button } from "@/components/ui/Button";

export interface NotificationItem {
  id: string;
  group: "action" | "money" | "system";
  title: string;
  titleUrdu: string;
  description: string;
  descriptionUrdu: string;
  timestamp: string;
  read: boolean;
  actionHref?: string;
  actionLabel?: string;
  actionLabelUrdu?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    group: "action",
    title: "Customer Link Request",
    titleUrdu: "گاہک کی کھاتہ منسلک درخواست",
    description: "Rashid Minhas (+92 301 2345678) requested to link to your store.",
    descriptionUrdu: "راشد منہاس نے آپ کی دکان سے کھاتہ منسلک کرنے کی درخواست کی ہے۔",
    timestamp: "10m ago",
    read: false,
    actionHref: "/app/khata",
    actionLabel: "Review",
    actionLabelUrdu: "جائزہ لیں",
  },
  {
    id: "notif-2",
    group: "money",
    title: "Payment Received via JazzCash",
    titleUrdu: "جاز کیش کے ذریعے ادائیگی موصول",
    description: "Rs 4,500 received from Tariq Mahmood (TxID: 9812401).",
    descriptionUrdu: "طارق محمود سے 4,500 روپے موصول ہوئے۔",
    timestamp: "45m ago",
    read: false,
    actionHref: "/app/cashbook",
    actionLabel: "Confirm",
    actionLabelUrdu: "تصدیق کریں",
  },
  {
    id: "notif-3",
    group: "system",
    title: "Daily Cloud Backup Verified",
    titleUrdu: "روزانہ کلاؤڈ بیک اپ تصدیق شدہ",
    description: "Cryptographic SHA-256 hash chain verified. All 1,420 entries secure.",
    descriptionUrdu: "تمام 1,420 اندراجات محفوظ ہیں اور آڈٹ ہیش چین درست ہے۔",
    timestamp: "3h ago",
    read: true,
    actionHref: "/app/backup",
    actionLabel: "View backup",
    actionLabelUrdu: "بیک اپ دیکھیں",
  },
];

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: "en" | "ur";
}

export function NotificationsDrawer({
  isOpen,
  onClose,
  lang = "en",
}: NotificationsDrawerProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState<"all" | "action" | "money" | "system">("all");
  const isUrdu = lang === "ur";

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const filteredItems = notifications.filter((n) => {
    if (activeTab === "all") return true;
    return n.group === activeTab;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: isUrdu ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isUrdu ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="relative z-10 w-full max-w-md bg-[var(--paper)] border-s border-[var(--line)] shadow-2xl flex flex-col h-full overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--line)] bg-[var(--card)] flex items-center justify-between gap-3 select-none">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-base font-bold text-[var(--text-strong)]">
                  {isUrdu ? "اطلاعات اور پیغامات" : "Notifications"}
                </h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--kkgs-pine)] text-white text-[11px] font-mono font-bold">
                    {unreadCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="p-1.5 rounded-lg hover:bg-[var(--muted-bg)] text-xs text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center gap-1 transition"
                    title={isUrdu ? "سب پڑھا گیا نشان لگائیں" : "Mark all as read"}
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span className="hidden sm:inline">{isUrdu ? "پڑھا گیا" : "Mark read"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-strong)] transition"
                  aria-label="Close notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-4 py-2 border-b border-[var(--line)] bg-[var(--paper)] flex items-center gap-1.5 text-xs font-semibold overflow-x-auto select-none">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeTab === "all"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "text-[var(--text-muted)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                {isUrdu ? "سب" : "All"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("action")}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeTab === "action"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "text-[var(--text-muted)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                {isUrdu ? "کارروائی ضروری" : "Needs action"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("money")}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeTab === "money"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "text-[var(--text-muted)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                {isUrdu ? "مالیات" : "Money"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("system")}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeTab === "system"
                    ? "bg-[var(--kkgs-pine)] text-white"
                    : "text-[var(--text-muted)] hover:bg-[var(--muted-bg)]"
                }`}
              >
                {isUrdu ? "سسٹم" : "System"}
              </button>
            </div>

            {/* Notification List or Empty State */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {filteredItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 select-none">
                  <div className="p-4 rounded-3xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center">
                    <PixelSprite name="bell" scale={2} label="All caught up" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[var(--text-strong)]">
                      {isUrdu ? "سب کچھ مکمل ہے" : "You are all caught up"}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] max-w-xs leading-relaxed">
                      {isUrdu
                        ? "فی الوقت کوئی نیا پیغام یا التواء شدہ کارروائی موجود نہیں ہے۔"
                        : "No unread alerts, notifications, or pending tasks right now."}
                    </p>
                  </div>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const title = isUrdu ? item.titleUrdu : item.title;
                  const desc = isUrdu ? item.descriptionUrdu : item.description;
                  const actionText = isUrdu ? item.actionLabelUrdu : item.actionLabel;

                  let groupIcon = <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />;
                  if (item.group === "money") {
                    groupIcon = <ArrowDownLeft className="h-4 w-4 text-[var(--success)]" />;
                  } else if (item.group === "system") {
                    groupIcon = <Server className="h-4 w-4 text-[var(--info)]" />;
                  }

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border transition ${
                        item.read
                          ? "bg-[var(--card)] border-[var(--line)] text-[var(--text-muted)]"
                          : "bg-[var(--card)] border-[var(--kkgs-pine)]/30 shadow-xs"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-[var(--muted-bg)] shrink-0 mt-0.5">
                          {groupIcon}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4
                              className={`text-xs font-bold truncate ${
                                item.read ? "text-[var(--text-strong)]" : "text-[var(--kkgs-pine)]"
                              }`}
                            >
                              {title}
                            </h4>
                            <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                            {desc}
                          </p>
                          {item.actionHref && actionText && (
                            <div className="pt-1.5">
                              <Link
                                href={item.actionHref}
                                onClick={onClose}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--kkgs-pine)] hover:underline"
                              >
                                <span>{actionText}</span>
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-[var(--line)] bg-[var(--card)] flex items-center justify-between text-xs text-[var(--text-muted)] select-none">
              <Link
                href="/app/settings"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 hover:text-[var(--text-strong)] transition"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>{isUrdu ? "اطلاعات کی ترتیبات" : "Notification settings"}</span>
              </Link>
              <span className="font-mono text-[10px]">KKGS v1.0</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default NotificationsDrawer;
