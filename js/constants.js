/* ── CONSTANTS ── */
const QUOTES = [
  '"You don\'t have to see the whole staircase, just take the first step."',
  '"Clarity comes from action, not from thought." — Marie Forleo',
  '"The secret of getting ahead is getting started." — Mark Twain',
  '"Done is better than perfect." — Sheryl Sandberg',
  '"You are not your procrastination."',
];

const REFLECT_PROMPTS = [
  { q: "What one thing have I been avoiding, and what am I really afraid of?" },
  { q: "If I only accomplished one thing today, what would make it worthwhile?" },
  { q: "What story am I telling myself that keeps me stuck?" },
  { q: "What would I do if I knew I couldn't fail?" },
  { q: "What does tomorrow-me need today-me to start?" },
];

const INSIGHTS = [
  { text: "Avoidance is often a signal — not laziness, but a mismatch between your values and the task.", q: "What would make this task feel meaningful rather than obligatory?" },
  { text: "Procrastination rarely comes from lack of motivation — it comes from unclear next steps. The brain avoids ambiguity.", q: "What is the smallest possible version of starting this?" },
  { text: "The gap between intention and action is usually emotional, not logical. Something triggers avoidance — that's worth exploring.", q: "What feeling comes up when you think about doing this task?" },
  { text: "You're here, reflecting. Self-awareness is the prerequisite to change, and you've already got it.", q: "What's one thing you're proud of today, even if it's small?" },
];

const TAG_LABELS = {
  procrastination: '📌 Procrastinating',
  anxiety:         '💙 Anxious',
  idea:            '💡 Idea',
  unclear:         '🔮 Unclear',
};

const STORAGE_KEY_USERS = 'clarity_users';
const STORAGE_PREFIX    = 'clarity_u_';
