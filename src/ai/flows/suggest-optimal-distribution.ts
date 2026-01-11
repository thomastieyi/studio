'use server';

/**
 * @fileOverview A flow that suggests the most optimal distribution model based on exam data.
 *
 * - suggestOptimalDistribution - A function that suggests the distribution model.
 * - SuggestOptimalDistributionInput - The input type for the suggestOptimalDistribution function.
 * - SuggestOptimalDistributionOutput - The return type for the suggestOptimalDistribution function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalDistributionInputSchema = z.object({
  maxScore: z.number().describe('The maximum possible score for the exam.'),
  averageScore: z.number().describe('The average score of all students in the exam.'),
  totalStudents: z.number().describe('The total number of students who took the exam.'),
  highestScore: z.number().describe('The highest score achieved in the exam.'),
  myScore: z.number().describe('The user`s score in the exam.'),
});
export type SuggestOptimalDistributionInput = z.infer<typeof SuggestOptimalDistributionInputSchema>;

const SuggestOptimalDistributionOutputSchema = z.object({
  suggestedDistribution: z
    .enum(['normal', 'skewed normal', 'extreme value'])
    .describe(
      'The suggested distribution model (normal, skewed normal, or extreme value) for rank estimation.'
    ),
  reasoning: z.string().describe('The reasoning behind the suggested distribution model.'),
});
export type SuggestOptimalDistributionOutput = z.infer<typeof SuggestOptimalDistributionOutputSchema>;

export async function suggestOptimalDistribution(
  input: SuggestOptimalDistributionInput
): Promise<SuggestOptimalDistributionOutput> {
  return suggestOptimalDistributionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalDistributionPrompt',
  input: {schema: SuggestOptimalDistributionInputSchema},
  output: {schema: SuggestOptimalDistributionOutputSchema},
  prompt: `You are an expert in statistical analysis, specializing in exam score distributions.
Given the following exam data, determine which distribution model (normal, skewed normal, or extreme value) is most likely to accurately model the score distribution and provide a brief explanation for your choice.

Exam Data:
- Max Score: {{maxScore}}
- Average Score: {{averageScore}}
- Total Students: {{totalStudents}}
- Highest Score: {{highestScore}}
- User's Score: {{myScore}}

Consider the following factors:
- Normal Distribution: Suitable when scores are evenly distributed around the average.
- Skewed Normal Distribution: Use when scores are clustered towards one end (high or low), indicating a skew.
- Extreme Value Distribution: Appropriate when there are many outlying low scores or the highest score is significantly higher than the average, suggesting extreme values.

Output the suggested distribution model and a concise reasoning for your choice.

Example Output:
{
  "suggestedDistribution": "skewed normal",
  "reasoning": "The average score is significantly higher than half of the max score, and the highest score is close to the max score suggesting a negative skew. Skewed normal distribution is most appropriate."
}
`,
});

const suggestOptimalDistributionFlow = ai.defineFlow(
  {
    name: 'suggestOptimalDistributionFlow',
    inputSchema: SuggestOptimalDistributionInputSchema,
    outputSchema: SuggestOptimalDistributionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
