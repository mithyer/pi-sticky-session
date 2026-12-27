// Keeps the refresh of a prompt cache small where the extension billion-context is installed, too.

/** The most tokens of the answer to a refresh: the least that billion-context leaves alone. */
const REFRESH_TOKENS = 201;

/**
 * Keeps the refresh of a cache small. pi repeats the last request for it and asks for one token. billion-context takes up to 200 tokens
 * for a mistake of pi and asks for the most the model can write, so the model writes a whole answer that nobody reads.
 *
 * @param payload - the request as pi built it; it is not changed
 * @param model - the model that is asked
 * @returns a request with a limit that is left alone, or undefined when it is no refresh and stays as it is
 */
// TEST:refresh.test.ts[withSmallRefresh]
export function withSmallRefresh(payload: unknown, model: { api: string } | undefined): object | undefined {
  if (model?.api !== "anthropic-messages" || typeof payload !== "object" || payload === null) return undefined;
  const { max_tokens, tools } = payload as { max_tokens?: unknown; tools?: unknown };
  // Without tools billion-context keeps the one token, which is cheaper.
  return max_tokens === 1 && Array.isArray(tools) && tools.length ? { ...payload, max_tokens: REFRESH_TOKENS } : undefined;
}
