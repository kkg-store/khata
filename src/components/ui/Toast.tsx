"use client";

import React from "react";
import { toast as sonnerToast } from "sonner";
import { CheckCircle2, AlertCircle, Info, RotateCcw } from "lucide-react";

/**
 * KKGS Khata Toast Notification System (MASTER 7.4)
 * - Stacks up to 3 toasts with automatic 5-second dismissal.
 * - Success toasts include a 10-second Undo action where applicable.
 * - Positioned at bottom-end on desktop, top-center on mobile. Never obscures bottom tab bar.
 */
export const toast = {
  success: (message: string, options?: { onUndo?: () => void; description?: string }) => {
    return sonnerToast.success(message, {
      duration: 5000,
      description: options?.description,
      icon: <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />,
      action: options?.onUndo
        ? {
            label: "Undo",
            onClick: options.onUndo,
          }
        : undefined,
    });
  },

  error: (message: string, options?: { description?: string }) => {
    return sonnerToast.error(message, {
      duration: 5000,
      description: options?.description,
      icon: <AlertCircle className="h-4 w-4 text-[var(--danger)]" />,
    });
  },

  info: (message: string, options?: { description?: string }) => {
    return sonnerToast.info(message, {
      duration: 5000,
      description: options?.description,
      icon: <Info className="h-4 w-4 text-[var(--kkgs-slate)]" />,
    });
  },
};
