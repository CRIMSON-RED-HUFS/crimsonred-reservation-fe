import assert from "node:assert/strict";
import { selectRange } from "../src/lib/timetable-selection.ts";

const day = "2026-10-05";
const selected = { day, start: 540, end: 630 };
assert.deepEqual(selectRange(null, day, 540), { day, start: 540, end: 570 });
assert.deepEqual(selectRange(null, day, 540, 600), selected);
assert.deepEqual(selectRange(null, day, 600, 540), selected);
assert.equal(selectRange(selected, day, 570), null);
assert.equal(selectRange(selected, day, 540, 600), null);
assert.deepEqual(selectRange(selected, day, 630), {
  day,
  start: 630,
  end: 660,
});
assert.deepEqual(selectRange(selected, "2026-10-06", 540), {
  day: "2026-10-06",
  start: 540,
  end: 570,
});
console.log("Time selection, reverse drag and deselection passed.");
