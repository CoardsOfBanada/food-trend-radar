// api/trends.js
// This is a Vercel Serverless Function.
// It runs on the SERVER, so your Anthropic API key stays secret
// and is never exposed to people using the dashboard.

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured on server. Please add ANTHROPIC_API_KEY to your Vercel environment variables." });
  }

  const { focus, today } = req.body;

  const prompt = `You are a senior food trend intelligence analyst. Today is ${today}. Search the web and identify the latest food and drink trends related to: "${focus}".

Return ONLY a valid JSON array (no markdown, no code fences, no preamble). Include 8-10 trend objects. Each object MUST have exactly these fields:
- title: string — punchy trend name
- category: one of "ingredients"|"cuisine"|"technique"|"drinks"|"dietary"
- summary: string — 2-3 sentences: what it is, why it's gaining traction, who's driving it
- heat: integer 1-5 (5=peak viral, 1=slow-burn emerging)
- longevity: "long-term"|"short-term"
- longevityReason: string — 1-2 sentences explaining the longevity assessment
- countries: array of 1-4 from ["USA","UK","Australia","Japan","South Korea","Italy","Mexico","India","Germany","Netherlands","Belgium","Austria"]
- platforms: array of 1-4 from ["TikTok","Instagram","YouTube","Pinterest","Reddit","Food Blogs","Google Trends","Twitter"]
- tags: array of 1-3 from ["Menu Add","Product Opportunity","Trending Now","Rising","Viral","Seasonal"]
- menuAngle: string — one specific actionable dish or recipe concept
- productAngle: string — one specific product or marketplace item to sell
- links: array of 2-3 objects: {title:string, url:string, source:string, emoji:string} — real article/video URLs

Be commercially specific, globally diverse. Mix viral social trends with emerging ingredients, technique shifts, and dietary movements.`;

  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 5000,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      return res.status(502).json({ error: `Anthropic API error: ${anthropicRes.status} — ${errText}` });
    }

    const data = await anthropicRes.json();
    const fullText = (data.content || [])
      .map(b => (b.type === "text" ? b.text : ""))
      .filter(Boolean)
      .join("\n");

    // Extract the JSON array from the response
    let trends = null;
    let depth = 0, start = -1, inString = false, escape = false;
    for (let i = 0; i < fullText.length; i++) {
      const ch = fullText[i];
      if (escape) { escape = false; continue; }
      if (ch === "\\" && inString) { escape = true; continue; }
      if (ch === '"') { inString = !inString; continue; }
      if (inString) continue;
      if (ch === "[") { if (depth === 0) start = i; depth++; }
      else if (ch === "]") {
        depth--;
        if (depth === 0 && start !== -1) {
          try { trends = JSON.parse(fullText.slice(start, i + 1)); break; } catch (e) { start = -1; }
        }
      }
    }

    if (!trends) {
      return res.status(422).json({ error: "Could not parse trends from AI response. Please try again." });
    }

    return res.status(200).json({ trends });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error." });
  }
}
