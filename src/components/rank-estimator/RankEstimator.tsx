"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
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
import { calculateRank } from "@/lib/rank-estimator";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

const distributionOptions: { value: DistributionType; label: string; icon: React.ReactNode, description: string }[] = [
  { value: "normal", label: "正态分布", icon: <BarChart className="mr-2 h-5 w-5" />, description: "假设分数对称地集中在平均分周围。最适合标准考试。" },
  { value: "skewed", label: "偏态正态分布", icon: <TrendingUp className="mr-2 h-5 w-5" />, description: "适用于分数聚集在高端或低端的情况。适合非常容易或非常难的考试。" },
  { value: "extreme", label: "极值分布", icon: <FlaskConical className="mr-2 h-5 w-5" />, description: "如果许多分数是异常值或最高分远高于平均分，请使用此选项。" },
];

export function RankEstimator() {
  const [estimationResult, setEstimationResult] = useState<EstimationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        <CardTitle className="text-2xl">输入考试数据</CardTitle>
        <CardDescription>
          提供您考试的详细信息以估算您的排名。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField control={form.control} name="myScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>您的分数</FormLabel>
                  <FormControl><Input type="number" placeholder="例如, 125" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="averageScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>平均分</FormLabel>
                  <FormControl><Input type="number" placeholder="例如, 105" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="highestScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>最高分</FormLabel>
                  <FormControl><Input type="number" placeholder="例如, 148" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="totalStudents" render={({ field }) => (
                <FormItem>
                  <FormLabel>学生总数</FormLabel>
                  <FormControl><Input type="number" placeholder="例如, 500" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="maxScore" render={({ field }) => (
                <FormItem>
                  <FormLabel>满分</FormLabel>
                  <FormControl><Input type="number" placeholder="例如, 150" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Separator />
            
            <div>
              <h3 className="text-lg font-medium mb-4">分布模型</h3>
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
                    <FormLabel className="text-base flex items-center"><Target className="mr-2 h-5 w-5" />校准工具</FormLabel>
                    <FormDescription>通过提供已知分数和排名来优化估算。</FormDescription>
                </div>
                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
            )} />

            {watchUseCalibration && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                <FormField control={form.control} name="knownScore" render={({ field }) => (
                  <FormItem>
                    <FormLabel>已知分数</FormLabel>
                    <FormControl><Input type="number" placeholder="例如, 130" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="knownRank" render={({ field }) => (
                  <FormItem>
                    <FormLabel>已知分数的近似排名</FormLabel>
                    <FormControl><Input type="number" placeholder="例如, 40" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}
            
            <CardFooter className="px-0">
                <Button type="submit" size="lg" className="w-full md:w-auto" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    估算我的排名
                </Button>
            </CardFooter>
          </form>
        </Form>
        
        {estimationResult && (
          <div className="mt-12">
            <Separator className="my-8"/>
            <h2 className="text-3xl font-bold text-center mb-6">您的估算排名</h2>
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl font-bold text-primary">{estimationResult.rank}</div>
              <div className="text-lg text-muted-foreground">共 {form.getValues().totalStudents} 名学生</div>
              <p className="text-accent-foreground bg-accent/30 rounded-md px-4 py-2 mt-4">
                置信区间: 您的排名可能在 <strong>{estimationResult.confidenceInterval[0]}</strong> 和 <strong>{estimationResult.confidenceInterval[1]}</strong> 之间。
              </p>
            </div>
            <div className="mt-10 h-[400px] w-full">
              <h3 className="text-xl font-semibold text-center mb-4">估算分数分布</h3>
              <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={estimationResult.distributionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="score" name="分数" unit="" />
                    <YAxis name="密度" tickFormatter={(value) => value.toExponential(1)} />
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
                    <ReferenceLine x={form.getValues().myScore} stroke="hsl(var(--destructive))" strokeWidth={2} label={{ value: `您的分数: ${form.getValues().myScore}`, position: 'insideBottomRight', fill: "hsl(var(--destructive))" }} />
                    <ReferenceLine x={form.getValues().averageScore} stroke="hsl(var(--foreground))" strokeDasharray="3 3" label={{ value: '平均分', position: 'top' }} />
                  </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
