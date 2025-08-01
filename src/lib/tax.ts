
import { z } from "zod";

export const taxFormSchema = z.object({
  frequency: z.enum(["ANNUAL", "MONTHLY", "SEMI_MONTHLY"]).default("MONTHLY"),
  basicIncome: z.coerce.number().min(1, { message: 'Basic income is required.' }),
  otherTaxableIncome: z.coerce.number().min(0).optional().default(0),
  sssContribution: z.coerce.number().min(0).optional().default(0),
  philhealthContribution: z.coerce.number().min(0).optional().default(0),
  pagibigContribution: z.coerce.number().min(0).optional().default(0),
  otherRelevantInfo: z.string().optional().default(""),
});

export type TaxData = z.infer<typeof taxFormSchema>;

export interface TaxCalculationResult {
  grossAnnualIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  taxDue: number;
}

const FREQUENCY_MULTIPLIER: Record<TaxData['frequency'], number> = {
  ANNUAL: 1,
  MONTHLY: 12,
  SEMI_MONTHLY: 24,
};

// SSS Contribution Table (Effective July 2024) based on SSS Circular No. 2024-006
const sssBrackets = [
    { min: 0, max: 5250, employee: 250.00 },
    { min: 5250, max: 5750, employee: 275.00 },
    { min: 5750, max: 6250, employee: 300.00 },
    { min: 6250, max: 6750, employee: 325.00 },
    { min: 6750, max: 7250, employee: 350.00 },
    { min: 7250, max: 7750, employee: 375.00 },
    { min: 7750, max: 8250, employee: 400.00 },
    { min: 8250, max: 8750, employee: 425.00 },
    { min: 8750, max: 9250, employee: 450.00 },
    { min: 9250, max: 9750, employee: 475.00 },
    { min: 9750, max: 10250, employee: 500.00 },
    { min: 10250, max: 10750, employee: 525.00 },
    { min: 10750, max: 11250, employee: 550.00 },
    { min: 11250, max: 11750, employee: 575.00 },
    { min: 11750, max: 12250, employee: 600.00 },
    { min: 12250, max: 12750, employee: 625.00 },
    { min: 12750, max: 13250, employee: 650.00 },
    { min: 13250, max: 13750, employee: 675.00 },
    { min: 13750, max: 14250, employee: 700.00 },
    { min: 14250, max: 14750, employee: 725.00 },
    { min: 14750, max: 15250, employee: 750.00 },
    { min: 15250, max: 15750, employee: 775.00 },
    { min: 15750, max: 16250, employee: 800.00 },
    { min: 16250, max: 16750, employee: 825.00 },
    { min: 16750, max: 17250, employee: 850.00 },
    { min: 17250, max: 17750, employee: 875.00 },
    { min: 17750, max: 18250, employee: 900.00 },
    { min: 18250, max: 18750, employee: 925.00 },
    { min: 18750, max: 19250, employee: 950.00 },
    { min: 19250, max: 19750, employee: 975.00 },
    { min: 19750, max: 20250, employee: 1000.00 },
    { min: 20250, max: 20750, employee: 1025.00 },
    { min: 20750, max: 21250, employee: 1050.00 },
    { min: 21250, max: 21750, employee: 1075.00 },
    { min: 21750, max: 22250, employee: 1100.00 },
    { min: 22250, max: 22750, employee: 1125.00 },
    { min: 22750, max: 23250, employee: 1150.00 },
    { min: 23250, max: 23750, employee: 1175.00 },
    { min: 23750, max: 24250, employee: 1200.00 },
    { min: 24250, max: 24750, employee: 1225.00 },
    { min: 24750, max: 25250, employee: 1250.00 },
    { min: 25250, max: 25750, employee: 1275.00 },
    { min: 25750, max: 26250, employee: 1300.00 },
    { min: 26250, max: 26750, employee: 1325.00 },
    { min: 26750, max: 27250, employee: 1350.00 },
    { min: 27250, max: 27750, employee: 1375.00 },
    { min: 27750, max: 28250, employee: 1400.00 },
    { min: 28250, max: 28750, employee: 1425.00 },
    { min: 28750, max: 29250, employee: 1450.00 },
    { min: 29250, max: 29750, employee: 1475.00 },
    { min: 29750, max: 30250, employee: 1500.00 },
    { min: 30250, max: 30750, employee: 1525.00 },
    { min: 30750, max: 31250, employee: 1550.00 },
    { min: 31250, max: 31750, employee: 1575.00 },
    { min: 31750, max: 32250, employee: 1600.00 },
    { min: 32250, max: 32750, employee: 1625.00 },
    { min: 32750, max: 33250, employee: 1650.00 },
    { min: 33250, max: 33750, employee: 1675.00 },
    { min: 33750, max: 34250, employee: 1700.00 },
    { min: 34250, max: 34750, employee: 1725.00 },
    { min: 34750, max: Infinity, employee: 1750.00 },
];

