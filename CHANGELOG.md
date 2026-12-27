# Changelog

## [0.2.0]

- Keeps pi's refresh of the prompt cache small when billion-context is installed, too: it asks for 201 tokens instead of one, which
  billion-context would raise to the most the model can write.

## [0.1.0]

- Names pi's session in `metadata.user_id` of requests to gateways for Claude.
