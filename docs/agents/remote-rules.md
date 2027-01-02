# Working rules for agents on their own machine
- Live papercraft-office match-three game. Native ES modules in dist/, no bundler. After changing dist/ run `node make-worker.mjs`.
- Version 2.7 is live (commit 5bd3bf4). Background: docs/design-study-2027.md, docs/next-plan.md, docs/where-things-live.md. Tuned boards may change only if that is your task.
- Preserve: localStorage key unfolded-save-v1, the recovery journal, schema 2, active boards, purchases, coins, streaks, stars. Old saves load. New save fields need strict validation (dist/transfer.mjs or the module's validator) and, if losable, protection in canAdvance (dist/cloud.mjs).
- Tuned boards (makeLevel for 1-3,000) stay byte-identical. Practice/trial stays isolated. Keep data-cloud="disabled", the manifest identity and the version number.
- Others edit dist/app.mjs at the same time: put logic and markup in modules, keep app.mjs edits small and local. CSS for new things goes in your own file.
- Look: warm papercraft, tactile, native-mobile quality. Reuse tokens and components in desk.css and sheets.css. Player text: plain, short, lightly funny. 44px targets, readable contrast, reduced motion respected. Don't add clutter: Tommy complained of too much being thrown at him by level 39.
- No AI model names in code or commits. Commit messages end with:
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_019NhYc44c5EdtG6TzEWq5Rn
- Report: what you built and decided, save fields, tests with results, anything unfinished or uncertain, 5-8 screenshot paths.
- Web searches and fetches must not contain the player's or owner's name, the game's name or repository.
- Never play the live site with automation hidden; test the local build. Live player statistics must stay real.
- You are on your own machine: no slot script, no worktrees. Work on the branch named in your task, started from the branch it names. Commit small, push only that branch. Never push main, gh-pages or another agent's branch. No pull requests.
- Browser checks: Playwright is preinstalled. Serve dist/ with a tiny http server. A save can be seeded in localStorage key unfolded-save-v1; tools/agent-drive.cjs shows how. Look at real screenshots at 320x568, 393x852, 412x915, dark and light, plus 852x393.
- Tests: run test files several at once, each with a generous time limit (chapter, office, campaign, late and expansion take many minutes).
