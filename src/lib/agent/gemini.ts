export interface GeminiMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GeminiCallOptions {
  apiKey: string;
  model?: string;
  systemPrompt: string;
  messages: GeminiMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  jsonMode?: boolean;
  fetchImpl?: typeof fetch;
}

export async function callGemini(options: GeminiCallOptions): Promise<string> {
  const model = options.model || 'gemini-2.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(options.apiKey)}`;
  const doFetch = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));

  const body = {
    system_instruction: {
      parts: [{ text: options.systemPrompt }],
    },
    contents: options.messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    })),
    generationConfig: {
      temperature: options.temperature ?? 0.55,
      maxOutputTokens: options.maxOutputTokens ?? 700,
      ...(options.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  const res = await doFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 240)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  if (!text) {
    throw new Error('Gemini returned an empty response');
  }
  return text;
}
