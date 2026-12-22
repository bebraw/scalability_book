import { concepts } from "./concepts.ts";
import { demoCatalog } from "./demo-catalog.ts";

export type LearningResource = {
  id: string;
  kind: "graphic" | "demo";
  title: string;
  conceptIds: string[];
  url: string;
  caption: string;
  assumptions: string;
  images: { png: string; svg?: string; alt: string };
  controls?: string[];
  activityVersion?: number;
  experiment?: {
    predict: string;
    try: string;
    observe: string;
    reflect: string;
  };
};

export const demoId = (title: string) =>
  `demo-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
const imagePaths = (id: string, alt: string) => ({
  svg: `/concepts/visuals/${id}.svg`,
  png: `/concepts/visuals/${id}.png`,
  alt,
});
const graphAssumptions =
  "Authored teaching connections, not an exhaustive model. Read directed edges as source → label → target; direction alone does not establish causation or a prerequisite. Consult each connection's explanation in the graph data.";

const graphQuestions: Record<string, string> = {
  "measurement-boundary":
    "Which delays would a database timer miss when measuring what a user experiences?",
  throughput:
    "How can the queue keep growing while completions per second stay flat?",
  latency:
    "Which part of a slow request is spent waiting in a queue? Where would you start and stop the timer?",
  queue:
    "If arrivals outpace completions, how could backpressure change where work waits?",
  saturation:
    "What happens to the queue when clients retry requests against an already saturated service?",
  "little-law":
    "A stable service completes 20 requests per second. If each spends 0.5 seconds inside the same boundary on average, how many are in flight on average?",
  "amdahl-law":
    "If every change needs the same reviewer, how much faster can a larger agent fleet finish a fixed batch?",
  "development-friction":
    "Which step in a small change takes longest to repeat? How could a change probe reveal why?",
  "commitment-point":
    "At what point does undoing a decision start to require changes by other people?",
  scalability:
    "As pressure grows, which goal must the system still meet? How would you benchmark it?",
  pressure:
    "Which resource would a cache relieve, and where might the pressure move?",
  "trade-off":
    "What does a cache save on each read, and what does it cost to keep the data fresh?",
  benchmark:
    "Which workload and measurement boundary would let another team check your latency claim?",
  observability:
    "Which observations would tell you where a request spent its time?",
  "goodhart-law":
    "If a team rewards completed tasks per day, what could improve the count while making the product worse?",
  eval: "Which acceptance criterion could you turn into a repeatable check of an agent’s work?",
  "change-probe":
    "What small requirement change would expose the cost of reversing an earlier decision?",
  agent:
    "Which actions may the agent take on its own, and how does its harness enforce that limit?",
  "agent-harness":
    "When an agent calls a tool, which part of the harness decides whether the call can run?",
  harness:
    "Which checks should the harness run after each edit to give the agent useful feedback?",
  "acceptance-criteria":
    "What evidence would let two reviewers agree that a task is complete?",
  authority:
    "Who can approve a change to the contract, and where would you record that decision?",
  "feedback-loop":
    "What observation would tell an agent to change its approach before trying again?",
  "decision-log":
    "Which trade-off did the team accept, and what evidence would make it revisit the decision?",
  "decision-reversibility":
    "Which contract change would be hardest to undo after clients adopt it?",
  "technical-debt":
    "Which shortcut would make the next change harder? How could a change probe test that prediction?",
  "reproducible-environment":
    "What would another team need to recreate before comparing benchmark results?",
  "agent-fleet":
    "Which tasks can agents run in parallel, and how much review work will arrive together?",
  "task-graph":
    "Which tasks can start as soon as the team agrees on an interface?",
  "review-budget":
    "If agents submit changes faster than reviewers can check them, where will work accumulate?",
  contract:
    "Which guarantee must both sides preserve if a client sends the same request twice?",
  rendering:
    "How could rendering cached data change both time to first display and what the user sees?",
  "state-authority":
    "If the cache and database disagree, which value should the application trust?",
  transaction:
    "Which writes must succeed or fail together to preserve the invariant?",
  invariant:
    "What must remain true after every committed transaction, even when two requests race?",
  cache:
    "When the authoritative value changes, how long may readers still see the old one?",
  idempotency:
    "If a reply is lost after a write commits, what keeps a retry from applying the change twice?",
  retry: "When could retrying a failed request delay recovery for everyone?",
  backpressure:
    "When a queue fills, which work should wait and which requests should be rejected?",
  recovery:
    "What would you measure to confirm that the service has caught up after a partition?",
  partition:
    "If two replicas lose contact, which reads or writes can still meet the consistency guarantee?",
  consistency:
    "After a write succeeds, what may the next reader see through a cache?",
  "durable-workflow":
    "After a crash, how can the workflow resume without repeating an external effect?",
  contention:
    "Why might adding workers stop increasing throughput when they all need the same lock?",
  "lusser-law":
    "If every step must succeed, when can you multiply the steps’ success probabilities?",
  reliability:
    "Which failures count against the reliability target, and over what observation window?",
};

export const graphResources: LearningResource[] = [
  {
    id: "graph-complete",
    kind: "graphic",
    title: "The complete concept graph",
    conceptIds: concepts.map(({ id }) => id),
    url: "/concepts/?view=all",
    caption:
      "Trace a path from pressure to a benchmark. Which connections suggest a claim you could test?",
    assumptions: graphAssumptions,
    images: imagePaths(
      "graph-complete",
      "The complete labelled concept graph. See graph.json or graph.md for the same connections as text.",
    ),
  },
  ...concepts.map(
    (concept): LearningResource => ({
      id: `graph-${concept.id}`,
      kind: "graphic",
      title: `${concept.title}: connections`,
      // Membership refers to the focal idea; neighboring IDs are in the graph data.
      conceptIds: [concept.id],
      url: `/concepts/?topic=${concept.id}`,
      caption: graphQuestions[concept.id]!,
      assumptions: graphAssumptions,
      images: imagePaths(
        `graph-${concept.id}`,
        `Labelled connections around ${concept.title}. Read their explanations in the concept graph data.`,
      ),
    }),
  ),
];

const figures = [
  {
    id: "course-progression",
    title: "One application, three development systems",
    conceptIds: [
      "agent",
      "agent-fleet",
      "benchmark",
      "trade-off",
      "acceptance-criteria",
    ],
    url: "/chapters/introduction/#course-progression-caption",
    caption:
      "The task stays comparatively stable while the development system changes. Learning accumulates; application code does not.",
    assumptions:
      "The course uses three fresh implementations of a shared specification. Domain knowledge and evidence carry forward; application code and implementation-specific tests do not.",
  },
  {
    id: "pressure-evidence",
    title: "From pressure to bounded evidence",
    conceptIds: [
      "scalability",
      "pressure",
      "saturation",
      "trade-off",
      "benchmark",
      "measurement-boundary",
    ],
    url: "/chapters/what-is-scalability/#figure-pressure-evidence",
    caption:
      "A scaling response remains a hypothesis until bounded evidence challenges the maintained goal, limit, and trade-off.",
    assumptions:
      "A named workload, maintained goal, measurement boundary, and conditions are needed to assess the response.",
  },
  {
    id: "dependency-failure",
    title: "An external quota becomes the availability boundary",
    conceptIds: [
      "saturation",
      "reliability",
      "cache",
      "contract",
      "pressure",
      "recovery",
    ],
    url: "/chapters/reality/#figure-dependency-failure",
    caption:
      "Production traffic was amplified into GitHub API traffic until one external quota became the availability boundary for the whole site.",
    assumptions:
      "This is the book's specific dependency-failure example. Its chain does not establish that all dependencies fail in the same way.",
  },
  {
    id: "shared-knowledge-boundary",
    title: "Knowledge and artifact ownership",
    conceptIds: [
      "contract",
      "authority",
      "harness",
      "decision-reversibility",
      "technical-debt",
    ],
    url: "/case-studies/kirjolab/#figure-shared-knowledge-boundary",
    caption:
      "In this proposed design, a deck and a manuscript can cite the same annotated paper. Each author approves the wording in their own work.",
    assumptions:
      "The projects share paper-import code today. Sharing a live store of sources and annotations is a further design proposal.",
  },
  {
    id: "coding-loop",
    title: "One iteration of a CSV export",
    conceptIds: ["feedback-loop", "acceptance-criteria"],
    url: "/chapters/scalable-development/#figure-coding-loop",
    caption:
      "An unquoted title, “Build, measure, learn”, splits one field into three. Quote the title and check the next download for exactly two fields.",
    assumptions:
      "The export includes only title and location. A reviewer checks the actual download against the agreed criteria before accepting the change.",
  },
  {
    id: "arrival-models",
    title: "Open-loop and closed-loop arrivals",
    conceptIds: ["benchmark", "throughput", "queue", "saturation"],
    url: "/chapters/benchmarking/#figure-arrival-models",
    caption:
      "Just before the first reply, four requests are in service in each run. Four closed-loop workers have no requests waiting. The open-loop generator has another sixteen waiting.",
    assumptions:
      "Each run starts empty with four service slots. Service takes one second, dispatch is on time, and every request is admitted. Closed-loop workers send again on reply. Open-loop sends are 50 milliseconds apart.",
  },
  {
    id: "little-law",
    title: "Event lifetimes and occupancy on the same clock",
    conceptIds: ["little-law", "measurement-boundary", "queue"],
    url: "/appendices/scalability-models/#figure-little-law",
    caption:
      "Four two-second event lifetimes and six one-second occupancy columns both sum to eight event-seconds. Five event-seconds fall before the cutoff at three seconds.",
    assumptions:
      "One arrival and one completion per event, no retries, and no work present before time zero. The observation windows include their start and exclude their end.",
  },
  {
    id: "commit-boundary",
    title: "A start-work request commits before the response is lost",
    conceptIds: ["state-authority", "transaction", "idempotency"],
    url: "/chapters/architecture/#figure-commit-boundary",
    caption:
      "The store confirms the commit to the API. The success reply is lost before it reaches the browser, which times out with the outcome unknown.",
    assumptions:
      "The state change, activity event, and result for operation key K are committed in one transaction. A retry can recover the result using the same key.",
  },
  {
    id: "three-connected-loops",
    title: "Three connected scalability loops",
    conceptIds: [
      "scalability",
      "pressure",
      "agent",
      "queue",
      "feedback-loop",
      "review-budget",
      "throughput",
    ],
    url: "/chapters/recap/#figure-three-connected-loops",
    caption:
      "Pressure becomes development work; accepted agent-assisted change alters the application and its next likely limit.",
    assumptions:
      "Application, development, and agentic work have distinct completion boundaries. Candidate output is not automatically accepted change.",
  },
];
export const bookGraphicResources: LearningResource[] = figures.map(
  (figure) => ({
    ...figure,
    kind: "graphic",
    images: imagePaths(figure.id, figure.caption),
  }),
);

type Activity = {
  activityVersion?: number;
  conceptIds: string[];
  caption: string;
  controls: string[];
  assumptions: string;
  predict: string;
  try: string;
  observe: string;
};

// Curated activities describe the actual gallery controls. They deliberately
// withhold a model answer so the learner can predict before operating the demo.
const activities: Record<string, Activity> = {
  "Deterministic boundary lab": {
    activityVersion: 3,
    conceptIds: ["invariant", "authority", "contract", "state-authority"],
    caption:
      "Follow accepted and rejected transitions through a delivery statechart.",
    controls: [
      "Scenario and transition actions",
      "Premature RELEASE proposal",
      "Patch B checkpoint and delayed test result",
      "Cancellation",
      "Statechart inspection",
    ],
    assumptions:
      "TESTS_PASS is a supplied event, not an executed application test. The statechart models a declared delivery protocol. It does not by itself authorize real operations or guarantee durable effects.",
    predict:
      "Which state or guard should prevent the next proposed action, and why?",
    try: "Propose RELEASE before checks pass and inspect the event history. For a second case, load the patch B checkpoint, predict what the statechart will do, and deliver patch A's delayed result.",
    observe:
      "Which patch was approved? Which patch passed its checks? Compare that evidence with the actions the statechart now permits.",
  },
  "ACID transaction lab": {
    activityVersion: 4,
    conceptIds: [
      "transaction",
      "invariant",
      "state-authority",
      "consistency",
      "recovery",
    ],
    caption:
      "Inspect lifecycle and ledger records under failed writes, concurrency, and restart.",
    controls: [
      "Example: failed write, concurrent starts, or restart",
      "Separate writes or transaction",
      "Read committed or serializable isolation",
      "Reply before or after durable commit on restart",
    ],
    assumptions:
      "These are authored ledger traces, not database execution. The restart case holds the transaction fixed and varies acknowledgement timing. The concurrency case assumes a stale application check followed by an unconditional write; the displayed conditional-write alternative is pseudocode, not executed SQL. Check the deployed store's guarantees.",
    predict:
      "Which invariant could fail between two application-managed writes?",
    try: "For failure compare separate writes and a transaction; for concurrency inspect the stale-check program before varying isolation. For restart keep the durable transaction fixed and vary reply timing.",
    observe:
      "Inspect the lifecycle and activity ledger together rather than inferring correctness from a response.",
  },
  "Cache decision lab": {
    activityVersion: 3,
    conceptIds: ["cache", "contract", "consistency", "trade-off"],
    caption:
      "Trace reuse, validation, and stale responses under different HTTP cache policies.",
    controls: [
      "Response policy",
      "Time between requests",
      "Changed origin representation",
    ],
    assumptions:
      "The first response starts at age zero. Each cache stores it only if the policy allows. Only the CDN uses the stale window. The versioned asset uses days; the other profiles share one interval in seconds.",
    predict:
      "Which policy can reuse a response without contacting the origin, and what freshness promise does that make?",
    try: "Mark the representation as changed. Compare the public summary and private dashboard at the same interval, then vary the interval.",
    observe:
      "Distinguish stored data, validation, and what the caller actually receives.",
  },
  "Web architecture lens": {
    activityVersion: 4,
    conceptIds: ["rendering", "contract", "state-authority", "trade-off"],
    caption:
      "Compare page navigation, HTML fragments, and browser-built views for the same operation.",
    controls: ["Architecture: MPA, HDA or SPA"],
    assumptions:
      "One update after initial load. Counts use the uncompressed UTF-8 sample bodies, excluding headers, scripts and transport overhead.",
    predict: "Which component builds the updated activity list?",
    try: "Switch architectures to see what the server sends after Maya starts work.",
    observe:
      "Compare the response, the part of the page that changes and where the view is rendered.",
  },
  "Editor loading": {
    activityVersion: 2,
    conceptIds: ["rendering", "latency", "trade-off"],
    caption: "Compare editor startup for a reader and an annotator.",
    controls: ["Load on page open or on selecting Annotate"],
    assumptions:
      "An empty cache, 20 kB of HTML and 80 kB of editor code. Each requested download completes; no elapsed times are modeled.",
    predict: "Which student needs the editor before finishing their task?",
    try: "Switch when the editor loads and follow both journeys.",
    observe:
      "Find unused editor work, work that can overlap with reading, and work that must finish before typing.",
  },
  "Tail latency simulator": {
    activityVersion: 2,
    conceptIds: ["latency", "benchmark", "measurement-boundary"],
    caption:
      "Compare average latency and p95 when a minority of requests take a slow path.",
    controls: [
      "Slow-path fraction",
      "Average and p95 objective",
      "Prediction and simulation",
    ],
    assumptions:
      "A constructed population of 60 records, nearest-rank p95 at rank 57. No queueing or capacity model; a passing p95 can leave three slower requests outside it.",
    predict:
      "Will the average and p95 cross the objective together when only a minority of requests become slow?",
    try: "Keep the objective fixed and compare 5% with 10% slow paths.",
    observe:
      "Inspect ordered records, rank 57 and the count missing the objective alongside average and p95.",
  },
  "Browser performance workbench": {
    conceptIds: ["benchmark", "latency", "measurement-boundary", "rendering"],
    caption:
      "Measure total time and instrumented JavaScript slices while yielding or blocking the main thread.",
    controls: [
      "Rendered event count",
      "One task or yielded batches",
      "Repeated measurements",
    ],
    assumptions:
      "Measurements are browser- and workload-specific. Frame callbacks are a scheduling proxy; slices exclude later layout and rendering.",
    predict:
      "Which strategy will have the shorter total time, and which the shorter longest JavaScript slice?",
    try: "Run both strategies five times with the same event count.",
    observe:
      "Compare distributions and timer boundaries before claiming an improvement in user-visible response.",
  },
  "OpenTelemetry trace explorer": {
    activityVersion: 4,
    conceptIds: ["observability", "latency", "measurement-boundary", "retry"],
    caption:
      "Inspect spans, timing, and retries within a simulated server request trace.",
    controls: ["Request A, B, or C", "Span selection"],
    assumptions:
      "The timeline covers server handling, excluding browser work and time outside the server span. No incoming parent context is modeled. Literal OTLP uses typed values and a more verbose envelope; a trace is not proof of every user-visible outcome.",
    predict:
      "Which span would account for the additional time in the slow or retried request?",
    try: "Select a span to read its explanation beside the timeline. Compare the failed and successful storage attempts in request C.",
    observe:
      "Relate span timing, parentage, and events to the declared request boundary.",
  },
  "Fleet trace debugger": {
    activityVersion: 2,
    conceptIds: [
      "agent-fleet",
      "authority",
      "observability",
      "benchmark",
      "state-authority",
    ],
    caption:
      "Reconcile orchestration intent, gateway decisions, and a resource ledger in a fixed synthetic teaching packet.",
    controls: [
      "Trace inspection",
      "Run attribution",
      "Physical ledger accounting",
    ],
    assumptions:
      "All logs and costs are synthetic; no models or tools execute in this demo. Count each physical row once, including failed, cancelled, and unmatched work. Missing linking evidence must remain unmatched.",
    predict:
      "Which records prove execution, and which express only an intended or authorized action?",
    try: "Attribute records to R41, R42, or unmatched using the available linking evidence.",
    observe:
      "Compare the physical ledger with orchestration intent and identify unsupported attribution.",
  },
  "Reliability chain lab": {
    activityVersion: 2,
    conceptIds: [
      "lusser-law",
      "reliability",
      "contract",
      "measurement-boundary",
    ],
    caption:
      "Calculate a required-stage chain's reliability under explicit independence and repair assumptions.",
    controls: [
      "Initial correctness",
      "Error detection",
      "Repair success",
      "Critical step count",
    ],
    assumptions:
      "Identical independent required steps; the first terminal outcome decides the run. Correlated failures or optional stages require a different model.",
    predict:
      "How will doubling the required step count affect end-to-end success if per-step behavior stays fixed?",
    try: "Keep correctness, detection, and repair fixed; compare two critical step counts.",
    observe:
      "Separate per-step success, chain success and wrong results; distinguish an already-met target from absent detection or required repair.",
  },
  "Sequential work bound": {
    conceptIds: ["amdahl-law", "agent-fleet", "review-budget", "throughput"],
    caption:
      "Inspect the ideal speedup bound when part of a fixed workload stays sequential.",
    controls: ["Parallelizable fraction", "Agent count"],
    assumptions:
      "Amdahl's ideal fixed-workload model excludes new coordination, contention, conflicts, retries, and review queues.",
    predict:
      "With 80% parallelizable work, will increasing from four to eight agents double speedup?",
    try: "Set parallelizable work to 80% and compare four and eight agents.",
    observe:
      "Inspect the unchanged sequential work and explain why accepted-change throughput is a separate claim.",
  },
  "Saturation boundary lab": {
    activityVersion: 3,
    conceptIds: [
      "saturation",
      "throughput",
      "queue",
      "backpressure",
      "pressure",
    ],
    caption:
      "Compare offered, admitted and completed event rates and move the binding limit.",
    controls: [
      "Offered load",
      "Stage capacities",
      "Limit admission to bottleneck rate",
    ],
    assumptions:
      "Steady rates, one visit per stage, and successful work. Each stage receives the previous stage’s output; excess arrivals queue locally unless admission is limited at the entrance. Bars compare local arrival rates with capacity, not measured utilization.",
    predict:
      "If you raise only the database capacity, which stage will limit completion next?",
    try: "Predict the next limit, expand the current one and compare the recorded before/after. Enable admission limiting and compare admitted, completed, queued and rejected work.",
    observe:
      "Distinguish spare capacity, zero headroom at the limit and excess demand; inspect backlog or explicit rejection and the newly limiting stage.",
  },
  "Contention curve lab": {
    activityVersion: 2,
    conceptIds: ["contention", "throughput", "saturation", "amdahl-law"],
    caption:
      "Explore a modeled capacity curve as contention and coherency costs change.",
    controls: [
      "Contention coefficient",
      "Coherency coefficient",
      "Worker concurrency",
    ],
    assumptions:
      "A parameterized Universal Scalability Law model. Coefficients require workload-specific evidence before predicting real capacity.",
    predict:
      "Will adding workers always increase capacity when coherency cost is nonzero?",
    try: "Vary concurrency with fixed costs; then set both costs to zero and distinguish an interior peak from the largest displayed value.",
    observe:
      "Identify plateau or decline where shown; a rising chart endpoint is not an optimum. Distinguish this model from Amdahl's ideal bound.",
  },
  "Orchestration control loop": {
    activityVersion: 2,
    conceptIds: [
      "feedback-loop",
      "recovery",
      "state-authority",
      "pressure",
      "contract",
    ],
    caption:
      "Follow controller actions that reconcile observed replicas with desired state.",
    controls: [
      "Desired replicas",
      "Controller and failure actions",
      "Send simulated request",
      "Roll back to v1",
    ],
    assumptions:
      "A simplified control loop; restoring replica count does not establish application correctness or recovery of durable effects.",
    predict:
      "After losing a replica, what discrepancy should the controller observe and what action should follow?",
    try: "Deploy running-but-broken v2, send a simulated request and reconcile replicas. Compare HTTP 500 with the response after rollback to v1.",
    observe:
      "Separate replica convergence from useful HTTP responses; retain failed responses in the request log.",
  },
  "Durable effect retry lab": {
    activityVersion: 3,
    conceptIds: [
      "durable-workflow",
      "retry",
      "idempotency",
      "state-authority",
      "recovery",
    ],
    caption:
      "Compare webhook retries after the receiver adds a notification but the worker fails to record completion.",
    controls: [
      "Retry trace: no deduplication, same key with atomic deduplication, or fresh key with atomic deduplication",
    ],
    assumptions:
      "All counts and history here are an in-memory model; the persisted-retry workspace exercise supplies real SQLite/process evidence. The failure is outside the workflow history boundary. Retry safety depends on the receiver atomically preserving operation identity with the effect.",
    predict:
      "If the receiver applied the effect but completion was not recorded, what could make a retry apply it twice?",
    try: "Compare the three traces. Look at which key arrives on the second attempt and whether the receiver adds another notification.",
    observe:
      "Count external effects separately from attempts and preserved workflow progress.",
  },
  "CAP partition lab": {
    conceptIds: [
      "partition",
      "consistency",
      "invariant",
      "state-authority",
      "recovery",
    ],
    caption:
      "Compare conflicting writes across a network split under quorum and local-acceptance policies.",
    controls: [
      "Quorum or accept-in-every-region policy",
      "Partition, writes, and repair actions",
    ],
    assumptions:
      "An operation-specific consistency scenario. Repair cannot retract a success response already observed by a client.",
    predict:
      "Can both sides acknowledge a conflicting start operation while preserving the declared invariant?",
    try: "Partition Helsinki from the majority, submit both writes, and compare policies before repair.",
    observe:
      "Record acknowledgments, state divergence, and what reconciliation can and cannot fix.",
  },
  "Latency budget map": {
    activityVersion: 3,
    conceptIds: ["latency", "measurement-boundary", "trade-off"],
    caption:
      "Estimate latency contributions from geography, round trips, and execution time.",
    controls: [
      "User–application and application–database distances",
      "Network multiplier",
      "Sequential query count",
      "Query and application work",
    ],
    assumptions:
      "Hypothetical timings and a propagation floor, not hardware classes or deployment advice. Batching requires identical query results, unchanged execution cost and dependencies fitting into at most two trips.",
    predict:
      "Which will matter more in your scenario: faster query execution or fewer sequential remote round trips?",
    try: "Keep placement fixed and vary query count; then keep work fixed and move the database.",
    observe:
      "Compare sequential and batched response budgets side by side, explain when batching is possible and identify omitted costs.",
  },
};

export const demoResources: LearningResource[] = demoCatalog.map((demo) => {
  const activity = activities[demo.title];
  if (!activity) throw new Error(`Missing learning activity: ${demo.title}`);
  const { predict, try: action, observe, ...metadata } = activity;
  const id = demoId(demo.title);
  return {
    ...metadata,
    id,
    kind: "demo",
    title: demo.title,
    url: `/demos/#${id}`,
    images: {
      png: `/concepts/visuals/${id}.png`,
      alt: `${demo.title}: static preview of the default demo view. ${activity.caption}`,
    },
    experiment: {
      predict,
      try: action,
      observe,
      reflect:
        "Explain which assumption makes your prediction hold, where the model might fail, and what evidence you would need from your own system.",
    },
  };
});

export const learningResources: LearningResource[] = [
  ...graphResources,
  ...bookGraphicResources,
  ...demoResources,
];
