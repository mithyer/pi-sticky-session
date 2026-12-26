# pi-sticky-session

A [pi](https://github.com/earendil-works/pi) extension that keeps a session on one account of a gateway for Claude, so that its prompt
cache is found again.

## Do you need it?

Yes, if pi talks to Claude through [sub2api](https://github.com/Wei-Shaw/sub2api), or a gateway like it, **with several accounts behind it**.

A prompt cache belongs to one account. The gateway keeps a session on its account by the session in `metadata.user_id`, and pi does not
send that field. sub2api then goes by the text of the message that is marked for the cache, which is another one after every line you
type. So your next line may be answered from an account that has nothing cached, and the whole conversation is paid for again.

You do not need it with one account, or when pi asks Anthropic directly.

Measured through such a gateway, 16 sessions at the same time and 72 later calls each: without the extension 8 calls found nothing in the
cache, with it none.

## Install

```sh
pi install git:github.com/mithyer/pi-sticky-session@v0.1.0
```

Then start pi again, or type `/reload`. There is nothing to configure. `pi remove git:github.com/mithyer/pi-sticky-session` takes it away.

## What it does

It adds one field to requests of the kind `anthropic-messages`:

```json
{ "metadata": { "user_id": "user_<hash of the session id>_account__session_<session id>" } }
```

- The session id is the random one pi made. Nothing about you or your computer is in the field.
- Requests to `anthropic.com` and `githubcopilot.com` stay as they are, and so does a `user_id` that is already there.
- It adds no tool, no command and no text to the prompt.

## Good to know

- **pi's own switch:** `compat.sendSessionAffinityHeaders` sends the same session id in the header `x-session-affinity`. sub2api did not
  read that header for Claude in December 2026. Both together do no harm. If your gateway reads the header, use the switch and leave
  this extension out.
- **Limits on sessions:** sub2api can limit how many sessions an account has at a time, and it counts them by this field. With such a
  limit your pi sessions count from now on.
- **Your own session ids:** a session started with `--session-id` and an id that is not a UUID gets no name.
- **Sharing between sessions:** without a name, sessions that begin with the same text could land on the same account and share its
  cache. With a name each, they may not.

## License

MIT
