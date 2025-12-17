/**
 * Universal utility to extract and parse JSON objects from raw LLM responses.
 * Sanitizes reasoning models' <think> tags, strips markdown wrappers,
 * and extracts the outermost object boundaries to prevent SyntaxErrors.
 */
export function extractJSONFromLLMResponse(rawText: string): Record<string, unknown> {
  if (!rawText) {
    throw new Error('LLM response content is empty.');
  }

  // 1. Strip Think Tags
  // Removes <think>...</think> blocks including the tags, supporting multiline reasoning.
  let sanitized = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // 2. Strip Markdown Blocks
  // Handles ```json ... ``` or ``` ... ``` code block wrappers.
  sanitized = sanitized.replace(/```(?:json)?([\s\S]*?)```/gi, '$1').trim();

  // 3. Extract Object Boundaries
  // Locates the outermost opening and closing curly braces.
  const firstBrace = sanitized.indexOf('{');
  const lastBrace = sanitized.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new Error('No JSON object found in response.');
  }

  const jsonSubstring = sanitized.substring(firstBrace, lastBrace + 1).trim();

  // 4. Parse
  try {
    return JSON.parse(jsonSubstring) as Record<string, unknown>;
  } catch (err) {
    // 5. Fallback - attach original error cause
    throw new Error(`Failed to parse sanitized LLM response. Sanitized string: "${jsonSubstring}". Original error: ${err}`, { cause: err });
  }
}
