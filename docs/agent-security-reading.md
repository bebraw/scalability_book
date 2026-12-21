# Agent security readings

Chapter 7 explains who may authorize a delegated action.
OWASP shows how to enforce that decision with a file reader restricted to permitted directories. [Map authority and acceptance](/chapters/agent-fleets/#map-authority-and-acceptance) · [OWASP on tool permissions](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html#1-tool-security-least-privilege)

## External contribution policies

Private read permission covers inspecting the repository.
Before asking the agent to draft an issue, check whether the project permits AI-written public text and whether the material is cleared for disclosure.
Before submitting an issue or patch, check what the receiving project allows you to do with private assistance, who may write the public text, what you must disclose and who will answer maintainers’ questions. [Course guidelines for external contributions](/project/introduction/#follow-external-contribution-policies)

## Fleet trace debugger

::label[demo-fleet-trace-debugger]

Match a delegated task to the requests it made and account for retries and cancelled work. [Open the fleet trace debugger](/demos/#demo-fleet-trace-debugger)
If a request started after the parent task was cancelled, check when the worker received the cancellation, whether it retained tool access and whether a queued retry still had permission to run.
Distinguish those cases from a request already in flight.
