// Trim to handle any accidental leading/trailing whitespace in the .env value
const HF_TOKEN = (import.meta.env.VITE_HF_TOKEN || '').trim();
const MODEL_ID = 'mistralai/Mistral-7B-Instruct-v0.2';
const API_URL = `https://api-inference.huggingface.co/models/${MODEL_ID}`;

/**
 * Query Hugging Face Inference API with a system-scoped prompt.
 * The model is restricted to ISS + News context only.
 *
 * @param {string} userMessage - The user's question
 * @param {object} dashboardContext - { issData, newsData, peopleData }
 * @param {Array}  history - Previous messages [{ role, content }]
 * @returns {Promise<string>} The model's reply
 */
export async function queryAI(userMessage, dashboardContext, history = []) {
  if (!HF_TOKEN) {
    throw new Error('Hugging Face token not configured. Add VITE_HF_TOKEN to your .env file.');
  }

  const { issData, newsData, peopleData } = dashboardContext;

  // Build context summary from dashboard state
  const issSummary = issData
    ? `ISS Position: Latitude ${issData.latitude}°, Longitude ${issData.longitude}°. ` +
      `Speed: ${issData.speed ? issData.speed.toFixed(1) + ' km/h' : 'unknown'}. ` +
      `Current region: ${issData.locationName || 'unknown'}.`
    : 'ISS data is not available.';

  const peopleSummary = peopleData
    ? `People in space: ${peopleData.number}. Names: ${
        (peopleData.people || []).map((p) => p.name).join(', ') || 'N/A'
      }.`
    : 'People in space data not available.';

  const newsSummary =
    newsData && newsData.length > 0
      ? `Latest news headlines (${newsData.length} articles loaded):\n` +
        newsData
          .slice(0, 8)
          .map((a, i) => `${i + 1}. [${a.source?.name || 'Unknown'}] "${a.title}"`)
          .join('\n')
      : 'No news articles loaded yet.';

  const systemPrompt = `You are PocketWise AI, a helpful assistant embedded in a space & news dashboard.
STRICT RULE: You MUST only answer questions using the data provided below. Do NOT use any external knowledge, make up facts, or speculate beyond what the data says. If the question cannot be answered from the data, say "I can only answer based on the current dashboard data."

=== CURRENT DASHBOARD DATA ===
${issSummary}
${peopleSummary}

${newsSummary}
=== END OF DASHBOARD DATA ===

Answer the user's question using ONLY the above data. Be concise and helpful.`;

  // Build conversation for Mistral instruction format
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  // Format for Mistral instruct template
  let prompt = '<s>';
  for (const msg of messages) {
    if (msg.role === 'system') {
      prompt += `[INST] ${msg.content}\n`;
    } else if (msg.role === 'user') {
      prompt += `${msg.content} [/INST]`;
    } else if (msg.role === 'assistant') {
      prompt += ` ${msg.content}</s><s>[INST] `;
    }
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 400,
        temperature: 0.3,
        top_p: 0.85,
        do_sample: true,
        return_full_text: false,
        stop: ['</s>', '[INST]'],
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    if (response.status === 503) {
      throw new Error('Model is loading, please try again in ~20 seconds.');
    }
    throw new Error(err?.error || `API error ${response.status}`);
  }

  const data = await response.json();
  const text =
    data?.[0]?.generated_text ||
    data?.generated_text ||
    'Sorry, I could not generate a response.';

  return text.trim();
}
