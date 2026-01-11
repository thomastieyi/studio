import { z } from 'zod';

export const rankEstimatorSchema = z
  .object({
    maxScore: z.coerce.number().positive('Max score must be positive'),
    averageScore: z.coerce.number().positive('Average score must be positive'),
    totalStudents: z.coerce.number().int().positive('Total students must be a positive integer'),
    highestScore: z.coerce.number().positive('Highest score must be positive'),
    myScore: z.coerce.number().positive('Your score must be positive'),
    distribution: z.enum(['normal', 'skewed', 'extreme']),
    useCalibration: z.boolean(),
    knownScore: z.coerce.number().optional(),
    knownRank: z.coerce.number().int().optional(),
  })
  .refine((data) => data.highestScore <= data.maxScore, {
    message: 'Highest score cannot exceed max score',
    path: ['highestScore'],
  })
  .refine((data) => data.averageScore <= data.maxScore, {
    message: 'Average score cannot exceed max score',
    path: ['averageScore'],
  })
    .refine((data) => data.myScore <= data.maxScore, {
    message: 'Your score cannot exceed max score',
    path: ['myScore'],
  })
  .refine((data) => {
    if (data.useCalibration) {
      return data.knownScore !== undefined && data.knownRank !== undefined && data.knownScore > 0 && data.knownRank > 0;
    }
    return true;
  }, {
    message: 'Known score and rank are required for calibration',
    path: ['knownScore'], 
  })
   .refine((data) => {
    if (data.useCalibration && data.knownScore) {
      return data.knownScore <= data.maxScore;
    }
    return true;
  }, {
    message: 'Known score cannot exceed max score',
    path: ['knownScore'],
  });


export type RankEstimatorValues = z.infer<typeof rankEstimatorSchema>;

export type DistributionType = RankEstimatorValues['distribution'];

export interface EstimationParams {
  mu: number;
  sigma: number;
  alpha?: number;
  k?: number;
}

export interface EstimationResult {
  rank: number;
  confidenceInterval: [number, number];
  distributionData: { score: number; density: number }[];
  params: EstimationParams;
}
