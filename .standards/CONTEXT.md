# Selected standards context

Read base rules, then applicable policies before edits (including cross-cutting decisions, not just matching paths).
These references are not automatically loaded. Run `node .standards/check.mjs` before handoff; green automated checks do not replace required review or explicit operator/live checks.

| Profile | Read when / scope | Local policy |
|---|---|---|
| analytics-web@1.0.1 | Tier-1 user-side analytics (GA4 with GSC and Bing WMT beside it) for every web property. The repo owns one analytics.plan.json; lint.mjs checks the code against it and track.mjs is the one sink every page calls. Gate:... | [RULES](analytics-web/RULES.md) |
| base@1.0.1 | Gate: node .standards/check.mjs -- run it before pushing; CI runs the same command. (node .standards/check.mjs --locks-only checks only the locks, without running tools.) | [RULES](RULES.md) |
| ci-base@2.0.0 | GitHub Actions pipeline shape for repos on self-hosted, persistent runners. Use it together with gha-base: gha-base runs actionlint, shellcheck and zizmor from pinned binaries; ci-base adds the rules they cannot expre... | [RULES](ci-base/RULES.md) |
| ci-local@1.7.0 | Policy missing in selected release; obtain guidance before affected work. | Missing: `.standards/ci-local/RULES.md` |
| gha-base@1.1.0 | Scope: every file under .github/ (workflows, composite actions, dependabot.yml) and the shell inside run: steps. Pairs with base; any repo. Needs only Node (no Go, Python, npm or shell): .standards/gha-base/tool.mjs d... | [RULES](gha-base/RULES.md) |
| release-local@1.0.0 | Policy missing in selected release; obtain guidance before affected work. | Missing: `.standards/release-local/RULES.md` |
| repo-gate@3.0.0 | The baseline rule every repo the factory works on carries outside sandbox (factory spec section 9): the code host gates, the factory only reads. Two halves: | [RULES](repo-gate/RULES.md) |
| sdlc-docs@1.3.0 | Read before drafting an issue, PR or factory handoff; implementing/reviewing/testing a spec task; changing docs of record; or proposing a scope/architecture decision. | [RULES](sdlc-docs/RULES.md) |
| ts-base@1.0.0 | Stack: plain TypeScript with no UI framework: Node CLIs, libraries, Cloudflare Workers, Apps Script bundles. One linter (ESLint), one formatter (Prettier), one typechecker (tsc --build). For React + Vite use react-ts ... | [RULES](ts-base/RULES.md) |
| ui-kit@1.3.0 | The org UI standard: one token contract and naming scheme shared by every property, each property keeping its own look (its "pack"). Gate: node .standards/ui-kit/lint.mjs, run by node .standards/check.mjs; offline, no... | [RULES](ui-kit/RULES.md) |
