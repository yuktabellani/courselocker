# AGENTS.md

Project notes for coding agents are in CLAUDE.md.

## publik API
- Base URL: https://publikhq.com/api/v1 (OpenAI Chat Completions, Responses, Anthropic Messages)
- Models: publik-fast, publik-balanced, publik-smart or a vendor/model name from GET /models; never a bare model name
- Sign in with publik: asked for only when the student opens the AI assistant (Ask AI), not at start-up; Google sign-in alone opens the app. Usage telemetry is sent for students who signed in with publik
- Key: one `pk_` per student from POST /installs (hosted web app), kept server-side in Supabase `publik_users`; never sent to the browser
- App token: PUBLIK_APP_TOKEN in the server environment only (secret for a hosted web app); PUBLIK_INSTALL_SECRET derives install IDs
- 402: show error.message + error.top_up_url only
- Show use: GET /wallet used_percent or prepaid_remaining_percent, never money
- Never print or log a key
- Docs: https://publikhq.com/llms.txt, https://publikhq.com/developers, https://publikhq.com/skills/api.md
