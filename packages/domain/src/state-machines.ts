export type OrderStatus =
  | "draft"
  | "placed"
  | "accepted"
  | "packing"
  | "ready"
  | "out_for_delivery"
  | "ready_for_pickup"
  | "delivered"
  | "collected"
  | "completed"
  | "cancelled"
  | "returned";

export type PaymentStatus =
  | "unpaid"
  | "pending_verification"
  | "partial"
  | "paid"
  | "on_khata"
  | "refunded"
  | "partially_refunded";

export class IllegalTransitionError extends Error {
  constructor(
    public readonly entity: "order" | "payment",
    public readonly from: string,
    public readonly to: string
  ) {
    super(`Illegal ${entity} transition: ${from} -> ${to}`);
    this.name = "IllegalTransitionError";
  }
}

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  draft: ["placed", "cancelled"],
  placed: ["accepted", "cancelled"],
  accepted: ["packing", "cancelled"],
  packing: ["ready", "cancelled"],
  ready: ["out_for_delivery", "ready_for_pickup", "cancelled"],
  out_for_delivery: ["delivered"],
  ready_for_pickup: ["collected", "cancelled"],
  delivered: ["completed", "returned"],
  collected: ["completed", "returned"],
  completed: ["returned"],
  cancelled: [],
  returned: [],
};

export const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  unpaid: ["pending_verification", "partial", "paid", "on_khata"],
  pending_verification: ["unpaid", "partial", "paid"],
  partial: ["paid", "partially_refunded", "refunded"],
  paid: ["partially_refunded", "refunded"],
  on_khata: ["partial", "paid", "refunded"],
  partially_refunded: ["refunded"],
  refunded: [],
};

export function assertOrderTransition(from: OrderStatus, to: OrderStatus): void {
  if (!ORDER_TRANSITIONS[from].includes(to)) {
    throw new IllegalTransitionError("order", from, to);
  }
}

export function assertPaymentTransition(from: PaymentStatus, to: PaymentStatus): void {
  if (!PAYMENT_TRANSITIONS[from].includes(to)) {
    throw new IllegalTransitionError("payment", from, to);
  }
}
