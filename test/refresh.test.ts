import assert from "node:assert/strict";
import { test } from "node:test";
import extension from "../src/index.ts";
import { withSmallRefresh } from "../src/refresh.ts";

const SESSION = "019b0000-1111-7222-8333-444455556666";
const GATEWAY = { api: "anthropic-messages", baseUrl: "https://gateway.example" };
const REFRESH = { max_tokens: 1, tools: [{ name: "read" }], messages: [] };

test("withSmallRefresh: only the one token of a refresh is raised, to the least that billion-context leaves alone", () => {
  assert.deepEqual(withSmallRefresh(REFRESH, GATEWAY), { ...REFRESH, max_tokens: 201 });
  assert.equal(REFRESH.max_tokens, 1, "pi's own request is not changed");
  for (const other of [{ ...REFRESH, max_tokens: 2 }, { ...REFRESH, max_tokens: 32_000 }, { ...REFRESH, tools: [] }, { max_tokens: 1 }, null, "text"]) {
    assert.equal(withSmallRefresh(other, GATEWAY), undefined);
  }
  assert.equal(withSmallRefresh(REFRESH, { api: "openai-completions" }), undefined);
  assert.equal(withSmallRefresh(REFRESH, undefined), undefined);
});

test("extension: a refresh gets its name and its limit, and only the limit where no name is needed", () => {
  const handlers = new Map<string, (event: object, ctx: object) => any>();
  extension({ on: (event: string, run: any) => handlers.set(event, run) } as any);
  const ask = (payload: object, model: object) => handlers.get("before_provider_request")!({ payload }, { model, sessionManager: { getSessionId: () => SESSION } });
  const named = ask(REFRESH, GATEWAY);
  assert.equal(named.max_tokens, 201);
  assert.match(named.metadata.user_id, /6666$/);
  const direct = { ...GATEWAY, baseUrl: "https://api.anthropic.com" };
  assert.deepEqual(ask(REFRESH, direct), { ...REFRESH, max_tokens: 201 });
  assert.equal(ask({ ...REFRESH, max_tokens: 32_000 }, direct), undefined);
});
