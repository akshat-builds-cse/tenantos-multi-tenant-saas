export function runWorkflow({ trigger, steps = [], context = {} }) {
  const trace = [];
  for (const step of steps) {
    if (step.enabled === false) {
      trace.push({ step: step.action, status: "SKIPPED" });
      continue;
    }
    trace.push({ step: step.action, status: "EXECUTED", trigger, tenantId: context.tenantId || "alpha", at: new Date().toISOString() });
  }
  return { trigger, executedCount: trace.filter((t) => t.status === "EXECUTED").length, trace };
}
