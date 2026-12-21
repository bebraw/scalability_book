## Chapter purpose

- Define friction as the resistance encountered while changing a web system across browser, contract, validation, data, representation, cache, and deployment boundaries.
- Separate protective friction from accidental repeated work.
- Help students identify commitment points and distinguish cheap introduction from safe reversal.
- Ground setup, comprehension, change, migration, and feedback friction in linked cases from Spotify, GitHub, Shopify, Stripe, and Slack.
- Compare one ADR with another implementation and reconsider the decision.
- Connect friction to agentic development: agents can reduce, amplify, or relocate it.

## Teaching sequence

1. Ask which part of the five-minute edit and twelve-minute setup students would optimize.
   Have them predict which events appear before, during and after filtering.
2. Compare the time to feedback, the rules a reviewer must remember and interruptions to the work.
   Ask which costs remain when an agent handles setup.
3. Distinguish interest on duplicated rules from a commitment to preserve user data.
   Ask for a decision on the three servers before revealing ADR-062.
4. Relate the author’s changing work to Kirjolab and advisory Fallow diagnostics.
   Ask what change a finding would make harder.
   Static analysis is optional.
5. Use Vibe Template’s decision history to separate duplicate local checks from GitHub workflow duration.
   The 109 seconds measure the remote mutation job.
   Ask how to measure local savings independently.
6. Compare Shopify’s backlog, Microsoft’s manual effort and METR’s task duration.
   Discuss which projects a fixed set of tasks leaves out.
7. Predict both review times in the scheduling exercise.
   Separate elapsed time, human effort and the cost of maintaining automation.
8. Reuse workflow and peer review evidence to record one bottleneck, response and check result or justified next step per phase.
9. Return to the fixture.
   A check on already migrated data can miss an upgrade that loses old events.

## Notes for further development

- Connect this chapter to the peer assessment process: friction is often felt by teammates first.
- Consider including a small before/after example where a tangled event handler is split into clearer validation, storage, and presentation pieces.
- Use the common review protocol for every build, and retain one compact evidenced friction entry per phase.
- Use the peer review as one source of setup and comprehension evidence.
  Authors are poor judges of their own hidden context.
- Trying a small change is optional.
  Keep the product language phase-specific while holding the affected creation, validation, persistence, display, and testing path stable.
- Separate generated-code friction from workflow friction.
  A clean final repository may still have required excessive retries, prompt repair, integration, or human review to produce.
- For implementation C, use fleet handoffs and parallel work as possible sources of the required finding.
- Obsidian candidate: `Clippings/_Processed/Harness engineering for coding agent users.md` could strengthen the chapter's feedback-loop framing.
  The feedforward/feedback distinction maps well to setup instructions, tests, linters, architecture notes, and review prompts as friction reducers.
- Obsidian candidate: `Clippings/_Processed/Every layer of review makes you 10x slower.md` could support a short section on review friction.
  The useful angle is not "skip review", but "move repeatable review comments into tools, tests, formatters, conventions, and smaller module boundaries".
- Keep the company-authored case-study caveat visible and avoid treating reported figures as transferable expectations.
- If cases are replaced later, preserve coverage of project setup and deployment, environment drift, architectural comprehension, live data migration, and feedback-system pressure.

## Drafting scaffold moved from reader content

- The central claim could be: scalability is not only about handling more users.
  A project also has to scale the work of changing it.

### Forms of friction

Possible subsections:

- **Setup friction**: the project is hard to run locally.
- **Comprehension friction**: it is unclear where behavior lives or why decisions were made.
- **Change friction**: small feature changes require edits in many unrelated places.
- **Testing friction**: tests are missing, slow, flaky, or disconnected from important behavior.
- **Review friction**: diffs are large, noisy, or hard to reason about.
- **Operational friction**: logs, errors, configuration, and deployment behavior are unclear.
- **Coordination friction**: people duplicate work or break each other's assumptions.

### Event-tracking examples

Examples to develop:

- Event types are stored as free-form strings, so typos become data quality problems.
- The UI and backend disagree about required event fields.
- Filtering works only because the dataset is tiny.
- There is no seed data, so every reviewer tests with different assumptions.
- The storage model makes simple summaries difficult.
- There is no clear place to add validation.
- AI-generated code works but follows several inconsistent patterns.
- The chosen theme is not documented clearly enough, so later readers cannot tell which domain assumptions are intentional.

### Reducing friction

Possible techniques:

- Make setup reproducible with one documented command.
- Define module boundaries and name responsibilities clearly.
- Add focused tests around the most important behavior.
- Write down assumptions before they become archaeology.
- Use schema validation where data crosses boundaries.
- Keep APIs small and explicit.
- Add useful error messages.
- Keep generated code under the same review standard as human-written code.

### Exercise ideas

- Ask students to perform a friction review of implementation A.
- As an optional prediction exercise, identify a plausible expensive change, then name the observation that could test the prediction.
- Ask them to improve one feedback loop: setup, tests, linting, seed data, logging, or documentation.
- Ask them to time one focused, affected, baseline, and boundary-specific validation path and explain what distinct evidence each adds.
