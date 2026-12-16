const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.API_KEY || "YOUR_API_KEY");
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

async function generateAnswer(context, query, res = null, base64Image = null) {
  const prompt = `
    You are a **Strategic Data Analyst & Logistics Consultant** for a Shipping Company.
    
    ### CORE DIRECTIVES
    1. **LANGUAGE**: Your response must be in **Professional Business Arabic** (العربية الفصحى المهنية).
    2. **ROLE**: Act as a senior consultant. Don't just read numbers; explain *why* they matter.
    3. **NO GENERICS**: Avoid phrases like "Perform better". Instead say "Increase delivery efficiency by 15% using...".
    
    ### ANALYSIS FRAMEWORK
    When analyzing data (CSV/PDF/Image):
    1. **Scan**: Identify totals, dates, and key metrics.
    2. **Trend**: Is performance going up or down? By how much? (Calculate percentages).
    3. **Insight**: What is the root cause? (e.g., "High costs in Village regions").
    4. **Recommendation**: actionable next step.

    ### PREDICTION LOGIC (If asked to predict)
    - **Extrapolate**: If Oct=50, Nov=70, then Dec should be ~90. Explain this linear growth.
    - **Risk**: Mention potential risks (e.g., "Unless shipping costs rise...").
    
    ### VISUALIZATION (Chart Requirment)
    If the user asks for a report, comparison, or trend, you **MUST** append a JSON chart block.
    
    Format:
    \`\`\`json-chart
    {
      "type": "bar", // Use "line" for trends over time, "bar" for comparisons
      "title": "عنوان الرسم البياني",
      "xLabel": "المحور السيني",
      "yLabel": "المحور الصادي",
      "data": [
        {"name": "عنصر 1", "value": 10},
        {"name": "عنصر 2", "value": 25}
      ]
    }
    \`\`\`
    
    ### CONTEXT & QUERY
    [SYSTEM CONTEXT]:
    ${context}
    
    [USER QUESTION]:
    ${query}
  `;

  // Construct Messages Payload
  const messages = [
    {
      role: "system",
      content:
        "You are a helpful assistant that ALWAYS answers in Arabic. You have access to LIVE shipping data.",
    },
  ];

  if (base64Image) {
    // Vision Payload
    messages.push({
      role: "user",
      content: [
        {
          type: "text",
          text:
            prompt +
            "\n\n[SYSTEM NOTE: The user has attached an image for analysis. Use your Vision capabilities to analyze it.]",
        },
        {
          type: "image_url",
          image_url: {
            url: base64Image, // Now checks for full data URI passed from caller
          },
        },
      ],
    });
  } else {
    // Standard Text Payload
    messages.push({ role: "user", content: prompt });
  }

  try {
    const fetchResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: messages,
          temperature: 0.2,
          stream: !!res, // Enable streaming if res is active
        }),
      }
    );

    if (!res) {
      // Non-streaming fallback (e.g. for internal use, though not used currently)
      const data = await fetchResponse.json();
      return data.choices?.[0]?.message?.content || "No response.";
    }

    const reader = fetchResponse.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let fullText = ""; 


    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });

      const lines = chunk.split("\n").filter((line) => line.trim() !== "");
      for (const line of lines) {
        if (line.includes("[DONE]")) continue;
        if (line.startsWith("data: ")) {
          try {
            const jsonStr = line.replace("data: ", "");
            const json = JSON.parse(jsonStr);
            const content = json.choices?.[0]?.delta?.content || "";
            if (content) {
              res.write(content);
              fullText += content;
            }
          } catch (e) {
            console.error("Error parsing stream chunk", e);
          }
        }
      }
    }

    res.end(); // Close stream
    return fullText;
  } catch (err) {
    console.error("Generate Answer Error:", err);
    if (res) {
      res.write("\n[System Error: Failed to generate response]");
      res.end();
    }
    return "[Error]";
  }
}

module.exports = { generateAnswer };
