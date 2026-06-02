import { QUESTIONS, QUESTIONS_BY_TOPIC } from "../data/questions";
import { TOPICS } from "../data/topics";

let errors = 0;
const ids = new Set<string>();
const topicIds = new Set(TOPICS.map((t) => t.id));

for (const q of QUESTIONS) {
  if (ids.has(q.id)) {
    console.error(`Duplicate id: ${q.id}`);
    errors++;
  }
  ids.add(q.id);

  if (!topicIds.has(q.topic)) {
    console.error(`${q.id}: unknown topic "${q.topic}"`);
    errors++;
  }

  const isFill = q.type === "fill-in";
  if (!isFill) {
    if (q.choices.length !== 4) {
      console.error(`${q.id}: expected 4 choices, got ${q.choices.length}`);
      errors++;
    }
    if (!q.choices.includes(q.answer)) {
      console.error(`${q.id}: answer "${q.answer}" not found in choices [${q.choices.join(" | ")}]`);
      errors++;
    }
    const uniqueChoices = new Set(q.choices);
    if (uniqueChoices.size !== q.choices.length) {
      console.error(`${q.id}: duplicate choices`);
      errors++;
    }
  }
  if (!q.explanation || !q.hint || !q.question) {
    console.error(`${q.id}: missing question/explanation/hint`);
    errors++;
  }
}

console.log(`Total questions: ${QUESTIONS.length}`);
for (const t of TOPICS) {
  const n = QUESTIONS_BY_TOPIC[t.id]?.length ?? 0;
  console.log(`  ${t.id.padEnd(14)} ${n}`);
  if (n < 20) {
    console.error(`  ^ topic ${t.id} has fewer than 20 questions`);
    errors++;
  }
}

if (errors > 0) {
  console.error(`\n❌ ${errors} validation error(s).`);
  process.exit(1);
} else {
  console.log("\n✅ All question-bank checks passed.");
}
