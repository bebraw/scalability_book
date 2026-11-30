import test from "node:test";
import assert from "node:assert/strict";
import {
  siteAccount,
  courseSignInDestination,
} from "../shared/site-account.ts";
import { exerciseDiscussion } from "../shared/exercise-discussion.ts";
import { exercises } from "../shared/exercises.ts";

const defaults = {
  github: null,
  course: null,
  githubAvailable: true,
  courseAvailable: true,
  emailAvailable: true,
};
test("account status presents verified GitHub and course identities independently", () => {
  const github = { id: 12, login: "reader" };
  const course = {
    id: "student:stable",
    login: "Student",
    provider: "email" as const,
    courseId: "run-a",
  };
  const account = siteAccount({ ...defaults, github, course });
  assert.deepEqual(account.github.user, github);
  assert.deepEqual(account.course.user, course);
  assert.equal(Object.hasOwn(account, "answers"), false);
  assert.equal(
    siteAccount({ ...defaults, github: { id: NaN, login: "invalid" } }).github
      .user,
    null,
  );
});
test("course sign-in preserves passage and activity while rejecting external return destinations", () => {
  const target =
    "/chapters/benchmarking/?inquiry=1&inquiryActivity=prediction#boundary";
  const url = new URL(
    courseSignInDestination("run-a", target),
    "https://book.test",
  );
  assert.equal(url.searchParams.get("returnTo"), target);
  assert.equal(url.searchParams.get("course"), "run-a");
  for (const invalid of [
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/\r\nLocation: evil",
  ])
    assert.equal(
      new URL(
        courseSignInDestination("run-a", invalid),
        "https://book.test",
      ).searchParams.get("returnTo"),
      "/",
    );
});
test("exercise discussion includes the selected attempt and checker evidence without the worked answer", () => {
  const text = exerciseDiscussion("measurement-boundary", {
    expected: "25",
    conclusion: "database",
  });
  assert.match(text, /version 2/);
  assert.match(text, /25/);
  assert.match(text, /Automatic checker feedback/);
  assert.match(text, /Not quite/);
  assert.equal(
    text.includes(exercises["measurement-boundary"]!.discussion),
    false,
  );
});
