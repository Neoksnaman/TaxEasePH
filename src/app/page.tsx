"use client";

import { useState } from "react";
import type { TaxCalculationResult, TaxData } from "@/lib/tax";
import TaxCalculatorForm from "@/components/tax-calculator-form";
import TaxResults from "@/components/tax-results";
import { Landmark } from "lucide-react";

export default function Home() {
  const [calculationResult, setCalculationResult] = useState<
    (TaxCalculationResult & TaxData) | null
  >(null);

  const handleCalculate = (data: TaxData & TaxCalculationResult) => {
    setCalculationResult(data);
  };

  return (
    <main className="min-h-screen w-full container mx-auto p-4 md:p-8">
      <header className="flex items-center gap-3 mb-8">
        <div className="bg-primary text-primary-foreground p-3 rounded-lg">
          <Landmark className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary-dark">
            TaxEase PH
          </h1>
          <p className="text-muted-foreground font-medium">
            Your Simplified Philippine Income Tax Calculator
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 lg:gap-8">
        <div className="lg:col-span-2 mb-8 lg:mb-0">
          <TaxCalculatorForm onCalculate={handleCalculate} />
        </div>
        <div className="lg:col-span-3">
          <TaxResults result={calculationResult} />
        </div>
      </div>
      <footer className="text-center mt-12 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} TaxEase PH. For informational purposes only.</p>
      </footer>
    </main>
  );
}
