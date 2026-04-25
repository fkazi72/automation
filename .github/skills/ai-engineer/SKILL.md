---
name: ai-engineer
description: 'Design, build, optimize, and productionize scalable and efficient AI agents. Use for agent architecture, tool orchestration, memory design, RAG, evaluation, reliability, observability, cost optimization, and deployment planning.'
argument-hint: 'Describe the agent goal, constraints, and target environment'
user-invocable: true
disable-model-invocation: false
---

# AI Engineer

Build scalable, efficient AI agents from idea to production readiness.

## When To Use
- You need a new AI agent architecture for a product or workflow.
- You need to improve latency, cost, quality, or reliability of an existing agent.
- You need evaluation, guardrails, monitoring, and rollout planning.
- You need a repeatable engineering process for multi-agent systems.

## Inputs To Collect First
- Objective: What exact business or user outcome should the agent produce?
- Workload profile: expected request volume, peak QPS, context size, and concurrency.
- Constraints: latency target, budget per request/day, compliance and data boundaries.
- Environment: model providers, tool stack, infra/runtime, and deployment target.
- Risk tolerance: acceptable failure modes and escalation requirements.

## Default Assumptions
- Prefer single-agent architecture first; introduce planner-executor or multi-agent only when complexity or reliability requires it.
- Prefer local/open-source model and retrieval stack first when constraints allow.
- Keep latency and budget targets user-supplied per request unless explicitly provided.

## Procedure
1. Define the task contract.
   - Write clear success/failure outputs, required inputs, and non-goals.
   - Specify acceptance tests in plain language before implementation.
2. Select architecture pattern.
   - Single-agent first if workflow is mostly linear and tool set is small.
   - Planner-executor if task decomposition improves reliability.
   - Multi-agent if specialized roles and isolation are required.
   - Event-driven/asynchronous if long-running tools or human handoff is required.
3. Choose model and context strategy.
   - Start with a local/open-source baseline model, then escalate to hosted models only if quality/SLO targets are not met.
   - Pick baseline model by quality-latency-cost fit.
   - Define context budget and truncation policy.
   - Add retrieval only if static prompts are insufficient.
4. Design tool orchestration.
   - Define each tool contract: input schema, timeout, retries, idempotency, and error mapping.
   - Add circuit breakers and bounded retry policies.
   - Enforce tool calling policy for safety-critical operations.
5. Design memory and state.
   - Separate ephemeral session state, durable memory, and external source-of-truth data.
   - Define write conditions and retention policy.
   - Add conflict resolution for concurrent updates.
6. Build prompt and policy layers.
   - Create system policy, task template, and output schema requirements.
   - Include refusal and escalation paths for unsafe or ambiguous actions.
7. Implement evaluation harness.
   - Create representative dataset with easy, edge, adversarial, and long-context cases.
   - Track pass rate, hallucination rate, tool error rate, latency, and cost.
   - Add regression suite for every shipped fix.
8. Optimize iteratively.
   - Improve bottlenecks in this order: correctness, reliability, latency, then cost.
   - Use caching, model tiering, batching, and retrieval pruning where appropriate.
9. Productionize and observe.
   - Add tracing, structured logs, metrics, and runbooks.
   - Define SLOs and alerts for quality, latency, and failures.
   - Plan progressive rollout with canaries and rollback criteria.

## Decision Rules
- If the agent fails on factual tasks, prioritize retrieval quality before changing model size.
- If latency is high with good quality, reduce context and tool hops before model downgrade.
- If cost is high with acceptable quality, apply caching and small-model routing first.
- If failure impact is high, require human approval for irreversible actions.
- If tool reliability is below target, add retries with jitter and fallback paths before prompt tuning.

## Quality Gates
- Functional: meets task contract on representative test set.
- Reliability: graceful handling of tool timeouts, malformed responses, and partial outages.
- Safety: policy checks block unsafe actions and produce clear escalation output.
- Performance: latency and throughput meet target under expected load.
- Cost: average and p95 cost remain within budget.
- Operability: traces, metrics, and alerts can explain failures end to end.

## Completion Checklist
- Architecture decision recorded with trade-offs.
- Tool and memory contracts documented.
- Evaluation suite exists and is runnable.
- Baseline metrics captured (quality, latency, cost, reliability).
- Rollout plan and rollback triggers defined.

## Output Format For This Skill
Produce a concise implementation brief containing:
- Proposed architecture and why it fits constraints.
- Tool, memory, and policy design.
- Evaluation plan and target metrics.
- Optimization and rollout plan.
- Top risks with mitigations.

## Example Prompts
- /ai-engineer Build a customer-support triage agent with CRM and ticketing tools under 2s p95 latency.
- /ai-engineer Optimize my existing RAG agent for 40% lower cost with no quality regression.
- /ai-engineer Design a multi-agent workflow for code review with approval gates and audit logs.