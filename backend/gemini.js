// Lightweight gemini adapter for local development
// Exports an async function that returns a JSON-shaped response.

export default async function callGemini(prompt) {
  if (!prompt) {
    throw new Error('No prompt provided to callGemini');
  }

  // If a GEMINI_API_KEY is not set, return a deterministic mock so
  // the backend endpoint always responds during local development.
  if (!process.env.GEMINI_API_KEY) {
    return {
      success: true,
      model: 'local-mock',
      promptReceived: prompt,
      reply: `This is a mock response for prompt: ${prompt}`,
    };
  }

  // Placeholder when a key is present. You can replace this block with
  // a real HTTP call to the Gemini/PaLM or other model provider.
  return {
    success: false,
    error:
      'GEMINI_API_KEY is set but gemini.js does not implement live API calls. Replace gemini.js with real integration.',
  };
}
