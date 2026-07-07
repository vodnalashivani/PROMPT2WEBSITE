import dotenv from "dotenv";
dotenv.config();

import { generateResponse } from "./config/openRouter.js";
import extractJson from "./utils/extractJson.js";

const testManualPrompt = `
{
  "message": "Test website generated",
  "code": "<html><body>Test</body></html>"
}
`;

const testGeneration = async () => {
  try {
    console.log("🧪 Testing API key...");
    console.log("API Key present:", !!process.env.OPENROUTER_API_KEY);

    if (!process.env.OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY not set in .env file");
    }

    console.log("\n📝 Sending test prompt to OpenRouter...");
    const response = await generateResponse(
      `Return this exact JSON: ${testManualPrompt}`,
    );

    console.log("\n📨 Raw response length:", response.length);
    console.log("Response preview:", response.substring(0, 300));

    console.log("\n🔍 Attempting to extract JSON...");
    const parsed = await extractJson(response);

    if (parsed) {
      console.log("✅ SUCCESS! JSON parsed correctly");
      console.log("Parsed object:", JSON.stringify(parsed, null, 2));
    } else {
      console.log("❌ FAILED! Could not parse JSON");
    }
  } catch (error) {
    console.error("❌ Test failed:", error.message);
    console.error("Full error:", error);
  }
};

testGeneration();
