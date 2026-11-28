"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Smartphone, ShieldCheck, CheckCircle2 } from "lucide-react";
import { updateCustomerConsentAction } from "@/app/actions/customer";

export function CustomerSettingsClient({
  party,
}: {
  party: {
    id: string;
    khataNumber: string;
    whatsappConsent: boolean;
    smsConsent: boolean;
  };
}) {
  const [whatsappConsent, setWhatsappConsent] = useState(party.whatsappConsent);
  const [smsConsent, setSmsConsent] = useState(party.smsConsent);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSave = (newWa: boolean, newSms: boolean) => {
    setWhatsappConsent(newWa);
    setSmsConsent(newSms);
    setSaved(false);

    startTransition(async () => {
      try {
        await updateCustomerConsentAction({
          partyId: party.id,
          whatsappConsent: newWa,
          smsConsent: newSms,
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : "محفوظ کرنے میں خرابی");
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/customer"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">کسٹمر پرائیویسی اور نوٹیفیکیشن ترتیبات</h1>
          <p className="text-xs text-muted-foreground">
            کھاتہ #{party.khataNumber} کے لیے واٹس ایپ اور ایس ایم ایس پیغامات کی ترجیحات
          </p>
        </div>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-800 dark:text-emerald-300 rounded-xl flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="h-4 w-4" />
          ترجیحات کامیابی سے محفوظ ہو گئی ہیں۔
        </div>
      )}

      <div className="bg-card border border-border rounded-3xl p-6 shadow-xs space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-sm">واٹس ایپ پر بل اور کھاتہ وصول کریں</p>
                <p className="text-xs text-muted-foreground">
                  ہر خریداری اور ادائیگی پر واٹس ایپ رسید اور یاد دہانی
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              checked={whatsappConsent}
              disabled={isPending}
              onChange={(e) => handleSave(e.target.checked, smsConsent)}
              className="h-5 w-5 rounded-md accent-primary cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-sm">ایس ایم ایس الرٹس (SMS Notifications)</p>
                <p className="text-xs text-muted-foreground">
                  ضروری اطلاعات اور تصدیقی کوڈ بذریعہ عام ایس ایم ایس
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              checked={smsConsent}
              disabled={isPending}
              onChange={(e) => handleSave(whatsappConsent, e.target.checked)}
              className="h-5 w-5 rounded-md accent-primary cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-border flex items-start gap-3 text-xs text-muted-foreground">
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            آپ کے ڈیٹا کی حفاظت ہماری اولین ترجیح ہے۔ ہم آپ کا فون نمبر یا کھاتے کی معلومات کسی بھی تیسرے فریق کو فروخت نہیں کرتے۔ آپ جب چاہیں نوٹیفیکیشن بند کر سکتے ہیں۔
          </p>
        </div>
      </div>
    </div>
  );
}
