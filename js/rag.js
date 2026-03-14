/* ── RAG ENGINE ── */

const RAG = (() => {
  const STOP_WORDS = new Set([
    'have','this','that','with','from','they','their','will','been',
    'also','into','more','than','some','what','when','your','just',
    'over','then','like','very','even','here','know','make','much',
    'such','take','most','other','about','after','before','could',
    'should','would','there','these','those','where','which','while',
  ]);

  function extractKeywords(text) {
    return text.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3 && !STOP_WORDS.has(w));
  }

  function buildKnowledgeBase(state) {
    const chunks = [];

    state.thoughts.forEach(t => chunks.push({
      type: 'thought', tag: t.tag, text: t.text, time: t.time,
      kw: extractKeywords(t.text),
    }));

    state.tasks.forEach(t => chunks.push({
      type: 'task', status: t.done ? 'done' : 'pending',
      priority: t.priority, text: t.text,
      kw: extractKeywords(t.text),
    }));

    // Reflect answers from DOM
    REFLECT_PROMPTS.forEach((p, i) => {
      const el = document.getElementById('prompt-' + i);
      if (el && el.value.trim()) {
        chunks.push({
          type: 'reflection', question: p.q, answer: el.value.trim(),
          kw: extractKeywords(el.value),
        });
      }
    });

    return chunks;
  }

  function retrieve(query, state, topK = 6) {
    const kb = buildKnowledgeBase(state);
    if (!kb.length) return [];

    const qkw = extractKeywords(query);
    const ql  = query.toLowerCase();

    const scored = kb.map(c => {
      const overlap  = qkw.filter(w => c.kw.includes(w)).length;
      const recency  = c.time
        ? Math.max(0, 1 - (Date.now() - new Date(c.time)) / (7 * 86400000)) * 0.3
        : 0;
      const boost =
        (ql.includes('procrastin') && c.tag === 'procrastination') ? 0.8 :
        (ql.includes('anxious')    && c.tag === 'anxiety')          ? 0.8 :
        (ql.includes('task')       && c.type === 'task')            ? 0.5 :
        (ql.includes('idea')       && c.tag === 'idea')             ? 0.5 :
        (ql.includes('reflect')    && c.type === 'reflection')      ? 0.6 : 0;

      return { c, score: overlap + recency + boost };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .filter(s => s.score > 0)
      .map(s => s.c);
  }

  function formatContext(chunks) {
    if (!chunks.length) return '';
    let s = `\n\n--- PERSONAL CONTEXT FROM USER'S KNOWLEDGE BASE (RAG) ---\n`;
    chunks.forEach(c => {
      if (c.type === 'thought')
        s += `[Thought · ${c.tag}]: "${c.text}"\n`;
      else if (c.type === 'task')
        s += `[Task · ${c.priority} priority · ${c.status}]: "${c.text}"\n`;
      else if (c.type === 'reflection')
        s += `[Reflection Q: "${c.question}" → A: "${c.answer}"]\n`;
    });
    s += `--- END CONTEXT ---\n`;
    return s;
  }

  return { retrieve, formatContext, buildKnowledgeBase };
})();
