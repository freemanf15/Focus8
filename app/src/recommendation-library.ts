// Seed content from docs/recommendations.md.
export const library = [
  {
    name: "Supervising someone",
    triggers: [
      "subordinate",
      "subordinates",
      "direct report",
      "direct reports",
      "employee",
      "employees",
      "team member",
      "team members",
    ],
    suggestions: [
      {
        id: "supervising-01",
        category: "Supervising someone",
        text: "Write down one specific behavior and its impact before deciding what to say.",
      },
      {
        id: "supervising-02",
        category: "Supervising someone",
        text: "Arrange a private conversation and ask for their view of what happened.",
      },
      {
        id: "supervising-03",
        category: "Supervising someone",
        text: "Agree on one clear next step, who owns it, and when you will check back.",
      },
      {
        id: "supervising-04",
        category: "Supervising someone",
        text: "Check whether expectations, training, workload, or resources need clarification.",
      },
    ],
  },
  {
    name: "Working relationships",
    triggers: [
      "coworker",
      "coworkers",
      "colleague",
      "colleagues",
      "conflict",
      "argument",
      "disagreement",
    ],
    suggestions: [
      {
        id: "relationships-01",
        category: "Working relationships",
        text: "Separate what you observed from what you are assuming about the other person.",
      },
      {
        id: "relationships-02",
        category: "Working relationships",
        text: "Ask for a short conversation focused on one concrete issue.",
      },
      {
        id: "relationships-03",
        category: "Working relationships",
        text: "Name the shared outcome you want and propose one next step toward it.",
      },
      {
        id: "relationships-04",
        category: "Working relationships",
        text: "Write a neutral opening sentence before starting the conversation.",
      },
    ],
  },
  {
    name: "Leadership and expectations",
    triggers: [
      "boss",
      "supervisor",
      "manager",
      "leadership",
      "expectation",
      "expectations",
      "unclear",
    ],
    suggestions: [
      {
        id: "expectations-01",
        category: "Leadership and expectations",
        text: "Write the specific decision or clarification you need from the other person.",
      },
      {
        id: "expectations-02",
        category: "Leadership and expectations",
        text: "Summarize your current understanding and ask them to confirm or correct it.",
      },
      {
        id: "expectations-03",
        category: "Leadership and expectations",
        text: "Prepare two possible next steps and the trade-off between them.",
      },
      {
        id: "expectations-04",
        category: "Leadership and expectations",
        text: "Ask which priority should move if this new request takes precedence.",
      },
    ],
  },
  {
    name: "Workload and time",
    triggers: [
      "overwhelmed",
      "workload",
      "deadline",
      "deadlines",
      "late",
      "behind",
      "too much",
      "time",
    ],
    suggestions: [
      {
        id: "workload-01",
        category: "Workload and time",
        text: "Choose the smallest useful step you can finish in the next ten minutes.",
      },
      {
        id: "workload-02",
        category: "Workload and time",
        text: "Identify one item you can defer, delegate, or renegotiate today.",
      },
      {
        id: "workload-03",
        category: "Workload and time",
        text: "Check the actual deadline and what must be complete by then.",
      },
      {
        id: "workload-04",
        category: "Workload and time",
        text: "Protect a short block of time for the highest-priority action.",
      },
    ],
  },
  {
    name: "Uncertainty and decisions",
    triggers: [
      "unsure",
      "uncertain",
      "decide",
      "decision",
      "decisions",
      "choice",
      "choices",
      "worried",
      "worry",
    ],
    suggestions: [
      {
        id: "uncertainty-01",
        category: "Uncertainty and decisions",
        text: "Write the decision in one sentence and name the next fact you need.",
      },
      {
        id: "uncertainty-02",
        category: "Uncertainty and decisions",
        text: "List two realistic options and one consequence of each.",
      },
      {
        id: "uncertainty-03",
        category: "Uncertainty and decisions",
        text: "Identify what you can influence today and choose an action within that boundary.",
      },
      {
        id: "uncertainty-04",
        category: "Uncertainty and decisions",
        text: "Set a time to revisit the issue after gathering one missing piece of information.",
      },
    ],
  },
  {
    name: "General fallback",
    triggers: [],
    suggestions: [
      {
        id: "general-01",
        category: "General fallback",
        text: "Describe the concern in one concrete sentence, using only what you know.",
      },
      {
        id: "general-02",
        category: "General fallback",
        text: "Choose one small action you can take today to move the situation forward.",
      },
      {
        id: "general-03",
        category: "General fallback",
        text: "Identify a person who can clarify the situation and write the question you will ask.",
      },
      {
        id: "general-04",
        category: "General fallback",
        text: "Decide what improvement would look like and when you will check again.",
      },
    ],
  },
];
