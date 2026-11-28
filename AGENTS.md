# AGENTS.md

Project notes for coding agents are in CLAUDE.md.

## publik API
- Base URL: https://publikhq.com/api/v1 (OpenAI Chat Completions, Responses, Anthropic Messages)
- Models: publik-fast, publik-balanced, publik-smart or a vendor/model name from GET /models; never a bare model name
- Sign in with publik: the publik module's gate runs at start-up, before the first screen; it also sends usage telemetry
- Key: one `pk_` per student from POST /installs (hosted web app), kept server-side in Supabase `publik_users`; never sent to the browser
- App token: PUBLIK_APP_TOKEN in the server environment only (secret for a hosted web app); PUBLIK_INSTALL_SECRET derives install IDs
- 402: show error.message + error.top_up_url only
- Show use: GET /wallet used_percent or prepaid_remaining_percent, never money
- Never print or log a key
- Docs: https://publikhq.com/llms.txt, https://publikhq.com/developers, https://publikhq.com/skills/api.md
