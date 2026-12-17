// Project content for the case-study pages. Edit text here; images live in assets/shots/.
window.PROJECTS = {
  "leaklens": {
    "name": "LeakLens",
    "brief": "Upload an expense CSV and it flags duplicate payments, price hikes and spending surges, with the transactions behind each finding.",
    "chips": [
      "Next.js",
      "TypeScript",
      "Tailwind",
      "Supabase"
    ],
    "repo": "https://github.com/parthowww/leaklens",
    "summary": "A web app that helps small businesses, agencies and freelancers find hidden financial leaks. You upload expense CSVs from any bank or bookkeeping tool. LeakLens flags suspicious or unnecessary spending, shows the transactions behind each finding, and recommends what to do next.",
    "customer": "Finance and operations teams at small businesses, agencies and bookkeeping firms that need to review expenses without manually checking every transaction.",
    "opportunity": "Offer it as a subscription priced by monthly transaction volume or organization size. A paid accountant or multi-client plan could make it useful to firms reviewing expenses for several businesses.",
    "stack": [
      [
        "Framework",
        "Next.js 16 (App Router), React 19, TypeScript"
      ],
      [
        "Styling",
        "Tailwind CSS v4"
      ],
      [
        "Charts",
        "Recharts"
      ],
      [
        "CSV parsing",
        "Papa Parse"
      ],
      [
        "Database and auth",
        "Supabase (PostgreSQL with row-level security)"
      ],
      [
        "Icons",
        "Lucide React"
      ],
      [
        "Testing",
        "Node.js built-in test runner"
      ]
    ],
    "shots": [
      {
        "src": "assets/shots/leaklens-leaks.webp",
        "width": 1440,
        "height": 900,
        "alt": "LeakLens leak detection hub listing duplicate payments and price hikes with the amount at stake for each",
        "caption": "Leak detection hub: each finding shows the rule that fired and the money involved. Demo data."
      },
      {
        "src": "assets/shots/leaklens-dashboard.webp",
        "width": 1440,
        "height": 900,
        "alt": "LeakLens overview dashboard with total expenses, potential savings, a spending trend chart and a category breakdown",
        "caption": "Overview dashboard with the sample agency dataset. Demo data."
      }
    ],
    "uml": {
      "kind": "sequence",
      "participants": [
        {
          "id": "operator",
          "name": "Finance user",
          "role": "actor",
          "type": "actor"
        },
        {
          "id": "app",
          "name": "Web application",
          "role": "boundary",
          "type": "component"
        },
        {
          "id": "parser",
          "name": "CSV parser",
          "role": "component · Papa Parse",
          "type": "component"
        },
        {
          "id": "engine",
          "name": "Leak detector",
          "role": "component · deterministic rules",
          "type": "component"
        },
        {
          "id": "db",
          "name": "Supabase",
          "role": "database · PostgreSQL / RLS",
          "type": "component"
        },
        {
          "id": "report",
          "name": "Report exporter",
          "role": "component",
          "type": "component"
        }
      ],
      "messages": [
        {
          "from": "operator",
          "to": "app",
          "label": "Upload expense CSV"
        },
        {
          "from": "app",
          "to": "parser",
          "label": "Parse and map columns"
        },
        {
          "from": "parser",
          "to": "app",
          "label": "Return validated transactions",
          "type": "return"
        },
        {
          "from": "app",
          "to": "engine",
          "label": "Check duplicates, recurrence, price rises, and surges"
        },
        {
          "from": "engine",
          "to": "db",
          "label": "Persist import, findings, and evidence"
        },
        {
          "from": "db",
          "to": "app",
          "label": "Return workspace findings and transactions",
          "type": "return"
        },
        {
          "from": "app",
          "to": "report",
          "label": "Build CSV or print-ready report"
        },
        {
          "from": "report",
          "to": "operator",
          "label": "Present findings and export",
          "type": "return"
        }
      ]
    }
  },
  "nudgevest": {
    "name": "NudgeVest",
    "brief": "Picks small deposit nudges from simulated daily transactions using a Thompson Sampling bandit and an XGBoost model.",
    "chips": [
      "Python",
      "FastAPI",
      "XGBoost",
      "NumPy"
    ],
    "repo": "https://github.com/parthowww/nudgevest",
    "summary": "A behavioral micro-investing demo. It watches simulated daily transactions and picks small deposit nudges, like rounding up a coffee purchase, using a contextual multi-armed bandit (Thompson Sampling) blended with an XGBoost propensity model. The deposits compound in a simulated portfolio.",
    "customer": "Fintech apps, neobanks and investing platforms that want to help newer investors build a regular saving habit.",
    "opportunity": "Package the nudge and personalization engine as an embeddable feature for financial apps, with a platform fee or pricing tied to active users. The demo uses simulated activity; a real product would need partner integrations and careful user-consent and financial-compliance design.",
    "stack": [
      [
        "Language",
        "Python 3.10+"
      ],
      [
        "Backend",
        "FastAPI, Uvicorn"
      ],
      [
        "Machine learning",
        "XGBoost, scikit-learn, NumPy, pandas"
      ],
      [
        "Bandit",
        "Contextual Thompson Sampling, written by hand in NumPy"
      ],
      [
        "Interface",
        "Single-page HTML5 with Tailwind and Chart.js"
      ]
    ],
    "shots": [],
    "uml": {
      "kind": "sequence",
      "participants": [
        {
          "id": "operator",
          "name": "Operator",
          "role": "actor",
          "type": "actor"
        },
        {
          "id": "dashboard",
          "name": "Web dashboard",
          "role": "boundary",
          "type": "component"
        },
        {
          "id": "api",
          "name": "FastAPI",
          "role": "controller · simulation API",
          "type": "component"
        },
        {
          "id": "generator",
          "name": "Transaction generator",
          "role": "component · synthetic data",
          "type": "component"
        },
        {
          "id": "selector",
          "name": "Hybrid selector",
          "role": "component · XGBoost + Thompson Sampling",
          "type": "component"
        },
        {
          "id": "agent",
          "name": "Simulated user",
          "role": "actor",
          "type": "actor"
        },
        {
          "id": "portfolio",
          "name": "Portfolio simulator",
          "role": "component",
          "type": "component"
        }
      ],
      "fragment": {
        "from": 2,
        "to": 9,
        "label": "loop · one simulation tick"
      },
      "messages": [
        {
          "from": "operator",
          "to": "dashboard",
          "label": "Run simulation batch"
        },
        {
          "from": "dashboard",
          "to": "api",
          "label": "POST /api/simulate"
        },
        {
          "from": "api",
          "to": "generator",
          "label": "Generate transaction context"
        },
        {
          "from": "generator",
          "to": "api",
          "label": "Return category, amount, and time",
          "type": "return"
        },
        {
          "from": "api",
          "to": "selector",
          "label": "Score the available nudges"
        },
        {
          "from": "selector",
          "to": "api",
          "label": "Return highest-scoring nudge",
          "type": "return"
        },
        {
          "from": "api",
          "to": "agent",
          "label": "Present selected nudge"
        },
        {
          "from": "agent",
          "to": "api",
          "label": "Accept or decline",
          "type": "return"
        },
        {
          "from": "api",
          "to": "selector",
          "label": "Update contextual Beta posterior"
        },
        {
          "from": "api",
          "to": "portfolio",
          "label": "Record deposit and simulated return",
          "guard": "if accepted"
        },
        {
          "from": "api",
          "to": "dashboard",
          "label": "Return state, rewards, regret, and balance",
          "type": "return"
        }
      ]
    }
  },
  "aerarium": {
    "name": "Aerarium",
    "brief": "Audits SaaS contracts, finds unused seats, and shows how much extra cash runway the savings buy.",
    "chips": [
      "Node.js",
      "Express",
      "SQLite",
      "Vanilla JS"
    ],
    "repo": "https://github.com/parthowww/aerarium",
    "summary": "A treasury ledger for tech startups. It audits SaaS contracts, finds dormant seat licenses, and calculates how much extra cash runway the savings would buy. It includes a runway simulator on the landing page and a one-click demo login.",
    "customer": "Founders and finance or operations leads at early-stage startups who need a clear view of recurring software spend and cash runway.",
    "opportunity": "Sell it as a monthly SaaS product, with plans based on company size, connected vendors or contract volume. Higher tiers could add team workflows and accounting or identity-provider integrations.",
    "stack": [
      [
        "Frontend",
        "Vanilla ES6+ JavaScript, CSS3, Lucide icons"
      ],
      [
        "Backend",
        "Node.js, Express.js REST API"
      ],
      [
        "Database",
        "SQLite through Node's built-in node:sqlite"
      ]
    ],
    "shots": [
      {
        "src": "assets/shots/aerarium-console.webp",
        "width": 1440,
        "height": 760,
        "alt": "Aerarium treasury console showing survival runway, monthly recurring spend, cash reserves and three identified spend leaks",
        "caption": "Treasury console signed in as the demo account. Demo data."
      },
      {
        "src": "assets/shots/aerarium-landing.webp",
        "width": 1440,
        "height": 900,
        "alt": "Aerarium landing page with the live runway extension simulator",
        "caption": "Landing page with the interactive runway simulator."
      }
    ],
    "uml": {
      "kind": "sequence",
      "participants": [
        {
          "id": "operator",
          "name": "Startup operator",
          "role": "actor",
          "type": "actor"
        },
        {
          "id": "ui",
          "name": "Treasury console",
          "role": "boundary · Vanilla JS",
          "type": "component"
        },
        {
          "id": "api",
          "name": "Express API",
          "role": "control · auth / treasury routes",
          "type": "component"
        },
        {
          "id": "db",
          "name": "SQLite",
          "role": "database",
          "type": "component"
        }
      ],
      "messages": [
        {
          "from": "operator",
          "to": "ui",
          "label": "Open console or demo login"
        },
        {
          "from": "ui",
          "to": "api",
          "label": "Request demo authentication"
        },
        {
          "from": "api",
          "to": "db",
          "label": "Load user and workspace"
        },
        {
          "from": "db",
          "to": "api",
          "label": "Return account data",
          "type": "return"
        },
        {
          "from": "api",
          "to": "ui",
          "label": "Return authenticated session",
          "type": "return"
        },
        {
          "from": "ui",
          "to": "api",
          "label": "Request subscriptions, leaks, and reserves"
        },
        {
          "from": "api",
          "to": "db",
          "label": "Read contracts, seats, leaks, and cash"
        },
        {
          "from": "db",
          "to": "api",
          "label": "Return treasury records",
          "type": "return"
        },
        {
          "from": "api",
          "to": "ui",
          "label": "Calculate runway and potential savings",
          "type": "return"
        },
        {
          "from": "ui",
          "to": "operator",
          "label": "Display console and export board report",
          "type": "return"
        }
      ]
    }
  },
  "zentropy": {
    "name": "Zentropy",
    "brief": "Minimalist observability for microservices: p99 latency, uptime and incidents, handled inline.",
    "chips": [
      "Node.js",
      "Express",
      "SQLite",
      "Vanilla JS"
    ],
    "repo": "https://github.com/parthowww/zentropy",
    "summary": "A minimalist observability platform for microservices. It tracks p99 latency, uptime and degraded states, and handles incidents and endpoint checks inline, with no pop-up dialogs.",
    "customer": "Small software teams and indie SaaS operators who need straightforward uptime and latency monitoring without adopting a large observability suite.",
    "opportunity": "Use a freemium model with paid tiers based on monitored endpoints, check frequency, retention and alerting. A team plan could add shared incident workflows and longer history.",
    "stack": [
      [
        "Frontend",
        "Vanilla ES6+ JavaScript, CSS3, Lucide icons"
      ],
      [
        "Backend",
        "Node.js, Express.js"
      ],
      [
        "Database",
        "SQLite through Node's built-in node:sqlite"
      ]
    ],
    "shots": [
      {
        "src": "assets/shots/zentropy-console.webp",
        "width": 1440,
        "height": 900,
        "alt": "Zentropy dashboard listing monitored endpoints with HTTP status, live latency and uptime",
        "caption": "Fleet dashboard with the demo account: status, latency and uptime per endpoint. Demo data."
      },
      {
        "src": "assets/shots/zentropy-landing.webp",
        "width": 1440,
        "height": 900,
        "alt": "Zentropy landing page with a live endpoint probe form",
        "caption": "Landing page with the live endpoint probe."
      }
    ],
    "uml": {
      "kind": "sequence",
      "participants": [
        {
          "id": "operator",
          "name": "Operator",
          "role": "actor",
          "type": "actor"
        },
        {
          "id": "ui",
          "name": "Telemetry dashboard",
          "role": "boundary",
          "type": "component"
        },
        {
          "id": "api",
          "name": "Services API",
          "role": "control · Express routes",
          "type": "component"
        },
        {
          "id": "probe",
          "name": "Health checker",
          "role": "component · ping simulation",
          "type": "component"
        },
        {
          "id": "db",
          "name": "SQLite",
          "role": "database",
          "type": "component"
        }
      ],
      "messages": [
        {
          "from": "operator",
          "to": "ui",
          "label": "Register endpoint"
        },
        {
          "from": "ui",
          "to": "api",
          "label": "POST /api/services"
        },
        {
          "from": "api",
          "to": "db",
          "label": "Store monitored service"
        },
        {
          "from": "operator",
          "to": "ui",
          "label": "Run health check"
        },
        {
          "from": "ui",
          "to": "api",
          "label": "PATCH /api/services/:id/ping"
        },
        {
          "from": "api",
          "to": "probe",
          "label": "Check endpoint status and latency"
        },
        {
          "from": "probe",
          "to": "api",
          "label": "Return status and latency",
          "type": "return"
        },
        {
          "from": "api",
          "to": "db",
          "label": "Persist check and incident state"
        },
        {
          "from": "ui",
          "to": "api",
          "label": "Request incidents and metrics"
        },
        {
          "from": "api",
          "to": "db",
          "label": "Read incident history and uptime"
        },
        {
          "from": "db",
          "to": "api",
          "label": "Return records and aggregates",
          "type": "return"
        },
        {
          "from": "api",
          "to": "ui",
          "label": "Return health, latency, and uptime",
          "type": "return"
        }
      ]
    }
  }
};
