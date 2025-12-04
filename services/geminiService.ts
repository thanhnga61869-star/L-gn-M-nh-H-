import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CurrencyType, MoneyTextResult } from "../types";

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is missing in process.env");
}

const ai = new GoogleGenAI({ apiKey: apiKey });

const conversionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    formattedNumber: {
      type: Type.STRING,
      description: "The number formatted with commas or dots appropriate for the currency (e.g. 1,000,000).",
    },
    vietnameseText: {
      type: Type.STRING,
      description: "The amount written in Vietnamese words. Do NOT use commas.",
    },
    englishText: {
      type: Type.STRING,
      description: "The amount written in English words. Do NOT use commas.",
    },
  },
  required: ["formattedNumber", "vietnameseText", "englishText"],
};

export const convertAmountToText = async (
  amount: string,
  currency: CurrencyType
): Promise<MoneyTextResult> => {
  const model = "gemini-2.5-flash"; // Using Flash for speed and efficiency

  const prompt = `
    Convert the numeric amount "${amount}" into words for the currency "${currency}".
    
    Rules:
    1. Handle large numbers accurately (billions, trillions).
    2. Format the number string based on standard locale conventions (e.g. 1,000,000).
    3. Ensure the text output includes the full currency name (e.g., "đồng" for VND, "dollars" for USD).
    4. **Vietnamese Formatting**: Use standard reading conventions. **MANDATORY**: Do NOT use commas (,) to separate major magnitude groups. The text must be a continuous sentence without punctuation breaks.
       - Example: "Một tỷ hai trăm triệu ba trăm nghìn đồng"
    5. **English Formatting**: Use standard grammar. Do NOT use commas (,) to separate clauses or numbers. Hyphens (e.g. twenty-one) are allowed.
    6. Do NOT add a trailing period to the sentences in the JSON response.
    7. Capitalize the first letter of the sentences.
    8. Return a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: conversionSchema,
        temperature: 0.1, // Low temperature for deterministic results
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text) as MoneyTextResult;
  } catch (error) {
    console.error("Gemini conversion error:", error);
    throw error;
  }
};