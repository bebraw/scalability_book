“Its identifier is remembered” leaves open who remembers it.
A reader who pictures a store that checks previously recorded IDs might predict one event after the restart.
A reader who pictures a worker checking its own memory might predict two.

The counts are **one, one, then two**.
Calling the same recorder twice tests only the first two counts.
One possible rewrite is “Each recorder keeps completed request IDs in memory.
It skips a retry while it still has the ID.
After a restart, the new recorder appends a second event to the same store when the client retries.”
A second worker with a fresh recorder has the same missing knowledge.

The code suppresses sequential retries of a successfully completed request while that recorder retains its set.
Supporting retries after restart or across workers requires the authoritative store to enforce the logical command's identity together with its effects.
Persisting a key separately from the event can still leave a crash window; concurrent requests and failures during the write require further checks.
The exercise establishes a counterexample to the broad explanation and the behavior of these cases, rather than a complete retry-safety proof.
