import { RankEstimator } from "@/components/rank-estimator/RankEstimator";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight">
            考试排名估算器
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            使用统计模型估算您的考试排名。输入您的分数，选择最适合的分布模型，并可视化您的位置。
          </p>
        </header>
        <main>
          <RankEstimator />
        </main>
        <footer className="text-center mt-8 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} 排名估算器. 版权所有.</p>
        </footer>
      </div>
    </div>
  );
}
