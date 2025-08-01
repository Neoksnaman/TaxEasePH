"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { TaxCalculationResult, TaxData } from "@/lib/tax";
import { fetchTaxTips } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Download, Lightbulb, Loader2, Sparkles, FileText, CheckCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TaxResultsProps {
  result: (TaxCalculationResult & TaxData) | null;
}

const formatCurrency = (value: number) => {
  return `₱ ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function TaxResults({ result }: TaxResultsProps) {
  const [isPending, startTransition] = useTransition();
  const [aiTips, setAiTips] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGetAiTips = () => {
    if (!result) return;
    startTransition(async () => {
      try {
        const tipsResult = await fetchTaxTips(
          result.grossAnnualIncome,
          result.totalDeductions,
          result.otherRelevantInfo
        );
        setAiTips(tipsResult.tips);
      } catch (error) {
        console.error("Failed to fetch AI tips:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not fetch tax optimization tips. Please try again later.",
        });
      }
    });
  };

  const handleDownload = () => {
    if (!result) return;
    const reportContent = `
TaxEase PH - Tax Calculation Report
===================================
Date: ${new Date().toLocaleDateString()}

ANNUAL SUMMARY
-----------------------------------
Gross Annual Income:  ${formatCurrency(result.grossAnnualIncome)}
Total Deductions:     ${formatCurrency(result.totalDeductions)}
Taxable Income:       ${formatCurrency(result.taxableIncome)}
Annual Tax Due:       ${formatCurrency(result.taxDue)}

MONTHLY SUMMARY
-----------------------------------
Gross Monthly Income: ${formatCurrency(result.grossAnnualIncome / 12)}
Total Monthly Deductions: ${formatCurrency(result.totalDeductions / 12)}
Monthly Taxable Income: ${formatCurrency(result.taxableIncome / 12)}
Monthly Tax Due:      ${formatCurrency(result.taxDue / 12)}
===================================

This is a computer-generated report for informational purposes only. Consult a professional for tax advice.
    `;
    const blob = new Blob([reportContent.trim()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TaxEasePH-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Success!",
      description: "Your report has been downloaded.",
      action: <CheckCircle className="text-green-500" />,
    })
  };

  const ResultRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between items-center py-3">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold text-lg">{value}</p>
    </div>
  );

  return (
    <AnimatePresence>
      {result ? (
        <motion.div
          key="results"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="shadow-lg border-2 border-slate-200/60">
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <FileText className="text-primary" /> Tax Calculation Summary
              </CardTitle>
              <CardDescription>
                Based on the information you provided.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Tabs defaultValue="annual">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="annual">Annual</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>
                <TabsContent value="annual" className="pt-4">
                  <ResultRow label="Gross Annual Income" value={formatCurrency(result.grossAnnualIncome)} />
                  <Separator />
                  <ResultRow label="Total Annual Deductions" value={formatCurrency(result.totalDeductions)} />
                  <Separator />
                  <ResultRow label="Taxable Income" value={formatCurrency(result.taxableIncome)} />
                  <Separator />
                  <div className="flex justify-between items-center py-4">
                    <p className="text-lg font-bold">Annual Tax Due</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(result.taxDue)}</p>
                  </div>
                </TabsContent>
                <TabsContent value="monthly" className="pt-4">
                   <ResultRow label="Gross Monthly Income" value={formatCurrency(result.grossAnnualIncome / 12)} />
                  <Separator />
                  <ResultRow label="Total Monthly Deductions" value={formatCurrency(result.totalDeductions / 12)} />
                  <Separator />
                  <ResultRow label="Monthly Taxable Income" value={formatCurrency(result.taxableIncome / 12)} />
                  <Separator />
                  <div className="flex justify-between items-center py-4">
                    <p className="text-lg font-bold">Monthly Tax Due</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(result.taxDue / 12)}</p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between bg-muted/50 p-4 rounded-b-lg">
                <Button variant="outline" onClick={handleDownload} className="w-full sm:w-auto">
                    <Download className="mr-2 h-4 w-4" />
                    Download Report
                </Button>
                <Button onClick={handleGetAiTips} disabled={isPending} className="w-full sm:w-auto bg-accent hover:bg-accent/90">
                    {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Get AI Tax Tips
                </Button>
            </CardFooter>
             {isPending && (
                <CardContent className="p-6 border-t">
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                </CardContent>
            )}
            <AnimatePresence>
            {aiTips && !isPending && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0}}
                    transition={{ duration: 0.4 }}
                    className="overflow-hidden"
                >
                    <Separator />
                    <CardContent className="p-6">
                        <h3 className="text-xl font-headline font-semibold mb-4 flex items-center gap-2">
                        <Lightbulb className="text-amber-400" />
                        Tax Optimization Tips
                        </h3>
                        <div className="prose prose-sm max-w-none text-card-foreground whitespace-pre-wrap">
                            {aiTips}
                        </div>
                    </CardContent>
                </motion.div>
            )}
            </AnimatePresence>
          </Card>
        </motion.div>
      ) : (
        <Card className="flex flex-col items-center justify-center h-full min-h-[300px] border-2 border-dashed bg-card/50">
          <CardContent className="text-center">
            <h3 className="text-lg font-semibold text-muted-foreground">Waiting for calculation...</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Your tax summary will appear here once you fill out the form.
            </p>
          </CardContent>
        </Card>
      )}
    </AnimatePresence>
  );
}
