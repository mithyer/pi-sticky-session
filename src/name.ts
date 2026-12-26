// The name of a session that a gateway in front of Claude can read.

import { createHash } from "node:crypto";

/** What has to be known about the model that is asked. */
export interface Target {
  /** The kind of interface, as pi names it. */
  api: string;
  /** Where the requests go. */
  baseUrl: string;
}

/** The session ids of pi. Gateways look for a text of this form, so any other id would not be found in the name. */
const SESSION_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Tells whether requests go straight to a service that needs no name for a session.
 *
 * The address decides, not the name of the provider: `anthropic` can be pointed at a gateway in `models.json`.
 *
 * @param baseUrl - where the requests go
 * @returns whether it is Anthropic itself or GitHub Copilot
 */
// TEST:name.test.ts[isDirect]
export function isDirect(baseUrl: string): boolean {
  if (!URL.canParse(baseUrl)) return false;
  const { hostname } = new URL(baseUrl);
  return ["anthropic.com", "githubcopilot.com"].some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

/**
 * Puts the name of the session into a request.
 *
 * @param payload - the request as pi built it; it is not changed
 * @param session - the id of pi's session
 * @param model - the model that is asked
 * @returns a request with the name, or undefined when it stays as it is
 */
// TEST:name.test.ts[withSession]
export function withSession(payload: unknown, session: string, model: Target | undefined): object | undefined {
  if (model?.api !== "anthropic-messages" || isDirect(model.baseUrl) || !SESSION_ID.test(session)) return undefined;
  if (typeof payload !== "object" || payload === null) return undefined;
  const { metadata } = payload as { metadata?: { user_id?: unknown } | null };
  // Somebody else already named it, for example another extension.
  if (metadata?.user_id !== undefined) return undefined;
  // The first part stands for a device. It is made from the session, so it tells nothing about the computer or the person.
  const device = createHash("sha256").update(session).digest("hex");
  return { ...payload, metadata: { ...metadata, user_id: `user_${device}_account__session_${session}` } };
}
