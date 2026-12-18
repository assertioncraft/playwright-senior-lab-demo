# Playwright Senior Prep – Live Coding Lab

This package contains the Live Coding Lab from the course: a local **Sandbox App**, the
**exercise** files you edit, the reference **solutions** and a **grader** that checks your code.

## Requirements

- **Node.js 22, 24 or 26** (the versions Playwright 1.65 supports; it no longer tests on Node.js 20).
- npm (installed with Node.js)

## Setup

```bash
npm install
npx playwright install --with-deps chromium
```

## Commands

| Command | What it does |
|---|---|
| `npm run lab:app` | Starts the Sandbox App at http://127.0.0.1:4173 (open it to explore the pages). |
| `npm run lab:exercises` | Runs your exercise files (`tests/exercises/`) against the Sandbox App. |
| `npm run lab:solutions` | Runs the reference solutions (`tests/solutions/`). |
| `npm run lab:ui` | Opens Playwright UI Mode for the exercises. |
| `npm run lab:grade` | Static check of your exercise files against the task rules. Add `-- --run` to also run Playwright. |
| `npm run lab:grade:solutions` | The same check for the reference solutions. |

The Playwright commands start the Sandbox App automatically (`webServer` in `playwright.config.ts`),
so you do not need to run `lab:app` first. To run a single task, add its file name, for example:

```bash
npm run lab:exercises -- 04-network-mocking
```

## Structure

```
lab/server.ts            Sandbox App (Express, port 4173)
tests/exercises/         Files you edit – one per task
tests/solutions/         Reference solutions
tests/demos/             Extra demo specs
scripts/run-lab.ts       Runs exercises or solutions
scripts/grade-lab.ts     Grader (uses content/codingChallenges.ts and src/data/labTasks.ts)
playwright.config.ts     Playwright config for the lab (same as playwright.lab.config.ts)
```

## Troubleshooting

- **Port 4173 is busy:** stop the other process, or close a previous `npm run lab:app`.
- **`browserType.launch: Executable doesn't exist`:** run `npx playwright install chromium`.
