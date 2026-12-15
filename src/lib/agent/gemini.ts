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

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
];

function normalizeConversation(messages: GeminiMessage[]): GeminiMessage[] {
  const out: GeminiMessage[] = [];
  for (const m of messages) {
    const text = m.text.trim();
    if (!text) continue;
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) {
      if (prev.text !== text) {
        prev.text = `${prev.text}\n${text}`;
      }
    } else {
      out.push({ role: m.role, text });
    }
  }
  return out;
}

export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

export async function callGemini(options: GeminiCallOptions): Promise<string> {
  const primary = options.model?.trim() || 'gemini-3.5-flash-lite';
  const candidates = Array.from(new Set([primary, ...FALLBACK_MODELS]));
  const doFetch = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));
  const normalizedMessages = normalizeConversation(options.messages);

  const body = {
    system_instruction: {
      parts: [{ text: options.systemPrompt }],
    },
    contents: normalizedMessages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    })),
    generationConfig: {
      temperature: options.temperature ?? 0.55,
      maxOutputTokens: options.maxOutputTokens ?? 900,
      ...(options.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  let lastError = 'Gemini unavailable';
  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(options.apiKey)}`;
    const res = await doFetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      lastError = `Gemini (${model}) HTTP ${res.status}: ${errText.slice(0, 240)}`;
      // Retry with fallback model on model-not-found, overload, or rate-limit
      if ([404, 429, 500, 502, 503, 504].includes(res.status)) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('')
      .trim();
    if (!text) {
      lastError = `Gemini (${model}) returned an empty response`;
      continue;
    }
    return options.jsonMode ? extractJsonString(text) : text;
  }

  throw new Error(lastError);
}
