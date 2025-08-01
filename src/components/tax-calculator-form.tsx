
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { HeartPulse, Home, Loader2, ShieldHalf, CalendarDays, CircleDollarSign } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateTax, taxFormSchema, type TaxData, type TaxCalculationResult, prefillContributions } from "@/lib/tax";

interface TaxCalculatorFormProps {
  onCalculate: (data: TaxData & TaxCalculationResult) => void;
}

export default function TaxCalculatorForm({ onCalculate }: TaxCalculatorFormProps) {
  const form = useForm<z.infer<typeof taxFormSchema>>({
    resolver: zodResolver(taxFormSchema),
    defaultValues: {
      frequency: "MONTHLY",
      basicIncome: "" as any, // Initialize as empty string to avoid uncontrolled component error
      otherTaxableIncome: 0,
      sssContribution: 0,
      philhealthContribution: 0,
      pagibigContribution: 0,
      otherRelevantInfo: "",
    },
  });

  const watchedFrequency = form.watch("frequency");
  const watchedBasicIncome = form.watch("basicIncome");

  useEffect(() => {
    if (watchedBasicIncome > 0) {
      const contributions = prefillContributions(watchedBasicIncome, watchedFrequency);
      form.setValue("sssContribution", contributions.sssContribution, { shouldValidate: true });
      form.setValue("philhealthContribution", contributions.philhealthContribution, { shouldValidate: true });
      form.setValue("pagibigContribution", contributions.pagibigContribution, { shouldValidate: true });
    }
  }, [watchedFrequency, watchedBasicIncome, form]);

  function onSubmit(values: z.infer<typeof taxFormSchema>) {
    const result = calculateTax(values);
    onCalculate({ ...values, ...result });
  }

  return (
    <Card className="w-full shadow-lg border-2 border-slate-200/60">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Financial Details</CardTitle>
        <CardDescription>Enter your financial information below.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" /> Pay Frequency</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select pay frequency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="SEMI_MONTHLY">Semi-monthly</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="ANNUAL">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="basicIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><CircleDollarSign className="w-4 h-4 text-primary" /> Basic Salary</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 30000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="otherTaxableIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><CircleDollarSign className="w-4 h-4 text-primary" /> Other Taxable Income (e.g. Overtime, Bonuses)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 5000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <h3 className="font-semibold text-muted-foreground pt-2">Government Contributions</h3>
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="sssContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><ShieldHalf className="w-4 h-4 text-primary" /> SSS Contribution</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Prefilled based on basic salary" {...field} readOnly />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="philhealthContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><HeartPulse className="w-4 h-4 text-primary" /> PhilHealth Contribution</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Prefilled based on basic salary" {...field} readOnly />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pagibigContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Home className="w-4 h-4 text-primary" /> Pag-IBIG Contribution</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Prefilled based on basic salary" {...field} readOnly />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
              control={form.control}
              name="otherRelevantInfo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">Other Relevant Financial Info (for AI)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., I am a freelancer with multiple income sources." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Calculate Tax
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
