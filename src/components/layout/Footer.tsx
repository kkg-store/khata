"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp, ShieldCheck, HeartHandshake, Scale } from "lucide-react";

export function Footer() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[var(--sky-200)] bg-[var(--cream-50)] text-[var(--slate-800)] text-xs mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/kkgs-monogram.svg"
              alt="KKGS Monogram"
              className="h-8 w-8 rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm"
            />
            <div>
              <div className="font-serif font-bold text-sm text-[var(--slate-900)]">
                Kamran Karyana General Store
              </div>
              <div className="text-[11px] text-[var(--slate-500)]">
                KKGS Khata Digital Ledger
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--slate-500)] leading-relaxed">
            Record-keeping software designed for Pakistani retailers. Not a bank, lender, or payment processor.
          </p>
          <div className="text-[10px] text-[var(--slate-500)] font-mono">
            TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
          </div>
        </div>

        {/* Legal Policies */}
        <div className="space-y-2">
          <div className="font-semibold text-[var(--slate-900)] flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-[var(--blue-600)]" />
            <span>Legal & Terms</span>
          </div>
          <ul className="space-y-1.5 text-[11px]">
            <li>
              <Link href="/privacy" className="hover:text-[var(--blue-600)] hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[var(--blue-600)] hover:underline">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/acceptable-use" className="hover:text-[var(--blue-600)] hover:underline">
                Acceptable Use Policy
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="hover:text-[var(--blue-600)] hover:underline">
                Cookie Notice
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-[var(--blue-600)] hover:underline">
                Delivery & Refund Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Transparency & Rights */}
        <div className="space-y-2">
          <div className="font-semibold text-[var(--slate-900)] flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--blue-600)]" />
            <span>Data Rights & Trust</span>
          </div>
          <ul className="space-y-1.5 text-[11px]">
            <li>
              <Link href="/data-deletion" className="hover:text-[var(--blue-600)] hover:underline">
                Data Deletion Request
              </Link>
            </li>
            <li>
              <Link href="/transparency/reminders" className="hover:text-[var(--blue-600)] hover:underline">
                How Reminders Work
              </Link>
            </li>
            <li>
              <Link href="/transparency/trust-score" className="hover:text-[var(--blue-600)] hover:underline">
                Customer Trust Score
              </Link>
            </li>
            <li>
              <Link href="/transparency/subprocessors" className="hover:text-[var(--blue-600)] hover:underline">
                Data Storage & Sub-processors
              </Link>
            </li>
            <li>
              <Link href="/accessibility" className="hover:text-[var(--blue-600)] hover:underline">
                Accessibility Statement
              </Link>
            </li>
          </ul>
        </div>

        {/* Store Location & Support */}
        <div className="space-y-2">
          <div className="font-semibold text-[var(--slate-900)] flex items-center gap-1.5">
            <HeartHandshake className="h-3.5 w-3.5 text-[var(--blue-600)]" />
            <span>Customer Assistance</span>
          </div>
          <p className="text-[11px] text-[var(--slate-500)] leading-relaxed">
            Main Bazar, Kamran Karyana Store.
            <br />
            Support: kkgstore.official@gmail.com
            <br />
            Phone: +92 300 0000000
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--sky-200)] bg-[var(--sky-100)] text-[11px] font-medium text-[var(--slate-900)] hover:bg-[var(--sky-200)] transition"
              aria-label="Scroll back to top"
            >
              <div className="relative w-4 h-4">
                <svg className="w-4 h-4 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[var(--sky-200)]"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[var(--blue-600)]"
                    strokeDasharray={`${scrollProgress}, 100`}
                    strokeWidth="4"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <ArrowUp className="w-2.5 h-2.5 absolute inset-0 m-auto text-[var(--blue-600)]" />
              </div>
              <span>Back to top</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--sky-200)] py-3 px-4 text-center text-[10px] text-[var(--slate-500)]">
        © {new Date().getFullYear()} Kamran Karyana General Store (KKGS). All rights reserved.
      </div>
    </footer>
  );
}
