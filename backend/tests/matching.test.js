
import test from "node:test";
import assert from "node:assert/strict";

import {
  scoreReports,
  MATCH_THRESHOLD
} from "../services/matching.js";

const lostReport = {
  id: 1,
  type: "Lost",
  category: "Electronics",
  title: "Black wireless headphones",
  description: "Black wireless headphones in a small carrying case.",
  location: "Engineering Building",
  event_date: "2026-11-24"
};

const foundReport = {
  id: 2,
  type: "Found",
  category: "Electronics",
  title: "Black wireless headphones",
  description: "Black wireless headphones in a small carrying case.",
  location: "Engineering Building",
  event_date: "2026-11-24"
};

test("Strong Lost and Found reports receive a high score", () => {
  const result = scoreReports(lostReport, foundReport);

  assert.equal(result.isCompatible, true);
  assert.ok(result.score >= 80);

  console.log("Strong match:", result);
});

test("Two Lost reports cannot match", () => {
  const anotherLostReport = {
    ...foundReport,
    type: "Lost"
  };

  const result = scoreReports(lostReport, anotherLostReport);

  assert.equal(result.isCompatible, false);
  assert.equal(result.score, 0);
});

test("A report cannot match itself", () => {
  const result = scoreReports(lostReport, lostReport);

  assert.equal(result.isCompatible, false);
  assert.equal(result.score, 0);
});

test("The matching threshold is 50", () => {
  assert.equal(MATCH_THRESHOLD, 50);
});
