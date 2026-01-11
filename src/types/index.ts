import { z } from 'zod';

export const rankEstimatorSchema = z
  .object({
    maxScore: z.coerce.number().positive('满分必须是正数'),
    averageScore: z.coerce.number().positive('平均分必须是正数'),
    totalStudents: z.coerce.number().int().positive('学生总数必须是正整数'),
    highestScore: z.coerce.number().positive('最高分必须是正数'),
    myScore: z.coerce.number().positive('您的分数必须是正数'),
    distribution: z.enum(['normal', 'skewed', 'extreme']),
    useCalibration: z.boolean(),
    knownScore: z.coerce.number().optional(),
    knownRank: z.coerce.number().int().optional(),
  })
  .refine((data) => data.highestScore <= data.maxScore, {
    message: '最高分不能超过满分',
    path: ['highestScore'],
  })
  .refine((data) => data.averageScore <= data.maxScore, {
    message: '平均分不能超过满分',
    path: ['averageScore'],
  })
    .refine((data) => data.myScore <= data.maxScore, {
    message: '您的分数不能超过满分',
    path: ['myScore'],
  })
  .refine((data) => {
    if (data.useCalibration) {
      return data.knownScore !== undefined && data.knownRank !== undefined && data.knownScore > 0 && data.knownRank > 0;
    }
    return true;
  }, {
    message: '校准需要已知分数和排名',
    path: ['knownScore'], 
  })
   .refine((data) => {
    if (data.useCalibration && data.knownScore) {
      return data.knownScore <= data.maxScore;
    }
    return true;
  }, {
    message: '已知分数不能超过满分',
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
