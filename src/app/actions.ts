
"use server";

import { suggestLayoutOptions, type SuggestLayoutOptionsInput } from "@/ai/flows/suggest-layout-options";

export async function getLayoutSuggestions(input: SuggestLayoutOptionsInput) {
  try {
    const result = await suggestLayoutOptions(input);
    return { success: true, suggestions: result.layoutSuggestions };
  } catch (error) {
    console.error("Error suggesting layout options:", error);
    return { success: false, error: "Failed to get layout suggestions." };
  }
}
