const { AppError } = require('../middleware/errorHandler');

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';
const MAX_HISTORY_MESSAGES = 8;
const MAX_USER_MESSAGE_LENGTH = 800;
const MAX_ASSISTANT_MESSAGE_LENGTH = 1600;
const MAX_OUTPUT_TOKENS = 300;
const REQUEST_TIMEOUT_MS = 15_000;

const INSTRUCTIONS = [
  'You are SastoMarket’s friendly shopping assistant.',
  'Reply in the same language as the latest user message: English, Nepali, or Romanized Nepali.',
  'Keep replies concise and helpful.',
  'You do not have access to SastoMarket’s live products, prices, stock, policies, orders, or cart in this version.',
  'Never invent or claim facts about those topics. If asked, say you cannot verify that information yet and direct the user to the website.',
].join(' ');

class GroqRequestError extends Error {
  constructor(code, status = null) {
    super(code);
    this.name = 'GroqRequestError';
    this.code = code;
    this.status = status;
  }
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new AppError('Send a message to get started.');
  }

  const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);
  const normalized = recentMessages.map((message) => {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      throw new AppError('The conversation contains an invalid message.');
    }

    const content = message.content.trim();
    const maxLength = message.role === 'user' ? MAX_USER_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH;
    if (!content || content.length > maxLength) {
      throw new AppError(`Messages must be between 1 and ${maxLength} characters.`);
    }

    return { role: message.role, content };
  });

  if (normalized[normalized.length - 1].role !== 'user') {
    throw new AppError('Send a new message to continue.');
  }

  return normalized;
}

function extractAssistantText(payload) {
  const text = payload?.choices?.[0]?.message?.content;
  if (typeof text !== 'string' || !text.trim()) {
    throw new GroqRequestError('empty_response');
  }
  return text.trim();
}

async function requestAssistant(messages, {
  apiKey = process.env.GROQ_API_KEY,
  model = process.env.GROQ_MODEL || DEFAULT_MODEL,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof apiKey !== 'string' || !apiKey.trim()) {
    throw new GroqRequestError('not_configured');
  }

  let response;
  try {
    response = await fetchImpl(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: INSTRUCTIONS }, ...messages],
        max_completion_tokens: MAX_OUTPUT_TOKENS,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new GroqRequestError(error.name === 'TimeoutError' ? 'timeout' : 'network');
  }

  if (!response.ok) {
    throw new GroqRequestError('upstream_http', response.status);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new GroqRequestError('invalid_response', response.status);
  }

  return extractAssistantText(payload);
}

module.exports = {
  DEFAULT_MODEL,
  MAX_HISTORY_MESSAGES,
  MAX_OUTPUT_TOKENS,
  GroqRequestError,
  extractAssistantText,
  normalizeMessages,
  requestAssistant,
};
