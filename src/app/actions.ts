"use server";

import { getTaxOptimizationTips } from "@/ai/flows/tax-optimization-tips";
import type { TaxOptimizationTipsOutput } from "@/ai/flows/tax-optimization-tips";

export async function fetchTaxTips(
  income: number,
  deductions: number,
  otherRelevantInfo: string
): Promise<TaxOptimizationTipsOutput> {
  const result = await getTaxOptimizationTips({
    income,
    deductions,
    otherRelevantInfo,
  });
  return result;
}
