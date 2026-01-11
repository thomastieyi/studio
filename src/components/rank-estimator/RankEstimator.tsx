"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BrainCircuit,
  HelpCircle,
  Loader2,
  TrendingUp,
  BarChart,
  Target,
  FlaskConical,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { rankEstimatorSchema, type RankEstimatorValues, type EstimationResult, type DistributionType } from "@/types";
import { getAiSuggestion } from "@/app/actions";
import { calculateRank } from "@/lib/rank-estimator";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { type SuggestOptimalDistributionOutput } from "@/ai/flows/suggest-optimal-distribution";

const distributionOptions: { value: DistributionType; label: string; icon: React.ReactNode, description: string }[] = [
  { value: "normal", label: "Normal", icon: <BarChart className="mr-2 h-5 w-5" />, description: "Assumes scores are symmetrically centered around the average. Best for standard exams." },
  { value: "skewed", label: "Skewed Normal", icon: <TrendingUp className="mr-2 h-5 w-5" />, description: "For when scores cluster at the high or low end. Good for very easy or very hard exams." },
  { value: "extreme", label: "Extreme Value", icon: <FlaskConical className="mr-2 h-5 w-5" />, description: "Use if many scores are outliers or the highest score is far from the average." },
];

export function RankEstimator() {
  const [estimationResult, setEstimationResult] = useState<EstimationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<SuggestOptimalDistributionOutput | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const form = useForm<RankEstimatorValues>({
    resolver: zodResolver(rankEstimatorSchema),
    defaultValues: {
      maxScore: 150,
      averageScore: 105,
      totalStudents: 500,
      highestScore: 148,
      myScore: 125,
      distribution: "normal",
      useCalibration: false,
    },
  });

  const watchUseCalibration = form.watch("useCalibration");

  async function handleAiSuggestion() {
    setIsLoadingAi(true);
    setAiError(null);
    setAiSuggestion(null);
    const values = form.getValues();
    const validation = rankEstimatorSchema.safeParse(values);
    if (!validation.success) {
        form.trigger();
        setAiError("Please fix the errors in the form before getting a suggestion.");
        setIsLoadingAi(false);
        return;
    }
    
    const { data, error } = await getAiSuggestion({
        maxScore: values.maxScore,
        averageScore: values.averageScore,
        totalStudents: values.totalStudents,
        highestScore: values.highestScore,
        myScore: values.myScore,
    });
    
    if (data) {
        setAiSuggestion(data);
        const suggested = data.suggestedDistribution.toLowerCase().includes('skewed') ? 'skewed' : data.suggestedDistribution.toLowerCase().includes('extreme') ? 'extreme' : 'normal';
        form.setValue("distribution", suggested as DistributionType);
    }
    if (error) {
        setAiError(error);
    }
    setIsLoadingAi(false);
  }

  function onSubmit(values: RankEstimatorValues) {
    setIsSubmitting(true);
    setEstimationResult(null);
    try {
      const result = calculateRank(values);
      setEstimationResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl">Enter Exam Data</CardTitle>
        <CardDescription>
          Provide the details of your exam to estimate your rank.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField control={form.control} name="myScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Score</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 125" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="averageScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>Average Score</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 105" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="highestScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>Highest Score</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 148" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="totalStudents" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Students</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 500" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="maxScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Possible Score</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 150" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Separator />
            
            <div>
              <h3 className="text-lg font-medium mb-4">Distribution Model</h3>
              <div className="space-y-4">
                <Button type="button" onClick={handleAiSuggestion} disabled={isLoadingAi}>
                    {isLoadingAi ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                    Get AI Suggestion
                </Button>
                {isLoadingAi && <p className="text-sm text-muted-foreground">Analyzing data...</p>}
                {aiError && <Alert variant="destructive" className="mt-4"><AlertTitle>Error</AlertTitle><AlertDescription>{aiError}</AlertDescription></Alert>}
                {aiSuggestion && <Alert className="mt-4 bg-secondary/50"><BrainCircuit className="h-4 w-4" /><AlertTitle>AI Suggestion: {aiSuggestion.suggestedDistribution}</AlertTitle><AlertDescription>{aiSuggestion.reasoning}</AlertDescription></Alert>}
              </div>
              <FormField control={form.control} name="distribution" render={({ field }) => (
                  <FormItem className="mt-4">
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {distributionOptions.map(opt => (
                        <FormItem key={opt.value}>
                            <FormControl>
                                <RadioGroupItem value={opt.value} className="sr-only" />
                            </FormControl>
                            <FormLabel className={cn("flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", field.value === opt.value && "border-primary")}>
                                {opt.icon}
                                {opt.label}
                                <span className="text-xs font-normal text-center mt-2 text-muted-foreground">{opt.description}</span>
                            </FormLabel>
                        </FormItem>
                    ))}
                  </RadioGroup>
                  <FormMessage />
                  </FormItem>
              )} />
            </div>

            <Separator />
            
            <FormField control={form.control} name="useCalibration" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center"><Target className="mr-2 h-5 w-5" />Calibration Tool</FormLabel>
                    <FormDescription>Refine the estimation by providing a known score and rank.</FormDescription>
                </div>
                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
            )} />

            {watchUseCalibration && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                <FormField control={form.control} name="knownScore" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Known Score</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 130" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="knownRank" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Approximate Rank for Known Score</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 40" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}
            
            <CardFooter className="px-0">
                <Button type="submit" size="lg" className="w-full md:w-auto" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Estimate My Rank
                </Button>
            </CardFooter>
          </form>
        </Form>
        
        {estimationResult && (
          <div className="mt-12">
            <Separator className="my-8"/>
            <h2 className="text-3xl font-bold text-center mb-6">Your Estimated Rank</h2>
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl font-bold text-primary">{estimationResult.rank}</div>
              <div className="text-lg text-muted-foreground">out of {form.getValues().totalStudents} students</div>
              <p className="text-accent-foreground bg-accent/30 rounded-md px-4 py-2 mt-4">
                Confidence Interval: You are likely ranked between <strong>{estimationResult.confidenceInterval[0]}</strong> and <strong>{estimationResult.confidenceInterval[1]}</strong>.
              </p>
            </div>
            <div className="mt-10 h-[400px] w-full">
              <h3 className="text-xl font-semibold text-center mb-4">Estimated Score Distribution</h3>
              <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={estimationResult.distributionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="score" name="Score" unit="" />
                    <YAxis name="Density" tickFormatter={(value) => value.toExponential(1)} />
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Legend />
                    <defs>
                        <linearGradient id="splitColor" x1="0" y1="0" x2="1" y2="0">
                            <stop offset={form.getValues().myScore / form.getValues().maxScore} stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                            <stop offset={form.getValues().myScore / form.getValues().maxScore} stopColor="hsl(var(--accent))" stopOpacity={0.4}/>
                        </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="density" stroke="hsl(var(--primary))" fill="url(#splitColor)" />
                    <ReferenceLine x={form.getValues().myScore} stroke="hsl(var(--destructive))" strokeWidth={2} label={{ value: `Your Score: ${form.getValues().myScore}`, position: 'insideBottomRight', fill: "hsl(var(--destructive))" }} />
                    <ReferenceLine x={form.getValues().averageScore} stroke="hsl(var(--foreground))" strokeDasharray="3 3" label={{ value: 'Average', position: 'top' }} />
                  </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
