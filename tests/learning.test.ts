import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../shared/site-account.ts";
import {
  validateExerciseResponse,
  checkExercise,
} from "../shared/exercises.ts";

test("sign-in return destination stays on the book origin", () => {
  assert.equal(
    safeReturnTo("/chapters/benchmarking/#exercise-measurement-boundary"),
    "/chapters/benchmarking/#exercise-measurement-boundary",
  );
  for (const target of [
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/\nLocation: bad",
    null,
  ])
    assert.equal(safeReturnTo(target), "/");
});

test("checks reject incomplete and invalid input and evaluate each objective format", () => {
  for (const response of [
    null,
    [],
    {},
    { expected: "", conclusion: "check" },
    { expected: "NaN", conclusion: "check" },
    { expected: "10", conclusion: "invented" },
    { expected: "10", conclusion: "check", extra: "x" },
  ]) {
    assert.equal(
      validateExerciseResponse("measurement-boundary", response),
      null,
    );
  }
  assert.equal(
    checkExercise("measurement-boundary", {
      expected: "1e1",
      conclusion: "check",
    }).correct,
    true,
  );
  assert.equal(
    checkExercise("measurement-boundary", {
      expected: "10",
      conclusion: "database",
    }).correct,
    false,
  );
  assert.equal(
    checkExercise("measurement-prediction", {
      mean: "60",
      p95: "240",
      objective: "mean-only",
    }).correct,
    true,
  );
  assert.equal(
    checkExercise("measurement-prediction", {
      mean: "60",
      p95: "40",
      objective: "both",
    }).correct,
    false,
  );
  assert.equal(
    checkExercise("measurement-experiment", {
      comparison: "controlled",
      verdict: "reject",
    }).correct,
    true,
  );
  assert.equal(
    checkExercise("measurement-experiment", {
      comparison: "hardware",
      verdict: "reject",
    }).correct,
    false,
  );
});
