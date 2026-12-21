## Chapter purpose

- Give students a conceptual model that separates consumer, representation, execution, and authority from the locations where those roles can run.
- Compare server, cloud, managed-service, and edge placement by the pressure relieved and obligation introduced.
- Show how rendering, data authority, and caching interact with those placement choices.
- Introduce API contracts as long-lived interfaces between independently changing parts and agents as an additional consumer assumption rather than a new tier.
- Connect the progression to the event tracking project and prepare students to make and explain architectural choices in implementation B.

## Teaching sequence

1. Compare the tracker’s instructions, activity feed and hypothetical drawing surface.
   Use the holotypes to elicit constraints before naming technologies.
2. Trace Maya’s start request and Lee’s read.
   Ask where the work runs and which record settles the outcome if the acknowledgement is lost.
3. Use the architecture lens to distinguish document navigation, response format and who supplies the next action.
   In Ait’s broadcast experiment, ask whether open connections are a useful measure of timely delivery.
4. Contrast independent claims with retries of a single claim.
   The one-person claim rule is illustrative, not an additional project requirement.
5. Test the five-second freshness promise against Lee’s two observations.
   Distinguish elapsed time from session order and check versions when the same count can recur.
6. Ask what an agent using the application can discover and what a coding agent’s compiler can reject.
   BRHC demonstrates typed constructs.
   The proposed comparison of coding-agent outcomes is a separate experiment.
7. Revisit the architecture through a workflow change and a decision record.
   Distinguish the author’s Cloudflare default from the constraints of the teams’ own applications.
8. Use the final table to connect an architectural decision to a check for implementation B.
   Keep the existing ownership card and phase evidence requirements.

Appendix B covers crawler policy, cache keys, HTTP directives and validation, transaction isolation and the event-view rebuild.

## Notes for further development

- Consider turning the opening roles table and request trace into one shared visual if the conceptual model still feels too textual after editing.
- Consider adding one documented application that deliberately retained an origin-centered or owned-server architecture so the progression does not imply that cloud adoption is inevitable.
- Keep the placement comparison focused on what responsibility moved, which pressure motivated the move, and which obligation appeared next.
- Recast the architecture artifact as a per-build artifact with a shared notation or template.
  Students should be able to place the three diagrams side by side in the final comparison.
- Keep API behavior and core data semantics stable in the common acceptance suite while allowing internal architecture to differ.
  This creates a meaningful comparison without forcing identical implementations.
- Replace questions about which interface survives into the “next phase” with questions about which interface should remain invariant across independent builds and why.
- Use the cross-team review to test whether diagrams, decisions, and running behavior agree.
  The review should report disagreement rather than inherit responsibility for repairing it.
- Keep the chapter suitable for reading before lecture 4. In class, prefer comparing submitted implementation A diagrams and request paths over repeating the full chapter as a lecture.
- Obsidian candidate: `Clippings/_Processed/Emerging trends in software architecture from the practitioner’s perspective A five-year review.md` could provide a practitioner-facing reference for why cloud native, Kubernetes, serverless, containers, DevOps, AI, and observability keep appearing in architecture discussions.
  It may work best as context, not as a technology checklist students should copy.
- Obsidian candidate: `Clippings/_Processed/Durable Execution Solutions.md` could be used later in the chapter or previewed here as an example of architecture shaped by retries, task queues, timers, state recovery, and long-running workflows.

## Drafting scaffold moved from reader content

- This chapter should connect the course project to the web as an architectural environment.
- The central claim could be: web architecture is not neutral plumbing.
  It gives us constraints and affordances, and scalable systems are built by working with those constraints rather than pretending they do not exist.

### Why web architecture matters

Ideas to develop:

- A local app can hide many problems because everything is close together.
  A web app cannot.
- Every request crosses a boundary: process, machine, network, organization, or trust.
- Latency, retries, partial failure, caching, and authentication are architectural facts.
- Frontend and backend code change at different speeds and often have different owners.
- APIs become commitments.
  Once clients depend on them, changing them becomes expensive.

Possible event tracking example:

- Recording an event looks simple in the UI, but it crosses the browser, network, authentication layer, API handler, validation logic, storage layer, and possibly analytics.
- Each boundary can fail or interpret data differently.
- A scalable design makes these boundaries explicit.

### Basic shape outline

1. Client
   - Browser, mobile client, admin dashboard, or integration.
   - Responsible for interaction, local state, and user feedback.
2. Server
   - Receives requests, validates intent, applies business rules, and coordinates storage.
3. Data store
   - Persists state, events, users, domain entities, and derived views.
4. External services
   - Authentication, email, analytics, payments, object storage, queues, or monitoring.
5. Operations layer
   - Deployment, configuration, logs, metrics, alerts, and incident response.

Development idea: use the same event recording action and trace it through each layer.

### Web constraints outline

Potential subsections:

- **Latency**: why physical distance and network hops matter.
- **Partial failure**: why the client, server, database, and third-party services can disagree.
- **Concurrency**: why two users can act at the same time and produce unexpected states.
- **Caching**: why caches improve performance but complicate freshness and invalidation.
- **Security boundaries**: why every client input must be treated as untrusted.
- **Compatibility**: why deployed clients and existing API consumers cannot be updated instantly.

### Delivery note

- The chapter is primarily reading and analysis rather than a second large deliverable.
