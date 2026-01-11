"use server";

import { suggestOptimalDistribution, type SuggestOptimalDistributionInput, type SuggestOptimalDistributionOutput } from "@/ai/flows/suggest-optimal-distribution";

export async function getAiSuggestion(
  input: SuggestOptimalDistributionInput
): Promise<{ data: SuggestOptimalDistributionOutput | null; error: string | null }> {
  try {
    const result = await suggestOptimalDistribution(input);
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to get AI suggestion: ${errorMessage}` };
  }
}
