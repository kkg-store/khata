"use client";

import { useState } from "react";
import { Mic } from "lucide-react";
import { VoiceKhataModal } from "./VoiceKhataModal";

export function FloatingVoiceButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title="اردو آواز سے کھاتہ لکھیں (Urdu Voice Khata Entry)"
        aria-label="Urdu Voice Assistant"
        className="fixed bottom-20 md:bottom-6 right-6 z-40 w-13 h-13 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl hover:shadow-2xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 ring-4 ring-emerald-500/20"
      >
        <Mic className="w-6 h-6" />
      </button>

      <VoiceKhataModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
