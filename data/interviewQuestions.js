export const interviewData = {
  roles: [
    { id: "swe", name: "Software Engineer", icon: "code", category: "Technology" },
    { id: "hr", name: "HR Specialist", icon: "users", category: "Human Resources" },
    { id: "cs", name: "Customer Support Lead", icon: "headphones", category: "Operations" },
    { id: "fa", name: "Financial Analyst", icon: "bar-chart-2", category: "Finance" },
    { id: "pm", name: "Product Manager", icon: "layers", category: "Product" }
  ],

  difficulties: [
    { id: "junior", label: "Entry Level / Associate", timeLimit: 60 },
    { id: "mid", label: "Mid-Level Professional", timeLimit: 90 },
    { id: "senior", label: "Senior / Lead Manager", timeLimit: 120 }
  ],

  questions: {
    swe: [
      {
        id: "swe-1",
        question: "Describe a complex technical outage or production bug you encountered. How did you diagnose the root cause and implement a resilient solution using the STAR method?",
        timeLimit: 90,
        keywords: ["root cause", "logs", "metrics", "STAR", "prevention", "unit tests"],
        interviewerPrompt: "Let's discuss technical troubleshooting under pressure. Be specific about your diagnostic process."
      },
      {
        id: "swe-2",
        question: "How do you handle architectural disagreements within an engineering team when choosing between performance optimization and rapid feature delivery?",
        timeLimit: 90,
        keywords: ["tradeoffs", "benchmarks", "compromise", "stakeholders", "technical debt"],
        interviewerPrompt: "Tell me how you balance code perfection with business timeline pressures."
      },
      {
        id: "swe-3",
        question: "Walk me through how you conduct code reviews to maintain high quality while fostering a supportive culture for junior developers.",
        timeLimit: 90,
        keywords: ["constructive", "guidelines", "mentorship", "standards", "pair programming"],
        interviewerPrompt: "We value engineering culture. How do you give feedback without being harsh?"
      }
    ],

    hr: [
      {
        id: "hr-1",
        question: "How do you approach resolving a sensitive workplace conflict between two senior team leads without damaging morale or project timelines?",
        timeLimit: 90,
        keywords: ["mediation", "active listening", "confidentiality", "resolution", "action plan"],
        interviewerPrompt: "Conflict resolution is key here. Walk me through your step-by-step mediation process."
      },
      {
        id: "hr-2",
        question: "Describe a talent acquisition campaign you designed to attract diverse candidates for hard-to-fill technical roles.",
        timeLimit: 90,
        keywords: ["sourcing", "diversity", "candidate experience", "metrics", "branding"],
        interviewerPrompt: "Share how you measure success in specialized recruitment drives."
      }
    ],

    cs: [
      {
        id: "cs-1",
        question: "Walk me through a situation where an angry enterprise client threatened to cancel their contract due to a missed service level agreement (SLA). How did you de-escalate?",
        timeLimit: 90,
        keywords: ["empathy", "de-escalation", "root cause", "rca", "follow-up", "retention"],
        interviewerPrompt: "Please structure your response around how you restored customer trust."
      },
      {
        id: "cs-2",
        question: "How do you train support specialists to maintain high CSAT scores while reducing average handle time (AHT)?",
        timeLimit: 90,
        keywords: ["knowledge base", "templates", "active listening", "efficiency", "coaching"],
        interviewerPrompt: "Focus on operational balance between speed and quality."
      }
    ],

    fa: [
      {
        id: "fa-1",
        question: "How do you build a financial model to evaluate capital expenditure for a new tech initiative under volatile market conditions?",
        timeLimit: 90,
        keywords: ["NPV", "IRR", "sensitivity analysis", "forecasting", "risk mitigation"],
        interviewerPrompt: "Explain how you present risk scenarios to executive leadership."
      }
    ],

    pm: [
      {
        id: "pm-1",
        question: "How do you prioritize your product roadmap when executive leadership, engineering, and sales request conflicting top-priority features?",
        timeLimit: 90,
        keywords: ["RICE framework", "data-driven", "user impact", "stakeholder alignment", "MVP"],
        interviewerPrompt: "Tell me about your decision-making frameworks for feature prioritization."
      }
    ]
  }
};
