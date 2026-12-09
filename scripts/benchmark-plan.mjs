// Run with: node --experimental-strip-types scripts/benchmark-plan.mjs
import { performance } from "node:perf_hooks";
import { parseTasks } from "../src/todo_parser.ts";
import { validateTodoMarkdown } from "../src/todo_generator.ts";

for (const count of [10, 100, 1000]) {
  const titles = Array.from({ length: count }, (_, i) => `TODO ${i + 1} — Task ${i + 1}`);
  const progress = titles.map((title) => `- [ ] ${title}`).join("\n");
  const sections = titles.map(
    (title) =>
      `## ${title}\n\n**Goal:** Implement\n**Status:**\n- [ ] Implement\n**Verify:** Test\n**Done when:** Verified\n`,
  );
  const markdown = `# Pi Long Task TODO\n\n## Progress\n\n${progress}\n\n---\n\n${sections.join("\n")}`;
  for (const fn of [parseTasks, validateTodoMarkdown]) {
    fn(markdown);
    const samples = [];
    const repeats = Math.max(1, Math.floor(1000 / count));
    for (let sample = 0; sample < 7; sample++) {
      const start = performance.now();
      for (let i = 0; i < repeats; i++) fn(markdown);
      samples.push((performance.now() - start) / repeats);
    }
    console.log(`${count} tasks, ${fn.name}: ${samples.sort((a, b) => a - b)[3].toFixed(2)} ms (median)`);
  }
}
