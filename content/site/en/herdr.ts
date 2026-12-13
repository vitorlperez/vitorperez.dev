import type { HerdrCasePage } from "../types";

/**
 * Herdr case, own page (/en/herdr). Pipeline v5-A1. Same shape as ../pt/herdr.ts.
 * Facts only from docs/pesquisa/perfil.md ("Herdr + harness multiagente — fatos novos (2026-12-13)").
 * The `practice` and `setup` blocks come from workflow.herdrCase and workflow.setup, with the v5 corrections.
 */
const page: HerdrCasePage = {
  meta: {
    title: "Herdr, tuned for multi-agent work · Vitor Perez",
    description:
      "Configuration and harness on top of Herdr, third-party open source: pilot, roles, mandatory review, numbers as of 2026-12-13 and two harnesses side by side.",
  },
  back: "← AI workflow",
  title: "Herdr, tuned for multi-agent work",
  lead: "How I turned a local install of Herdr, an open source terminal orchestrator for AI agents, into a workspace with a pilot, roles and mandatory review.",
  authorship: {
    label: "About authorship",
    text: "Herdr is a third-party open source project. I did not clone or change its source code: the app, the interface and the command line (`hc`, `herdr-app`) are the official distribution. My work is the “vibe” theme and everything that comes with it, such as the clean chat and `hh`, plus the configuration and the harness on top: the set of roles, rules and commands that organizes the agents.",
  },
  dataline: {
    asOf: "Numbers as of 2026-12-13",
    links: [
      { label: "Official Herdr", href: "https://herdr.dev" },
      { label: "My harness on GitHub", href: "https://github.com/vitorlperez/herdr-harness" },
    ],
  },
  toc: {
    label: "In this case",
    items: [
      { id: "problema", label: "Problem" },
      { id: "fluxo-case", label: "Flow" },
      { id: "construido", label: "What I built" },
      { id: "dois-harnesses", label: "Two harnesses" },
      { id: "numeros", label: "Numbers" },
      { id: "aprendizados", label: "Lessons" },
      { id: "estado", label: "Status and gaps" },
      { id: "stack", label: "What it is made of" },
      { id: "fluxo-caso", label: "This site" },
      { id: "setup", label: "Copy my setup" },
    ],
  },
  problem: {
    id: "problema",
    title: "The problem",
    body: "With several AI agents working in parallel, the bottleneck stops being writing code and becomes coordination: who does what, with which model, who checks it, where each task stands. The default install had a sidebar with five generic tabs, raw terminals, and no process against an agent that says “done” without proof. I wanted three things.",
    wants: [
      { term: "The right role", detail: "Each activity goes to the right role and model, not to the most expensive one by default." },
      { term: "Nothing without proof", detail: "Nothing is accepted without adversarial review and evidence." },
      { term: "One interface", detail: "The screen shows what matters: agents, mission, status and code or diff." },
    ],
  },
  flow: {
    id: "fluxo-case",
    title: "How a request moves",
    lead: "The pilot coordinates. Each worker, an agent that receives a task, does one part.",
    figureLabel: "Flow of an interface change: from the request to the result with proof.",
    nodes: {
      user: "User",
      pilot: "Pilot",
      scout: "scout: map",
      designer: "designer-ref: spec",
      builder: "ui-builder / herdr-dev",
      reviewer: "adversarial reviewer",
    },
    edges: [
      { from: "user", to: "pilot", label: "mission" },
      { from: "pilot", to: "scout", label: "briefing" },
      { from: "scout", to: "designer" },
      { from: "designer", to: "user", label: "spec" },
      { from: "user", to: "builder", label: "approves" },
      { from: "builder", to: "reviewer", label: "diff + tests" },
      { from: "reviewer", to: "builder", label: "findings" },
      { from: "reviewer", to: "pilot", label: "APPROVED" },
      { from: "pilot", to: "user", label: "result + proof" },
    ],
    steps: [
      "I give the mission to the pilot.",
      "The pilot sends the briefing to the scout, which maps the code.",
      "The designer-ref writes the spec from the map.",
      "The spec comes back to me.",
      "I approve, and the ui-builder (or the herdr-dev) implements it.",
      "The result goes to the adversarial reviewer, with the diff and the tests.",
      "The reviewer sends findings back to the implementer, until none are left.",
      "With the APPROVED verdict, the pilot receives the result.",
      "The pilot hands me the result with the proof.",
    ],
    after:
      "Each worker delivers with a single command, `hh done`: it writes the report and notifies the pilot, which never polls in a loop. An interface change always follows the same order: map, spec approved by me, implement, review, and I check it in the app.",
  },
  built: {
    id: "construido",
    title: "What I built on top",
    lead: "Nine pieces: the interface ones use the extension points Herdr itself offers, and the rest comes from `hh`, an external script of mine.",
    items: [
      { term: "Roles", detail: "13 roles declared in JSON, each with provider, model, effort level, read-only permission, skills and when to use it." },
      { term: "A pilot that does not execute", detail: "It names the mission, splits the work, delegates with a fixed briefing (goal, surface, limit, definition of done, format) and accepts only evidence." },
      { term: "Adversarial review", detail: "Every piece of work goes through a reviewer other than its author. Review is incremental: only the new diff and the open findings. A dated backup comes before every change." },
      { term: "Lanes", detail: "A lane is a task with its own Space (a Herdr workspace), worktree (an isolated copy of the repository) and branch, in six stages with colors in the app. The plan is locked by hash and only I approve it, with a button. Push and PR only with my authorization." },
      { term: "Clean chat", detail: "A chat view over the pilot's terminal, with image and document attachments, links that do not execute on click, stop in two clicks, and refusal of attachments that look like secrets." },
      { term: "Lean interface", detail: "A crew column with agents, mission, status and context use, and a dot per Space: red needs me, yellow is running, blue finished and I have not seen it." },
      { term: "Tabbed viewer", detail: "Markdown with Mermaid, highlighted code, search, an editable CSV table and editing protected against overwriting what an agent wrote." },
      { term: "Alerts", detail: "Different sounds for done and stuck, with volume lowered by about 10 dB, and automatic notes to the pilot when a worker delivers." },
      { term: "Context savings", detail: "Smaller screenshots, archived rounds, incremental review and a pilot renewal, with handoff, once context passes about 150k." },
    ],
    crewLink: "See the crew column in the 3:16 pm screenshot",
    shots: {
      conversa: {
        alt: "The pilot's clean chat in Herdr: a question asked in the terminal, the “conversation compacted” message, the send and the reply.",
        caption: "Clean chat: a chat view over the pilot's terminal.",
      },
      esteira: {
        alt: "A lane panel with the six colored stages, from understand to ready for PR, the “2 stopped” notice and the lane's files.",
        caption: "A loaded lane: the six stages and the files.",
      },
      esteiraPlano: {
        alt: "A lane panel at the plan stage, with three stopped workers (pilot, explore and plan) and a five-file diff.",
        caption: "Plan stage: the pilot writes the plan and stops until I approve.",
      },
      visualizador: {
        alt: "Tabbed viewer showing a document with Mermaid diagrams, sequence and flow, already rendered.",
        caption: "The viewer renders Mermaid inside the document.",
      },
    },
  },
  harnesses: {
    id: "dois-harnesses",
    title: "One skeleton, two harnesses",
    lead: "I use the same skeleton in two places: the Herdr Space, where I configure the tool itself, and REINO® Platform, REINO®'s product monorepo. What changes is the kind of work.",
    caption: "Comparison between the Herdr Space harness and the REINO® Platform harness, measured on 2026-12-13.",
    head: { aspect: "Aspect", space: "Herdr Space", platform: "REINO® Platform" },
    sameLabel: "Same in both",
    rows: [
      { aspect: "Pilot", same: "Does not write code and accepts work only with evidence." },
      { aspect: "Cost", same: "Opens the cheapest role that solves it." },
      { aspect: "Delivery", same: "Each worker delivers with `hh done`." },
      { aspect: "Plan", same: "Only a person approves it, with a button." },
      { aspect: "Reviewer", same: "Always someone other than the author." },
      { aspect: "Tests", same: "Test swarm: browser testers and edge-case hunters, one finding per file." },
      { aspect: "The repository", space: "The tool's own interface, with JS and JSON mods.", platform: "Product monorepo: customer portal, admin panel, mobile app and services." },
      { aspect: "Roles", space: "13: scout, runner, reviewer, designer-ref, ui-builder, architect, herdr-dev…", platform: "21: produto-spec, ux-revisor, planejador, dev-web, dev-rai, dev-mobile, dev-db, qa-testes, avaliador-rai, revisores, testador-web, cacador-borda, cacador-grok…" },
      { aspect: "Models", space: "Claude, in three tiers per role.", platform: "Haiku, Sonnet or Opus per role, plus Grok 4.7 on Cursor CLI as a hunter from another model family. Cursor is also the fallback for the runner and the writer." },
      { aspect: "Stages", space: "Six, from understand to ready for PR.", platform: "Six, with a human test between test and ready for PR." },
      { aspect: "Review", space: "Incremental.", platform: "Proportional to risk, with 1, 2 or 3 reviewers, plus an independent pre-PR review in an isolated worktree." },
      { aspect: "Security", space: "—", platform: "Seven security-review triggers, among them login, database, payments, personal data and the AI assistant's tools." },
      { aspect: "Throughput", space: "—", platform: "At most 3 implementation lanes at once, with automatic checkpoint." },
      { aspect: "Governance", space: "Push and PR only with my authorization.", platform: "Push, PR, merge, deploy and app store builds only with a human OK. Paid evals with an OK per round. Real assistant tests, no mocked model, and nothing writes to the production database." },
    ],
    why: {
      title: "Why it changes",
      body: [
        "The harness follows the kind of work and the risk of the repository. In a tool for my own use, the risk is the interface, so there is an approved visual spec and design roles.",
        "In a financial product with an AI assistant (R.A.I., from REINO®), a database and an app store app, the risk is data, money and security. So there is a product spec, a database with a strong reviewer, security triggers and a human OK for every release.",
      ],
    },
    footnote:
      "The public herdr-harness repository ships 8 roles. It is the starting point: each repository gets its own.",
    rails: {
      title: "The stages of a lane",
      lock: "only I approve",
      space: {
        name: "Herdr Space",
        stages: [
          { label: "understand" },
          { label: "plan", lock: true },
          { label: "implement" },
          { label: "review" },
          { label: "test" },
          { label: "ready for PR" },
        ],
      },
      platform: {
        name: "REINO® Platform",
        stages: [
          { label: "understand" },
          { label: "plan", lock: true },
          { label: "implement" },
          { label: "review" },
          { label: "test" },
          { label: "human test", human: true },
          { label: "ready for PR" },
        ],
      },
    },
  },
  numbers: {
    id: "numeros",
    title: "Numbers",
    asOf: "Measured up to 2026-12-13",
    space: {
      title: "Herdr Space",
      items: [
        { value: "222", label: "delivery reports: 28 mappings, 26 specs, 44 implementations and 61 reviews" },
        { value: "32", label: "“APPROVED” entries in the mission log" },
        { value: "3 to 7", label: "review rounds to close several pieces; the CSV table closed on round 7" },
        { value: "97%", label: "of consumption was cache rereading; implementers accounted for 59%" },
        { value: "53k → 42k", label: "minimum context of each worker, after the trimming" },
        { value: "197 → 20", label: "git status calls in 30 s; scanning shells from 6 to 0; checks on hidden tabs from 16 a minute to 0" },
        { value: "+31,603/−3,527", label: "was the diff shown on lanes, against +787/−46 on the real PR; fixed" },
        { value: "~45k", label: "files moved out of iCloud; git status under 0.4 s" },
      ],
      tests: {
        label: "Clean chat tests",
        steps: [144, 173, 197, 224, 279, 323],
        caption: "323 tests: 322 pass, 1 is skipped, 0 fail.",
      },
    },
    platform: {
      title: "REINO® Platform",
      items: [
        { value: "20", label: "registered lanes: 7 open and 13 closed" },
        { value: "4", label: "of the 7 open are in human testing; 1 is implementing, 1 ready for PR and 1 in early testing" },
        { value: "21", label: "configured roles" },
      ],
      note: "Recent deliveries include improvements to R.A.I., REINO®'s AI assistant, in the portal and the app, all with tests and independent review.",
    },
  },
  learned: {
    id: "aprendizados",
    title: "What I learned",
    items: [
      { term: "The pilot that does not execute is the one that scales", detail: "The pilot's context is the most expensive resource. When it only decides and checks, the mission holds up through dozens of deliveries." },
      { term: "“Done” is a claim", detail: "A worker's summary is only for triage. Acceptance comes from a separate verdict, from file:line and from a command with an exit code." },
      { term: "Spec before code", detail: "Approving the spec cut visual rework. Almost every reopened bug came from real use, not from the spec." },
      { term: "Measure before optimizing", detail: "The context savings and the performance gain came from measurements, not from intuition." },
      { term: "You can customize without a fork", detail: "Herdr's own extension points and an external script were enough, as long as the app's mods are never edited in place and every change has a backup." },
      { term: "The environment is code too", detail: "Cloud sync caused bugs that looked like the app's." },
    ],
    quote: "Assume it is wrong until the code proves otherwise.",
  },
  state: {
    id: "estado",
    title: "Where it stands and what is missing",
    done: {
      label: "Done and approved",
      items: [
        "Lean bar, provider icons and status dots",
        "Tabbed viewer, with search and editing",
        "Lanes with a plan gate and safe deletion",
        "Clean chat v1.2, with document attachments",
        "Alerts, context savings and the move out of iCloud",
      ],
    },
    pending: {
      label: "Pending",
      items: [
        "Manual validation of several items in the real app (clicks, dragging, light theme)",
        "End-to-end test of a lane with a real pilot",
        "Keyboard shortcuts, role and mission labels, and the agents' visual identity",
      ],
    },
    paused: {
      label: "Paused by my own decision",
      items: ["The integration with external bots to manage Spaces: it stayed at the mapping stage."],
    },
  },
  stack: {
    id: "stack",
    title: "What it is made of",
    external: {
      label: "Third-party",
      items: [
        { term: "Herdr", detail: "Open source. Native UI in GPUI, JS mods via gpui-kit, JSON layouts and themes, the `hc` and `herdr-app` CLI." },
        { term: "Claude Code", detail: "The agents, with three model tiers." },
        { term: "Tools", detail: "git worktrees, ffmpeg (sounds), mermaid-cli (diagrams) and Node (mod tests)." },
      ],
    },
    mine: {
      label: "Mine",
      items: [
        { term: "hh", detail: "Harness script in Python: roles, spawn, lanes, plan gate, `done`, `shot` and pilot renewal." },
        { term: "Roles and skills", detail: "The roles and the pilot, test swarm and review skills." },
        { term: "Vibe theme", detail: "The “vibe” theme and everything that comes with it, such as the clean chat and `hh`." },
      ],
    },
  },
  practice: {
    "id": "fluxo-caso",
    "title": "In practice: this site",
    "lead": "Version 2 of this site went through this flow. Across 7 workstreams, review rejected work 5 times before approving it.",
    "shots": {
      "pilot": {
        "name": "3:16 pm screenshot",
        "caption": "3:16 pm: I ask the pilot for this case (left). On the right, 3 agents working and 1 done. Cost so far: US$ 12.",
        "alt": "Herdr screenshot, in Portuguese: on the left, my conversation with the pilot in Claude Code; on the right, the mission and the crew with piloto, verificar-deploy-vercel, v1-fundacao-cor-ui and dirigir-v2-cor-foto-texto."
      },
      "crew": {
        "name": "8:16 pm screenshot",
        "caption": "8:16 pm: build closed, 2 agents still working. Cost: US$ 17.",
        "alt": "Herdr crew panel at 8:16 pm, in Portuguese: piloto and v2c-trocar-foto-blazer working; crew at 46M tokens and US$ 17."
      },
      "openFull": "View full size"
    },
    "review": {
      "title": "A close look at one rejection",
      "lead": "The Arquivio demo took 3 rounds of the visual reviewer.",
      "rounds": [
        {
          "label": "Round 1",
          "approved": false,
          "verdict": "Failed",
          "text": "The demo header overlapped between 768 and 1024 px wide."
        },
        {
          "label": "Round 2",
          "approved": false,
          "verdict": "Failed",
          "text": "A container query helped, but it still overlapped between 770 and 850 px."
        },
        {
          "label": "Round 3",
          "approved": true,
          "verdict": "Approved",
          "text": "The header now fits by measured content: 272 measurements from 320 to 1400 px, no overlap."
        }
      ]
    },
    "beforeAfter": {
      "title": "Before and after",
      "before": "Before",
      "after": "After",
      "desktop": {
        "before": "First screen of the site before version 2, at 1440 px: a headshot in a circle and the company names as text.",
        "after": "First screen of the site after version 2, at 1440 px: a full-length portrait in a suit and the company logos in color."
      },
      "mobile": {
        "before": "First screen of the site before version 2, on a phone (390 px): a headshot in a circle above the name.",
        "after": "First screen of the site after version 2, on a phone (390 px): a waist-up portrait in a suit, next to the name."
      }
    }
  },
  setup: {
    "id": "setup",
    "title": "Copy my setup",
    "lead": "Paste this prompt into Claude Code to build the same environment. It installs the official Herdr and hh, tells you before each step and stops when it needs you. It needs macOS, Python 3.9+ and git. Read the repository README first: some commands check the usage of your Claude Code accounts.",
    "prompt": {
      "title": "Prompt to paste into Claude Code",
      "text": "You will set up my Mac with the Herdr agent runtime plus a harness layer (\"hh\") so it matches the author's setup.\nRepo with the harness: https://github.com/vitorlperez/herdr-harness\nHerdr is third-party (Apache-2.0): https://herdr.dev . What the harness needs: herdr-core (`hc`): https://github.com/herdrdev/herdr-core ,\nand the Herdr app (`herdr-app`): https://github.com/herdrdev/herdr-app . NOT the Herdr TUI (herdrdev/herdr): it does not provide them.\n\nRules: go in order, tell me what you are about to run before each step, never invent or ask for secrets,\nnever print tokens/keys, never read or copy my credentials (the only exception is the account-usage check of `hh`, described in step 4), and stop and ask whenever something is missing.\nI do the Claude Code login myself. Do not push, publish or create remote repos.\n\n0. Prerequisites: macOS, git, Python 3.9+, Claude Code logged in. Check each with a version command and report.\n1. Install the official herdr-core and Herdr app, using ONLY these official commands (herdr.dev/core, herdr.dev/download, and the READMEs of\n   herdrdev/herdr-core and herdrdev/herdr-app). Show me each command before running it:\n   `curl -fsSL https://releases.herdr.dev/core/install.sh | sh`   (herdr-core, provides `hc`)\n   `curl -fsSL https://releases.herdr.dev/app/install.sh | sh`    (Herdr app, provides `herdr-app`; or I download the .dmg at https://herdr.dev/download)\n   Do NOT install `herdr` via brew/mise (that is the TUI, not needed). Verify `hc --version` and `herdr-app --version` work and ~/.local/bin is on\n   PATH; if not, ask me before editing my shell profile.\n2. Clone the harness: `git clone https://github.com/vitorlperez/herdr-harness ~/herdr-harness && cd ~/herdr-harness`.\n   Read README.md and skim bin/hh and install.sh before running anything, and tell me anything that looks unexpected.\n3. Run `./install.sh --dry-run`, show me the output, then `./install.sh`. (It copies `hh` to ~/.local/bin, role templates to\n   ~/.config/herdr-core/harness/, never overwrites an existing harness.json, and installs the skill `herdr-pilot` to ~/.claude/skills.)\n   Make sure ~/.local/bin is on PATH (ask me before editing the profile).\n4. Verify: `hh --help`, `hh config` (8 roles: pilot opus/medium; scout haiku/low read-only; builder sonnet/medium;\n   reviewer sonnet/high read-only; runner haiku/low; writer sonnet/low; architect opus/high read-only; harness-smith opus/high), and `hh skills`.\n   Warning to tell me, before I ever run `hh spawn`, `hh pilot` or `hh lane new`: to pick the Claude Code account with headroom, those commands and\n   `hh accounts` read, for every account in hh's config (even if there is only one), my Claude Code OAuth token from the macOS Keychain and send it only to\n   https://api.anthropic.com/api/oauth/usage to fetch usage, whenever the local 90-second usage cache is stale; if the token expired, hh runs\n   `claude auth status` so Claude Code renews it. That endpoint is undocumented and there is no switch to disable this. Do NOT run these commands\n   unless I ask and accept it; `hh --help`, `hh config`, `hh skills` and `hh lanes` do not do this.\n5. Optional skills: the author also attaches third-party skills to some roles (oc-blackbox, oc-stamp, oc-route, advanced-evaluation,\n   pr-review-toolkit, agent-harness-construction). They are NOT in the repo. Ask me if I want them; if yes, help me find each one at its\n   own official source (and check its license) and then re-run `./install.sh --full-skills`. If no, keep the default (no skills on roles).\n6. In a test repo of mine (ask me which, or create an empty one), create `.herdr/roles/pilot.md` and `.herdr/mission.md` from\n   ~/herdr-harness/templates/space/, then run `hh config` there and show me the result.\n7. Lanes with plan lock: explain that `hh lane new --id <ID> --title \"<title>\"` creates 1 worktree + 1 Herdr Space + 1 pilot;\n   the pilot writes the lane's plano.md; ONLY I approve it (`hh lane approve <ID>`), approval is a sha256 of the file and a changed\n   plan closes the lock again. You must never approve a plan yourself. Do a dry run only if I ask.\n8. Optional task tracker: if I use Linear or Jira, help me connect its MCP connector in Claude Code (I log in), then show\n   `hh lane set --source linear` or `--source jira`. Skip if I don't.\n9. Final check: run `hh lanes` and `hh pilot --help`, summarize what was installed, where, and how to undo it\n   (delete ~/.local/bin/hh, ~/.config/herdr-core/harness/, ~/.claude/skills/herdr-pilot; backups end in .bak-<timestamp>).\n\nWhat I provide: the Claude Code login, a test repo, my tracker connector (if any), and approval of every plan.",
      "copyLabel": "Copy prompt"
    },
    "links": [
      {
        "label": "README on GitHub",
        "href": "https://github.com/vitorlperez/herdr-harness"
      },
      {
        "label": "Official Herdr",
        "href": "https://herdr.dev"
      }
    ],
    "roles": {
      "label": "See the 8 roles",
      "note": "Each role carries skills, ready-made instructions for one type of work. The pilot, test swarm and review skills are mine; the other ones listed are third-party.",
      "list": [
        {
          "id": "pilot",
          "model": "opus",
          "does": "Plans, delegates and verifies. Never executes.",
          "skills": []
        },
        {
          "id": "scout",
          "model": "haiku",
          "does": "Researches and maps, read-only.",
          "skills": []
        },
        {
          "id": "builder",
          "model": "sonnet",
          "does": "Implements, tests and commits.",
          "skills": [
            "oc-blackbox",
            "oc-stamp"
          ]
        },
        {
          "id": "reviewer",
          "model": "sonnet",
          "does": "Reviews the changes, never edits.",
          "skills": [
            "advanced-evaluation",
            "pr-review-toolkit"
          ]
        },
        {
          "id": "runner",
          "model": "haiku",
          "does": "Builds, tests and logs.",
          "skills": []
        },
        {
          "id": "writer",
          "model": "sonnet",
          "does": "Writes docs and copy.",
          "skills": []
        },
        {
          "id": "architect",
          "model": "opus",
          "does": "Escalation only: a hard decision or a stuck bug.",
          "skills": [
            "agent-harness-construction"
          ]
        },
        {
          "id": "harness-smith",
          "model": "opus",
          "does": "Tunes roles and skills.",
          "skills": [
            "oc-route",
            "agent-harness-construction",
            "advanced-evaluation"
          ]
        }
      ]
    }
  },
};

export default page;
