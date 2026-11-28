/**
 * Installment Plan Calculation (قسط وار ادھار)
 * Zero floating-point arithmetic: distributes integer paisa evenly across N installments,
 * placing any small remainder paisa onto the final installment.
 */

export interface InstallmentScheduleItem {
  sequenceNumber: number;
  dueDate: Date;
  amountPaisa: bigint;
}

export function computeInstallmentSchedule(params: {
  totalAmountPaisa: bigint;
  downPaymentPaisa: bigint;
  installmentCount: number;
  startDate: Date;
  frequencyDays?: number; // default 30 (monthly)
}): {
  remainingPaisa: bigint;
  installments: InstallmentScheduleItem[];
} {
  const { totalAmountPaisa, downPaymentPaisa, installmentCount, startDate, frequencyDays = 30 } =
    params;

  if (installmentCount <= 0) {
    throw new Error("Installment count must be greater than zero");
  }

  const remainingPaisa =
    totalAmountPaisa > downPaymentPaisa ? totalAmountPaisa - downPaymentPaisa : 0n;

  if (remainingPaisa === 0n) {
    return { remainingPaisa: 0n, installments: [] };
  }

  const countBig = BigInt(installmentCount);
  const baseInstallmentPaisa = remainingPaisa / countBig;
  const remainderPaisa = remainingPaisa % countBig;

  const installments: InstallmentScheduleItem[] = [];

  for (let i = 1; i <= installmentCount; i++) {
    const dueDate = new Date(startDate.getTime() + (i - 1) * frequencyDays * 24 * 60 * 60 * 1000);
    // Last installment captures remainder
    const amountPaisa =
      i === installmentCount ? baseInstallmentPaisa + remainderPaisa : baseInstallmentPaisa;

    installments.push({
      sequenceNumber: i,
      dueDate,
      amountPaisa,
    });
  }

  return {
    remainingPaisa,
    installments,
  };
}
