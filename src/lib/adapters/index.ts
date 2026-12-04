export interface PaymentAdapter {
  name: string;
  createInstruction(params: {
    method: "cash" | "cod" | "easypaisa" | "jazzcash" | "bank" | "wallet" | "khata";
    amountPaisa: number;
    reference?: string;
  }): { status: "ready" | "pending_verification"; note: string };
}

export const defaultPaymentAdapter: PaymentAdapter = {
  name: "manual-and-cod",
  createInstruction({ method, amountPaisa, reference }) {
    const needsProof = method === "easypaisa" || method === "jazzcash" || method === "bank";
    return {
      status: needsProof ? "pending_verification" : "ready",
      note: needsProof
        ? `Manual ${method} transfer of ${amountPaisa} paisa (ref: ${reference ?? "pending"})`
        : `${method.toUpperCase()} payment of ${amountPaisa} paisa`,
    };
  },
};

export interface MessagingAdapter {
  buildWhatsAppLink(phone: string, message: string): string;
}

export const defaultMessagingAdapter: MessagingAdapter = {
  buildWhatsAppLink(phone, message) {
    const digits = phone.replace(/[^\d]/g, "");
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  },
};

export interface MapAdapter {
  buildDirectionsLink(params: { address: string; lat?: number; lng?: number }): string;
}

export const defaultMapAdapter: MapAdapter = {
  buildDirectionsLink({ address, lat, lng }) {
    if (typeof lat === "number" && typeof lng === "number") {
      return `https://maps.google.com/?q=${lat},${lng}`;
    }
    return `https://maps.google.com/?q=${encodeURIComponent(address)}`;
  },
};
