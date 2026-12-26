// The extension: names pi's session in every request to a gateway for Claude.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { withSession } from "./name.ts";

/**
 * What pi calls when it loads the extension.
 *
 * @param pi - what pi gives an extension
 */
// TEST:name.test.ts[extension]
export default function stickySession(pi: ExtensionAPI): void {
  // The session is asked for each time, because `/new`, `/resume` and `/fork` change it.
  pi.on("before_provider_request", (event, ctx) => withSession(event.payload, ctx.sessionManager.getSessionId(), ctx.model));
}
