import type { RankEstimatorValues, EstimationParams, EstimationResult, DistributionType } from '@/types';

// Abramowitz and Stegun approximation for the error function
function erf(x: number): number {
  const t = 1.0 / (1.0 + 0.5 * Math.abs(x));
  const ans = 1 - t * Math.exp(-x * x - 1.26551223 +
    t * (1.00002368 +
    t * (0.37409196 +
    t * (0.09678418 +
    t * (-0.18628806 +
    t * (0.27886807 +
    t * (-1.13520398 +
    t * (1.48851587 +
    t * (-0.82215223 +
    t * 0.17087277)))))))));
  return x >= 0 ? ans : -ans;
}

// Standard Normal CDF (Cumulative Distribution Function)
function normalCdf(x: number): number {
  return 0.5 * (1 + erf(x / Math.sqrt(2)));
}

// Standard Normal PPF (Percent Point Function) using Acklam's approximation
function normalPpf(p: number): number {
  if (p <= 0 || p >= 1) return p <= 0 ? -Infinity : Infinity;

  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];

  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 0.97575) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  const q = p - 0.5;
  const r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

// Probability Density Function (for charting)
function normalPdf(x: number): number {
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);
}

// Heuristic skew-normal PDF for visualization
function skewedNormalPdf(x: number, alpha: number): number {
    const pdfVal = normalPdf(x);
    const cdfVal = normalCdf(alpha * x);
    return 2 * pdfVal * cdfVal;
}

// --- Parameter Estimation ---

function estimateParams(data: RankEstimatorValues): EstimationParams {
    let { totalStudents, highestScore, averageScore, useCalibration, knownRank, knownScore } = data;
    const mu = averageScore;
    let sigma: number;

    if (useCalibration && knownRank && knownScore) {
        // Calibrate sigma based on a known data point
        const zScore = normalPpf(1 - (knownRank / totalStudents));
        sigma = (knownScore - mu) / zScore;
    } else {
        // Estimate sigma from the highest score
        if (totalStudents <= 1) {
            sigma = 10; // Default fallback
        } else {
            const zMax = normalPpf(1 - 1 / totalStudents);
            sigma = (highestScore - mu) / zMax;
        }
    }
    
    // Ensure sigma is a reasonable positive number
    sigma = Math.max(sigma, 0.1);

    // Estimate skewness parameter alpha
    const midPoint = data.maxScore / 2;
    const skewFactor = (averageScore - midPoint) / (data.maxScore * 0.1); // Scaled difference
    const alpha = Math.max(Math.min(skewFactor, 4), -4); // Clamp alpha to a reasonable range

    return { mu, sigma, alpha };
}


// --- Rank Calculation ---

export function calculateRank(data: RankEstimatorValues): EstimationResult {
  const params = estimateParams(data);
  const { mu, sigma, alpha = 0 } = params;
  const { myScore, totalStudents, distribution } = data;

  let rank: number;
  let distributionData: { score: number, density: number }[] = [];
  const scoreRange = Array.from({ length: 101 }, (_, i) => (data.maxScore * i) / 100);

  const z = (myScore - mu) / sigma;

  switch (distribution) {
    case 'skewed':
      // Simplified CDF for skewed normal: CDF(z) - 2 * T(z, alpha)
      // T is Owen's T function, complex to implement.
      // We use a heuristic: adjust z-score based on skew, then use normal CDF.
      const adjustment = Math.tanh(alpha / 5) * 0.5; // Heuristic adjustment factor based on skew
      const adjustedZ = z - adjustment * Math.abs(z);
      rank = (1 - normalCdf(adjustedZ)) * totalStudents;

      distributionData = scoreRange.map(score => {
        const zed = (score - mu) / sigma;
        return { score, density: skewedNormalPdf(zed, alpha) / sigma };
      });
      break;
    
    case 'extreme':
       // Heuristic model: Treat it like a skewed distribution with a sharper tail.
      const extremeAlpha = alpha > 0 ? alpha * 1.5 : alpha * 0.5;
      const extremeZ = z - Math.tanh(extremeAlpha / 5) * 0.5 * Math.abs(z);
      rank = (1 - normalCdf(extremeZ)) * totalStudents;

      distributionData = scoreRange.map(score => {
        const zed = (score - mu) / sigma;
        return { score, density: skewedNormalPdf(zed, extremeAlpha) / sigma };
      });
      break;

    case 'normal':
    default:
      rank = (1 - normalCdf(z)) * totalStudents;
      distributionData = scoreRange.map(score => {
        const zed = (score - mu) / sigma;
        return { score, density: normalPdf(zed) / sigma };
      });
      break;
  }
  
  // Basic confidence interval by slightly varying the rank
  const rankLower = Math.max(1, rank * 0.9);
  const rankUpper = Math.min(totalStudents, rank * 1.1);

  return {
    rank: Math.round(Math.max(1, rank)),
    confidenceInterval: [Math.round(rankLower), Math.round(rankUpper)],
    distributionData,
    params,
  };
}
