// Practice only. This tiny tracker has no network or durable storage.
import assert from "node:assert/strict";

const types = {
  open: "item_created",
  in_progress: "work_started",
  done: "work_completed",
};
function makeTracker() {
  const states = new Map();
  const events = [];
  function change(key, workspaceKey, actor, state) {
    const from = { open: undefined, in_progress: "open", done: "in_progress" };
    if (states.get(key) !== from[state]) return false;
    states.set(key, state);
    events.push({ key, workspaceKey, actor, type: types[state] });
    return true;
  }
  function feed({ workspaceKey, eventType } = {}) {
    return events.filter(
      (e) =>
        (!workspaceKey || e.workspaceKey === workspaceKey) &&
        (!eventType || e.type === eventType),
    );
  }
  function summary(workspaceKey) {
    return feed({ workspaceKey, eventType: "item_created" }).length;
  }
  return { change, feed, summary, states };
}

export function createAdapter() {
  let app;
  const expected = [];
  function write(key, workspaceKey, actor, state, type) {
    assert.equal(app.change(key, workspaceKey, actor, state), true);
    assert.equal(app.states.get(key), state);
    expected.push({ key, workspaceKey, actor, type });
  }
  function checkRead(op) {
    const rows = expected.filter(
      (e) => !op.workspaceKey || e.workspaceKey === op.workspaceKey,
    );
    if (op.kind === "summary") {
      assert.equal(
        app.summary(op.workspaceKey),
        new Set(rows.map((e) => e.key)).size,
      );
    } else {
      assert.deepEqual(
        app.feed(op),
        rows.filter((e) => !op.eventType || e.type === op.eventType),
      );
    }
  }
  return {
    metadata: {
      name: "practice",
      version: "1",
      implementation: "Synthetic example only",
      commit: "example-v1",
      environment: "Node.js",
      configuration: "in-process",
      boundary: "synchronous call and checks",
      persistence: "volatile memory only",
      retryPolicy: "none",
      cachePolicy: "none",
    },
    reset(fixture) {
      app = makeTracker();
      expected.length = 0;
      for (const { key, workspaceKey, actor, state } of fixture.items) {
        write(key, workspaceKey, actor, "open", "item_created");
        if (state !== "open")
          write(key, workspaceKey, actor, "in_progress", "work_started");
        if (state === "done")
          write(key, workspaceKey, actor, "done", "work_completed");
      }
    },
    execute(op, { signal }) {
      signal.throwIfAborted();
      const { kind, itemKey, workspaceKey, actor } = op;
      if (kind === "feed" || kind === "summary") checkRead(op);
      else if (kind === "reject") {
        const before = app.feed();
        assert.equal(app.change(itemKey, workspaceKey, actor, "done"), false);
        assert.equal(app.states.get(itemKey), "open");
        assert.deepEqual(app.feed(), before);
        return { outcome: "expected_rejection" };
      } else if (kind === "create")
        write(op.title, workspaceKey, actor, "open", "item_created");
      else if (kind === "start")
        write(itemKey, workspaceKey, actor, "in_progress", "work_started");
      else if (kind === "finish")
        write(itemKey, workspaceKey, actor, "done", "work_completed");
      else throw new Error("Unknown operation");
      return { outcome: "valid" };
    },
    // All operations are synchronous. A real service needs to check outstanding work.
    quiesce() {
      return true;
    },
    reconcile(operations) {
      return operations.map((op) => {
        const key = op.itemKey ?? op.title;
        const state = op.state ?? "open";
        const recorded = app
          .feed({ eventType: types[state] })
          .some((e) => e.key === key);
        const applied = app.states.get(key) === state;
        return {
          id: op.id,
          outcome:
            applied !== recorded
              ? "unresolved"
              : applied
                ? "committed"
                : "not_committed",
        };
      });
    },
    verify({ fixture }) {
      assert.deepEqual(app.feed(), expected);
      const states = new Map(
        expected.map((e) => [
          e.key,
          {
            item_created: "open",
            work_started: "in_progress",
            work_completed: "done",
          }[e.type],
        ]),
      );
      assert.deepEqual(app.states, states);
      for (const workspace of fixture.workspaces) {
        checkRead({ kind: "summary", workspaceKey: workspace.key });
        checkRead({ kind: "feed", workspaceKey: workspace.key });
      }
      for (const eventType of Object.values(types))
        checkRead({ kind: "feed", eventType });
      return {
        checks: [
          { name: "Example state, history, filters and counts", ok: true },
        ],
      };
    },
    resource() {
      return {
        name: "serialized history",
        unit: "bytes",
        kind: "gauge",
        value: Buffer.byteLength(JSON.stringify(app.feed())),
        boundary: "Example events only",
      };
    },
  };
}
