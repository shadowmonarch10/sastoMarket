const {
  normalizeMessages,
  requestAssistant,
  GroqRequestError,
} = require('../services/assistantService');

const FRIENDLY_UNAVAILABLE_MESSAGE = 'The shopping assistant is temporarily unavailable. Please try again shortly.';
const FRIENDLY_SETUP_MESSAGE = 'The shopping assistant is still being set up. Please try again later.';

async function chat(req, res, next) {
  let messages;
  try {
    messages = normalizeMessages(req.body?.messages);
  } catch (err) {
    return next(err);
  }

  try {
    const reply = await requestAssistant(messages);
    return res.json({ reply });
  } catch (err) {
    if (!(err instanceof GroqRequestError)) {
      return next(err);
    }

    console.error('[assistant] Groq request failed', { code: err.code, status: err.status });
    const message = err.code === 'not_configured'
      ? FRIENDLY_SETUP_MESSAGE
      : FRIENDLY_UNAVAILABLE_MESSAGE;
    return res.status(503).json({ message });
  }
}

module.exports = { chat };
