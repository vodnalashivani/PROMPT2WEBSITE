const openRouterUrl = "https://openrouter.ai/api/v1/chat/completions";
const model = "deepseek/deepseek-chat";

export const generateResponse = async (prompt) => {
  try {
    console.log("🚀 Calling OpenRouter API...");
    console.log("🔑 API Key exists:", !!process.env.OPENROUTER_API_KEY);

    const res = await fetch(openRouterUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "system",
            content:
              "You must return ONLY valid raw JSON. No markdown, no explanations.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: 8000,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error(`❌ OpenRouter API Error (${res.status}):`, err);
      throw new Error(`OpenRouter API error: ${res.status} - ${err}`);
    }

    const data = await res.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error(
        "❌ Invalid API response structure:",
        JSON.stringify(data).substring(0, 200),
      );
      throw new Error("Invalid API response structure from OpenRouter");
    }

    const content = data.choices[0].message.content;

    if (!content) {
      console.error("❌ Empty content from OpenRouter");
      throw new Error("OpenRouter returned empty content");
    }

    console.log("✅ OpenRouter response received");
    console.log(`📤 Content length: ${content.length} characters`);

    return content;
  } catch (error) {
    console.error("❌ generateResponse error:", error.message);
    console.error("❌ Full error details:", error);
    throw error;
  }
};
