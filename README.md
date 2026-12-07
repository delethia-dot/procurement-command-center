# Procurement Agent Command Center

A one-page working tool for the AI-Powered Procurement session. Participants enter a Sourcing Profile
(their pre-work) and use live AI four ways: a prompt, a scheduled task, a workflow and a team of agents.

## What is on the page

| Tab | What it shows |
|---|---|
| Overview | The two questions, the four ways to use AI and the procurement process map |
| Rung 1, Prompt | Four detailed prompts, filled in with the participant's profile. Run live or copy. |
| Rung 2, Scheduled task | The weekly supplier intelligence prompt on a schedule. Run this week's scan, then next week's, and see what changed. |
| Rung 3, Workflow | The same prompts in a fixed order. Each step receives the earlier steps' work. |
| Rung 4, Agents | Five named agents: a handoff map, the work in order (vendors sourced, then evaluated), a human checkpoint, the two closing answers and a conversation box. |
| Inclusion | A live barrier review, a worked barrier board, the two ways a small business takes part and a participation funnel |
| Agent Studio | Each agent's instructions with the participant's answers highlighted, plus its design canvas |
| Scorecard | Weight controls and a fixed scoring formula on six fictional suppliers |
| Governance | The rules every agent follows, nine tests and a risk register |
| Toolkit | 24 templates to copy, or one download of everything |

The bar above the tabs is the guided workshop: ten timed steps with Back and Next, and a presentation view that hides the profile panel.

## Files

| File | What it does |
|---|---|
| `public/index.html` | The page |
| `public/agents.js` | Everything the AI is told: agent names and instructions, prompts, rules, example profiles, tests, risk register and scoring logic. Change wording and agent names here. |
| `netlify/edge-functions/agent.js` | Sends one request to Claude and streams the answer to the page |
| `netlify.toml` | Tells Netlify to publish the `public` folder |

## Put it online (GitHub + Netlify)

1. Create a GitHub repository and add everything in this folder.
2. In Netlify, add a new project from that repository. No build command. Publish folder: `public`.
3. Add these environment variables with the **Functions** scope:
   - `ANTHROPIC_API_KEY`: your Claude API key
   - `ACCESS_CODE`: the code participants type on the page
   - `ANTHROPIC_MODEL` (optional): defaults to `claude-sonnet-5-5`
4. Redeploy so the function picks up the variables.

## Before the session

1. Turn on web search for your API account. The supplier search needs it.
2. Check your requests-per-minute limit and set a spend limit for the day.
3. Open the site, enter the access code and run each tab on Example 1, then Example 2.
4. Read what the agents wrote. Their suppliers are leads to verify.
5. After the session, change `ACCESS_CODE` and redeploy.