export function prefillContributions(basicIncome: number, frequency: TaxData['frequency']) {
  const monthlyBasic = frequency === 'ANNUAL' ? basicIncome / 12 :
                     frequency === 'SEMI_MONTHLY' ? basicIncome * 2 :
                     basicIncome;

  let sssMonthly = 0;
  const sssBracket = sssBrackets.find(b => monthlyBasic >= b.min && monthlyBasic < b.max);
  if (sssBracket) {
    sssMonthly = sssBracket.employee;
  }
 
  // PhilHealth (5% premium rate, income ceiling of 100k, effective Jan 2024)
  const philhealthMonthlyBasicCap = Math.min(monthlyBasic, 100000);
  const philhealthMinBasic = Math.max(philhealthMonthlyBasicCap, 10000);
  const philhealthTotal = philhealthMinBasic * 0.05;
  const philhealthMonthly = philhealthTotal / 2; // Employee's share is 50%

  // Pag-IBIG (2% for both employee and employer, effective Feb 2024)
  let pagibigMonthly;
  if (monthlyBasic > 5000) {
      pagibigMonthly = Math.min(monthlyBasic * 0.02, 200);
  } else if (monthlyBasic >= 1500) {
      pagibigMonthly = monthlyBasic * 0.02;
  } else {
      pagibigMonthly = monthlyBasic * 0.01;
  }
  // No contribution for salaries less than P1,000
  if(monthlyBasic < 1000) {
      pagibigMonthly = 0;
  }

  if (frequency === 'ANNUAL') {
    return {
      sssContribution: sssMonthly * 12,
      philhealthContribution: philhealthMonthly * 12,
      pagibigContribution: pagibigMonthly * 12,
    };
  }

  if (frequency === 'SEMI_MONTHLY') {
    return {
      sssContribution: sssMonthly / 2,
      philhealthContribution: philhealthMonthly / 2,
      pagibigContribution: pagibigMonthly / 2,
    };
  }

  // Monthly frequency
  return {
    sssContribution: sssMonthly,
    philhealthContribution: philhealthMonthly,
    pagibigContribution: pagibigMonthly,
  };
}

export function calculateTax(data: TaxData): TaxCalculationResult {
  const { frequency, basicIncome, otherTaxableIncome, sssContribution, philhealthContribution, pagibigContribution } = data;
  const multiplier = FREQUENCY_MULTIPLIER[frequency];

  const annualBasicIncome = frequency === 'ANNUAL' ? basicIncome : basicIncome * multiplier;
  const annualOtherTaxableIncome = frequency === 'ANNUAL' ? otherTaxableIncome : otherTaxableIncome * multiplier;
  
  const grossAnnualIncome = annualBasicIncome + annualOtherTaxableIncome;

  const annualSss = frequency === 'ANNUAL' ? sssContribution! : sssContribution! * multiplier;
  const annualPhilhealth = frequency === 'ANNUAL' ? philhealthContribution! : philhealthContribution! * multiplier;
  const annualPagibig = frequency === 'ANNUAL' ? pagibigContribution! : pagibigContribution! * multiplier;

  const totalDeductions = annualSss + annualPhilhealth + annualPagibig;
  const taxableIncome = grossAnnualIncome - totalDeductions;

  let taxDue = 0;

  if (taxableIncome <= 250000) {
    taxDue = 0;
  } else if (taxableIncome <= 400000) {
    taxDue = (taxableIncome - 250000) * 0.15;
  } else if (taxableIncome <= 800000) {
    taxDue = 22500 + (taxableIncome - 400000) * 0.20;
  } else if (taxableIncome <= 2000000) {
    taxDue = 102500 + (taxableIncome - 800000) * 0.25;
  } else if (taxableIncome <= 8000000) {
    taxDue = 402500 + (taxableIncome - 2000000) * 0.30;
  } else {
    taxDue = 2202500 + (taxableIncome - 8000000) * 0.35;
  }

  return {
    grossAnnualIncome,
    totalDeductions,
    taxableIncome: Math.max(0, taxableIncome),
    taxDue: Math.max(0, taxDue),
  };
}
