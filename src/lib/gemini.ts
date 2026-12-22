import { GoogleGenerativeAI, Content } from '@google/generative-ai';

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim() || '';
}

function getModelCandidates(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const defaults = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite'];
  return Array.from(new Set([...(configured ? [configured] : []), ...defaults]));
}

function isRetryableModelError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  if (status === 404 || status === 429 || status === 500 || status === 503) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /404|not found|no longer available|503|high demand|overloaded|429|quota/i.test(msg);
}

/**
 * Ensures history conforms to Gemini's alternating user/model turn rules:
 * - starts with a user message
 * - ends with a model message (so the next sendMessage call is valid)
 * - merges consecutive messages with the same role
 */
export function normalizeGeminiHistory(
  messages: Array<{ role: string; content: string }>
): Content[] {
  const normalized: Content[] = [];

  for (const m of messages) {
    const text = m.content?.trim();
    if (!text) continue;
    const role: 'user' | 'model' = m.role === 'user' ? 'user' : 'model';

    if (normalized.length === 0 && role !== 'user') {
      continue;
    }

    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0] = { text: `${(prev.parts[0] as { text: string }).text}\n\n${text}` };
    } else {
      normalized.push({ role, parts: [{ text }] });
    }
  }

  while (normalized.length > 0 && normalized[normalized.length - 1].role !== 'model') {
    normalized.pop();
  }

  return normalized;
}

export async function generateGeminiText(prompt: string): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const candidates = getModelCandidates();
  let lastErr: unknown;

  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      lastErr = err;
      if (!isRetryableModelError(err)) throw err;
    }
  }

  throw lastErr;
}

export async function generateGeminiChat(opts: {
  systemInstruction: string;
  history: Array<{ role: string; content: string }>;
  message: string;
}): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const candidates = getModelCandidates();
  const history = normalizeGeminiHistory(opts.history);
  let lastErr: unknown;

  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: opts.systemInstruction,
      });
      const chat = model.startChat({ history });
      const result = await chat.sendMessage(opts.message);
      return result.response.text();
    } catch (err) {
      lastErr = err;
      if (!isRetryableModelError(err)) throw err;
    }
  }

  throw lastErr;
}
