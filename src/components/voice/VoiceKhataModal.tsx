"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, CheckCircle, AlertCircle, X, Volume2 } from "lucide-react";
import { parseUrduVoiceCommand, ParsedVoiceCommand } from "@/lib/ai/nl-parser";
import { useRouter } from "next/navigation";
import { createTransactionAction } from "@/app/actions/ledger";

interface VoiceKhataModalProps {
  isOpen: boolean;
  onClose: () => void;
  parties?: Array<{ id: string; name: string; khataNumber: string; phone: string | null }>;
}

export function VoiceKhataModal({ isOpen, onClose, parties = [] }: VoiceKhataModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsedResult, setParsedResult] = useState<ParsedVoiceCommand | null>(null);
  const [manualText, setManualText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<unknown>(null);
  const router = useRouter();

  const handleModalClose = () => {
    if (recognitionRef.current) {
      // @ts-expect-error browser SpeechRecognition
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setTranscript("");
    setParsedResult(null);
    setSuccessMessage(null);
    setErrorMessage(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    // Initialize Web Speech API if supported
    const SpeechRecognition =
      // @ts-expect-error browser SpeechRecognition
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "ur-PK";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: { results: Array<Array<{ transcript: string }>> }) => {
        const current = event.results[0][0].transcript;
        setTranscript(current);
        const parsed = parseUrduVoiceCommand(current);
        setParsedResult(parsed);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        // Ignored if already started
      }
    }

    return () => {
      if (recognitionRef.current) {
        // @ts-expect-error browser SpeechRecognition
        recognitionRef.current.stop();
      }
    };
  }, [isOpen]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      // @ts-expect-error browser SpeechRecognition
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      setParsedResult(null);
      // @ts-expect-error browser SpeechRecognition
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleManualParse = () => {
    if (!manualText.trim()) return;
    setTranscript(manualText);
    const parsed = parseUrduVoiceCommand(manualText);
    setParsedResult(parsed);
  };

  const handleConfirmAction = async () => {
    if (!parsedResult) return;
    setSubmitting(true);
    setErrorMessage(null);

    try {
      if (parsedResult.intent === "QUERY_SALES") {
        router.push("/cashbook");
        onClose();
        return;
      }

      // Match party
      const matchedParty = parties.find(
        (p) =>
          parsedResult.partyName &&
          (p.name.toLowerCase().includes(parsedResult.partyName.toLowerCase()) ||
            p.khataNumber.toLowerCase().includes(parsedResult.partyName.toLowerCase()))
      );

      if (parsedResult.intent === "QUERY_BALANCE") {
        if (matchedParty) {
          router.push(`/parties/${matchedParty.id}`);
          onClose();
        } else {
          router.push(`/parties?search=${encodeURIComponent(parsedResult.partyName || "")}`);
          onClose();
        }
        return;
      }

      if (parsedResult.intent === "ADD_UDHAAR" || parsedResult.intent === "ADD_PAYMENT") {
        if (!matchedParty) {
          throw new Error(
            `گاہک "${parsedResult.partyName || "نامعلوم"}" نہیں ملا۔ برائے مہربانی کھاتہ نمبر یا نام چیک کریں۔`
          );
        }

        if (!parsedResult.amountPkr) {
          throw new Error("رقم کا تعین نہیں ہو سکا، براہ کرم رقم درج کریں۔");
        }

        const isUdhaar = parsedResult.intent === "ADD_UDHAAR";
        await createTransactionAction({
          partyId: matchedParty.id,
          type: isUdhaar ? "UDHAAR_GIVEN" : "PAYMENT_RECEIVED",
          amountPkr: parsedResult.amountPkr.toString(),
          paymentMethod: "CASH",
          itemNote: parsedResult.itemNote || "آواز اندراج (Voice Entry)",
          quantityMilli: parsedResult.quantityMilli ?? undefined,
          unit: (parsedResult.unit as "KG" | "GRAM" | "PIECE") ?? undefined,
        });

        setSuccessMessage(
          `اندراج کامیابی سے محفوظ ہو گیا: ${isUdhaar ? "ادھار" : "وصولی"} Rs. ${parsedResult.amountPkr}`
        );
        setTimeout(() => {
          onClose();
          router.refresh();
        }, 1800);
      }
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || "اندراج میں غلطی پیش آئی");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-emerald-600 animate-pulse" />
            <span className="font-bold text-zinc-900 dark:text-zinc-50 text-base">
              اردو آواز اسسٹنٹ (AI Voice Khata)
            </span>
          </div>
          <button
            type="button"
            onClick={handleModalClose}
            aria-label="بند کریں (Close)"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg text-zinc-400 hover:text-zinc-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mic Pulse Button */}
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <button
            type="button"
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
              isListening
                ? "bg-red-500 text-white animate-pulse ring-8 ring-red-100 dark:ring-red-950"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {isListening ? <Mic className="w-9 h-9" /> : <MicOff className="w-9 h-9" />}
          </button>
          <div className="text-center">
            <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {isListening ? "سن رہا ہے... بولیں (Listening in Urdu...)" : "بولنے کے لیے مائیک پر کلک کریں"}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              مثال: &ldquo;طارق 500 ادھار چینی&rdquo; یا &ldquo;زبیر 1000 جمع وصولی&rdquo;
            </div>
          </div>
        </div>

        {/* Live Transcript Display */}
        {transcript && (
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-center">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block mb-1">
              آپ کی آواز (Speech Transcript):
            </span>
            <p className="font-urdu text-base text-zinc-900 dark:text-zinc-100 leading-relaxed">
              &ldquo;{transcript}&rdquo;
            </p>
          </div>
        )}

        {/* Parsed Result Card */}
        {parsedResult && parsedResult.intent !== "UNKNOWN" && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                AI فہم (Recognized):
              </span>
              <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold rounded-full text-[10px]">
                {parsedResult.intent}
              </span>
            </div>

            <p className="text-sm font-urdu font-medium text-emerald-950 dark:text-emerald-200 text-center pt-1">
              {parsedResult.clarificationMessageUrdu}
            </p>

            {parsedResult.amountPkr && (
              <div className="flex justify-between items-center text-xs pt-1 border-t border-emerald-200/50 dark:border-emerald-800/40">
                <span className="text-zinc-600 dark:text-zinc-400">رقم (Amount):</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">
                  Rs. {parsedResult.amountPkr.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Fallback Text Input */}
        <div className="pt-1">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="یا اردو / رومن اردو لکھیں (e.g. tariq 500 udhar)..."
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleManualParse()}
              className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
            />
            <button
              type="button"
              onClick={handleManualParse}
              className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold"
            >
              جانچیں
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={handleModalClose}
            className="flex-1 py-2.5 px-3 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-semibold rounded-xl"
          >
            منسوخ کریں (Cancel)
          </button>
          {parsedResult && parsedResult.intent !== "UNKNOWN" && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmAction}
              className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {submitting ? "محفوظ ہو رہا ہے..." : "تصدیق کریں (Confirm)"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
