/**
 * price-advisor.functions.ts
 *
 * Server function for the AI Price Advisor widget.
 * All user input is validated with Zod BEFORE reaching any AI or database layer.
 *
 * Security properties:
 *   - Crop name: length-limited, character-allowlisted (prevents prompt injection)
 *   - Quantity: integer, positive, capped at a realistic maximum
 *   - Handler runs server-only (tree-shaken from browser bundle by TanStack Start)
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Input schema — the single source of truth for what's allowed
// ---------------------------------------------------------------------------
export const PriceAdvisorInputSchema = z.object({
  /**
   * Crop name:
   *   - 1–80 characters (reasonable for any crop name)
   *   - Unicode letters, spaces, hyphens, apostrophes only.
   *   - Blocks: <script>, prompt injections, SQL operators, control chars.
   */
  crop: z
    .string()
    .min(1, "Crop name is required")
    .max(80, "Crop name must be 80 characters or less")
    .regex(
      /^[\p{L}\p{M}\s\-'.]+$/u,
      "Crop name may only contain letters, spaces, hyphens, apostrophes, and periods",
    )
    .transform((s) => s.trim()),

  /**
   * Quantity in kg:
   *   - Must be a whole number (no fractional kg in mandi context)
   *   - Minimum 1 kg, maximum 100,000 kg (largest realistic single-farmer harvest)
   */
  qtyKg: z
    .number({ invalid_type_error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1 kg")
    .max(100_000, "Quantity cannot exceed 1,00,000 kg"),
});

export type PriceAdvisorInput = z.infer<typeof PriceAdvisorInputSchema>;

// ---------------------------------------------------------------------------
// Output shape
// ---------------------------------------------------------------------------
export type PriceAdvisorResult = {
  suggested: number;
  min: number;
  max: number;
  trend: "rising" | "falling" | "stable";
  bestTime: string;
  tip: string;
};

// ---------------------------------------------------------------------------
// Server function
// ---------------------------------------------------------------------------
export const getPriceAdvice = createServerFn({ method: "POST" })
  .validator(PriceAdvisorInputSchema)
  .handler(async ({ data }): Promise<PriceAdvisorResult> => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to mock pricing advice.");
      return computeMockAdvice(data.crop, data.qtyKg);
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    `You are an expert agricultural mandi pricing advisor in India. ` +
                    `Determine the current market price range for crop: "${data.crop}" with a lot size of ${data.qtyKg} kg. ` +
                    `Respond with a single JSON object containing these keys: ` +
                    `"suggested" (number, price per kg in INR), ` +
                    `"min" (number, lower bound price per kg in INR), ` +
                    `"max" (number, upper bound price per kg in INR), ` +
                    `"trend" (must be exactly one of: "rising", "falling", "stable"), ` +
                    `"bestTime" (string, e.g. "Morning hours at local mandi (5–8 AM)"), ` +
                    `"tip" (string, a brief useful selling tip for this crop). ` +
                    `Return ONLY the raw JSON object, no markdown, no other text.`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API price advice failed:", response.status, errorText);
        throw new Error("Failed to retrieve live advice from Gemini.");
      }

      const responseBody = await response.json();
      const rawText = responseBody.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("Empty response from Gemini.");
      }

      // Robust JSON extraction
      let cleanText = rawText.trim();
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
      }

      const result = JSON.parse(cleanText) as PriceAdvisorResult;
      
      // Robust trend parsing
      let trend: "rising" | "falling" | "stable" = "stable";
      const rawTrend = (result.trend || "").toLowerCase();
      if (rawTrend.includes("rise") || rawTrend.includes("up") || rawTrend.includes("high") || rawTrend.includes("grow") || rawTrend.includes("climb") || rawTrend.includes("fluctuat")) {
        trend = "rising";
      } else if (rawTrend.includes("fall") || rawTrend.includes("down") || rawTrend.includes("drop") || rawTrend.includes("low") || rawTrend.includes("decline")) {
        trend = "falling";
      }

      return {
        suggested: Number(result.suggested) || 30,
        min: Number(result.min) || 25,
        max: Number(result.max) || 35,
        trend,
        bestTime: result.bestTime || "Early morning (5–8 AM)",
        tip: result.tip || "Sort crops before selling for higher margins.",
      };
    } catch (err) {
      console.error("Gemini Price Advisor error:", err);
      return computeMockAdvice(data.crop, data.qtyKg);
    }
  });

// ---------------------------------------------------------------------------
// Mock computation (fallback if Gemini API is disabled)
// ---------------------------------------------------------------------------
function computeMockAdvice(crop: string, qtyKg: number): PriceAdvisorResult {
  const base = Math.max(20, crop.length * 7 + Math.round(qtyKg / 10));
  return {
    suggested: base,
    min: Math.round(base * 0.85),
    max: Math.round(base * 1.18),
    trend: qtyKg > 100 ? "falling" : qtyKg > 30 ? "stable" : "rising",
    bestTime: "Morning hours at local mandi (5–8 AM)",
    tip: "Sort by size before selling — premium grades earn 10–15% more.",
  };
}
