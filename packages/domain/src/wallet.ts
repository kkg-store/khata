export interface WalletTxnInput {
  type: "topup" | "bonus" | "spend" | "refund";
  amountPaisa: number; // positive integer
}

export function computeWalletBalance(txns: WalletTxnInput[]): number {
  return txns.reduce((balance, t) => {
    const amt = Math.max(0, t.amountPaisa);
    return t.type === "spend" ? balance - amt : balance + amt;
  }, 0);
}
