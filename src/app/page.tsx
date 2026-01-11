import { RankEstimator } from "@/components/rank-estimator/RankEstimator";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight">
            Exam Rank Estimator
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Estimate your exam rank using statistical models. Input your scores, get an AI-powered suggestion for the best distribution model, and visualize your standing.
          </p>
        </header>
        <main>
          <RankEstimator />
        </main>
        <footer className="text-center mt-8 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Rank Estimator. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
