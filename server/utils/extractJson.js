const extractJson = async (text) => {
  try {
    if (!text) {
      console.warn("⚠️ extractJson: No text provided");
      return null;
    }

    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const firstBrace = cleaned.indexOf("{");
    const closeBrace = cleaned.lastIndexOf("}");

    if (firstBrace === -1 || closeBrace === -1) {
      console.error("❌ extractJson: No JSON braces found in text");
      console.error("Text preview:", cleaned.substring(0, 200));
      return null;
    }

    const jsonString = cleaned.slice(firstBrace, closeBrace + 1);
    console.log("🔍 Attempting to parse JSON, length:", jsonString.length);
    console.log("JSON preview:", jsonString.substring(0, 100));

    const parsed = JSON.parse(jsonString);
    console.log("✅ JSON parsed successfully");
    return parsed;
  } catch (error) {
    console.error("❌ extractJson error:", error.message);
    console.error(
      "Problematic text around first 500 chars:",
      text?.substring(0, 500),
    );
    throw new Error(`JSON parsing failed: ${error.message}`);
  }
};

export default extractJson;
