import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const CropDoctorInputSchema = z.object({
  // Accept base64 data URI
  image: z.string().min(1, "Image is required"),
});

export type CropDiagnosisResult = {
  diseaseName: string;
  confidence: number;
  cropType: string;
  diagnosis: string;
  recommendation: string;
};

export const diagnoseCrop = createServerFn({ method: "POST" })
  .validator(CropDoctorInputSchema)
  .handler(async ({ data }): Promise<CropDiagnosisResult> => {
    // CSRF Protection
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();
    const apiKey = process.env.GEMINI_API_KEY;

    // 1. Validate the base64 data URI format
    const matches = data.image.match(/^data:(image\/jpeg|image\/png);base64,(.+)$/);
    if (!matches) {
      throw new Error("Invalid image format. Only JPG and PNG are supported.");
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    // 2. Validate file size (under 5 MB)
    const byteSize = (base64Data.length * 3) / 4;
    const maxBytes = 5 * 1024 * 1024; // 5 MB
    if (byteSize > maxBytes) {
      throw new Error("Image size exceeds the 5 MB limit.");
    }

    // 3. Convert to buffer and validate magic bytes
    const buffer = Buffer.from(base64Data, "base64");
    if (mimeType === "image/jpeg") {
      const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
      if (!isJpeg) {
        throw new Error("Invalid JPEG file signature.");
      }
    } else if (mimeType === "image/png") {
      const isPng =
        buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
      if (!isPng) {
        throw new Error("Invalid PNG file signature.");
      }
    }

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Returning unknown crop diagnosis.");
      return getUnknownDiagnosis();
    }
    // 4. Call Gemini multimodal API
    const payload = {
      contents: [
        {
          parts: [
            {
              inlineData: { mimeType, data: base64Data },
            },
            {
              text:
                "Analyze this photo. If it shows a plant or crop leaf, identify the crop, diagnose any diseases, and provide treatment steps. " +
                "If the photo does not show a plant or crop leaf (e.g., it is a photo of jewelry, a person, or a random object), " +
                "set cropType to \"Unknown crop\", diseaseName to \"Not a crop image\", and diagnosis/recommendation to explain that the user " +
                "should upload a clear photo of a plant leaf instead. " +
                "Respond with a single JSON object containing these keys: " +
                '"diseaseName" (string), "confidence" (number between 0 and 1), "cropType" (string), "diagnosis" (string describing the issue), "recommendation" (string summarizing treatment recommendations). ' +
                "Return ONLY the raw JSON object, no markdown blocks, no other text.",
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    };

    let response;
    let responseBody;

    // Try gemini-1.5-flash first (most stable/available)
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        responseBody = await response.json();
      }
    } catch (e) {
      console.warn("Gemini 1.5 Flash diagnosis failed, trying 2.5 Flash...", e);
    }

    // Try gemini-2.5-flash if 1.5 failed
    if (!responseBody) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Gemini API returned status ${response.status}: ${errText}`);
        }
        responseBody = await response.json();
      } catch (err) {
        console.error("Gemini diagnosis failed:", err);
        throw new Error(err instanceof Error ? err.message : "Failed to communicate with Gemini AI service.");
      }
    }

    try {
      const rawText = responseBody.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty diagnosis response");

      let cleanText = rawText.trim();
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanText = jsonMatch[0];
      }

      const result = JSON.parse(cleanText) as CropDiagnosisResult;
      return result;
    } catch (err) {
      console.error("Failed to parse diagnosis JSON:", err);
      throw new Error("AI returned malformed diagnosis data. Please try again.");
    }
  });

function getUnknownDiagnosis(): CropDiagnosisResult {

  return {
    diseaseName: "Not a crop image",
    confidence: 0,
    cropType: "Unknown crop",
    diagnosis: "The system could not identify a valid crop or plant leaf in the uploaded image.",
    recommendation: "Please upload a clear, well-lit photo focusing on a single plant or crop leaf.",
  };
}
