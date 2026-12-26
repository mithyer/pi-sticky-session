import assert from "node:assert/strict";
import { test } from "node:test";
import extension from "../src/index.ts";
import { isDirect, withSession } from "../src/name.ts";

const SESSION = "019b0000-1111-7222-8333-444455556666";
const GATEWAY = { api: "anthropic-messages", baseUrl: "https://gateway.example" };

/** The name in a request, or undefined when nothing was added. */
const nameIn = (request: object | undefined) => (request as { metadata?: { user_id?: string } } | undefined)?.metadata?.user_id;

test("withSession: a request to a gateway names its session, always in the same way", () => {
  const payload = { model: "m", messages: [{ role: "user", content: "a" }] };
  const request = withSession(payload, SESSION, GATEWAY);
  // What sub2api looks for (`legacyUserIDRegex`).
  const [, , session] = /^user_([a-fA-F0-9]{64})_account_[a-fA-F0-9-]*_session_([a-fA-F0-9-]{36})$/.exec(nameIn(request)!)!;
  assert.equal(session, SESSION, "the same id as in pi's own header x-session-affinity");
  assert.deepEqual({ ...request, metadata: undefined }, { ...payload, metadata: undefined }, "the rest is as it was");
  assert.equal("metadata" in payload, false, "pi's own request is not changed");
  const later = withSession({ ...payload, messages: [...payload.messages, { role: "user", content: "b" }] }, SESSION, GATEWAY);
  assert.equal(nameIn(later), nameIn(request));
  assert.notEqual(nameIn(withSession(payload, SESSION.replace("6666", "7777"), GATEWAY)), nameIn(request));
});

test("withSession: any other request stays as it is", () => {
  for (const model of [undefined, { ...GATEWAY, api: "openai-responses" }, { ...GATEWAY, baseUrl: "https://api.anthropic.com" }]) {
    assert.equal(withSession({}, SESSION, model), undefined);
  }
  assert.equal(withSession({ metadata: { user_id: "own" } }, SESSION, GATEWAY), undefined);
  assert.equal(withSession({}, "made up", GATEWAY), undefined);
  for (const payload of [undefined, null, "text"]) assert.equal(withSession(payload, SESSION, GATEWAY), undefined);
  for (const metadata of [{}, null]) assert.ok(nameIn(withSession({ metadata }, SESSION, GATEWAY)));
});

test("isDirect: the address decides", () => {
  for (const url of ["https://api.anthropic.com", "https://api.anthropic.com/v1", "https://api.individual.githubcopilot.com"]) assert.equal(isDirect(url), true, url);
  for (const url of ["https://gateway.example/anthropic.com", "https://notanthropic.com", "http://localhost:8080", ""]) assert.equal(isDirect(url), false, url);
});

test("extension: asks for the session at every request", () => {
  const handlers = new Map<string, (event: object, ctx: object) => object | undefined>();
  extension({ on: (event: string, run: any) => handlers.set(event, run) } as any);
  const ask = (session: string) => handlers.get("before_provider_request")!({ payload: {} }, { model: GATEWAY, sessionManager: { getSessionId: () => session } });
  assert.match(nameIn(ask(SESSION))!, /6666$/);
  assert.match(nameIn(ask(SESSION.replace("6666", "7777")))!, /7777$/);
});
