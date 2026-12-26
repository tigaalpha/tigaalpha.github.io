# Studio teaching and model release process

## Automatic, no inference

Piano AI release watch runs on main at 22:17 UTC daily (05:17 in Bangkok the next day). The timestamps in ai-release-catalog.json represent a change in the data, rather than the last successful poll. Check Actions for the last successful poll. The public OpenAI news RSS feed and OpenRouter text model list have different purposes. A ChatGPT announcement may arrive before, after or without API availability.

scripts/ai-release-watch.mjs validates metadata and excludes non-text and specialized routes. Only recent matching entries are retained. Incomplete feeds stop publication. For changes the inspect job runs Studio, learning, reporting, speech, teacher and offline production build checks with read-only repository access. A separate scheduled job stages only the validated JSON, then pushes without force. A race with another push fails safely. Rerunning the next scheduled scan retries the change. A manual workflow run rebuilds and tests without publishing. GitHub Actions runner time and Vercel build usage still apply.

The Admin AI model panel lists proposed text routes and indicative USD prices per million tokens. The existing feature configuration remains authoritative. There is no change to login, TTS or image routing. Release checks exercise application code, not live model compatibility or pedagogical quality.

## Optional human review

1. Record the existing provider and model per feature and check documented availability, endpoint compatibility, data policy and actual unit costs. Do not send real student data to an evaluator.
2. A maintainer can optionally configure a budget-limited OpenRouter key as the TIGA_OPENROUTER_EVAL_KEY Actions secret. Set TIGA_EVAL_BASELINE to a catalogue ID and TIGA_ALLOW_EVAL to true. Run the workflow on main with evaluate enabled and a different candidate ID. Disable the opt-in after the comparison. Default scheduled runs never read the key.
3. scripts/ai-piano-eval.mjs submits eight synthetic prompts together per model. The $0.05 pair preflight estimates 1,500 input and 400 output tokens each. It is not a provider spending limit. The test also checks returned usage and the remaining estimate before a second request. Inspect scores, price, latency and errors. The candidate must answer all eight exactly, cost no more and take at most 115% of baseline and at most 12 seconds to qualify for further review. A single pair is insufficient for promotion.
4. Have a teacher evaluate Thai and multilingual instructions, adaptation after a mistake, privacy and safe advice with unreliable input. Rehearse on a staging route first. Only an administrator can decide to save a different feature model. To roll back restore the previous feature configuration and validate a fresh request after the endpoint cache expires. To pause metadata updates disable Piano AI release watch.
5. Before wider adoption, add a measured canary with a control, compare seven-day unassisted recall and transfer, price per completed session, p95 latency and errors. Canary assignment, automatic rollback and an autonomous rewrite of teaching code are outside this release.
