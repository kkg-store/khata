"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, Mic, UserPlus, ShoppingCart, BookOpen, Scan } from "lucide-react";
import { VoiceKhataModal } from "@/components/voice/VoiceKhataModal";
import { BarcodeScannerModal } from "@/components/pos/BarcodeScannerModal";

export function FloatingQuickActions() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const toggleOpen = () => setIsOpen((prev) => !prev);

  const handleOpenVoice = () => {
    setIsOpen(false);
    setIsVoiceOpen(true);
  };

  const handleOpenScanner = () => {
    setIsOpen(false);
    setIsScannerOpen(true);
  };

  const menuItems = [
    {
      label: "Urdu Voice Khata (آواز سے کھاتہ)",
      icon: Mic,
      onClick: handleOpenVoice,
      color: "bg-[var(--blue-600)] text-[var(--cream-50)]",
    },
    {
      label: "Scan Barcode (بارکوڈ اسکین)",
      icon: Scan,
      onClick: handleOpenScanner,
      color: "bg-[var(--sky-100)] text-[var(--slate-900)] border border-[var(--sky-200)]",
    },
    {
      label: "Counter POS (کاؤنٹر پی او ایس)",
      icon: ShoppingCart,
      href: "/pos",
      color: "bg-[var(--sky-100)] text-[var(--slate-900)] border border-[var(--sky-200)]",
    },
    {
      label: "New Customer (نیا کھاتہ کھولیں)",
      icon: UserPlus,
      href: "/parties/new",
      color: "bg-[var(--sky-100)] text-[var(--slate-900)] border border-[var(--sky-200)]",
    },
    {
      label: "All Customer Ledgers (کل کھاتے)",
      icon: BookOpen,
      href: "/parties",
      color: "bg-[var(--sky-100)] text-[var(--slate-900)] border border-[var(--sky-200)]",
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* Floating Speed-Dial Container */}
      <div className="fixed bottom-20 md:bottom-8 end-6 z-40 flex flex-col items-end gap-3 select-none">
        {/* Menu Items (Staggered upward reveal) */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05, staggerDirection: -1 },
                },
              }}
              className="flex flex-col items-end gap-2.5 pb-2"
            >
              {menuItems.map((item, idx) => {
                const Icon = item.icon;
                const buttonContent = (
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1.5 rounded-xl bg-[var(--cream-50)] border border-[var(--sky-200)] text-xs font-semibold text-[var(--slate-900)] shadow-md whitespace-nowrap">
                      {item.label}
                    </span>
                    <div
                      className={`h-11 w-11 rounded-full flex items-center justify-center shadow-lg transition active:scale-90 ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                );

                return (
                  <motion.div
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, y: 15, scale: 0.8 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: { type: "spring", stiffness: 400, damping: 25 },
                      },
                    }}
                  >
                    {item.href ? (
                      <Link href={item.href} onClick={() => setIsOpen(false)}>
                        {buttonContent}
                      </Link>
                    ) : (
                      <button type="button" onClick={item.onClick}>
                        {buttonContent}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Trigger FAB */}
        <motion.button
          type="button"
          onClick={toggleOpen}
          aria-label={isOpen ? "Close Quick Actions" : "Open Quick Actions"}
          whileTap={{ scale: 0.92 }}
          animate={{ rotate: isOpen ? 90 : 0 }}
          className="h-14 w-14 rounded-full bg-[var(--blue-600)] hover:bg-[var(--blue-700)] text-[var(--cream-50)] shadow-xl flex items-center justify-center transition-colors ring-4 ring-[var(--blue-600)]/20"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
        </motion.button>
      </div>

      {/* Connected Modals */}
      <VoiceKhataModal isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} />
      <BarcodeScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
    </>
  );
}
