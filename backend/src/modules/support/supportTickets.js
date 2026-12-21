const tickets = [];

export function createTicket({ tenantId = "alpha", subject, category = "Billing", priority = "Medium", attachment = null, createdBy = "owner@acme.io" }) {
  if (!subject) throw new Error("Subject is required");
  const now = new Date().toISOString();
  const ticket = {
    id: `TKT-${1000 + tickets.length + 1}`,
    tenantId,
    subject,
    category,
    priority,
    assignedTo: "Support Agent 1",
    status: "Open",
    attachment,
    rating: null,
    comments: [],
    history: [{ event: "CREATED", by: createdBy, at: now }],
    createdAt: now,
  };
  tickets.unshift(ticket);
  return ticket;
}

export function updateTicket(id, { status, assignedTo, comment, by = "agent@tenantos.io", rating } = {}) {
  const t = tickets.find((x) => x.id === id);
  if (!t) throw new Error("Ticket not found");
  const at = new Date().toISOString();
  if (status) { t.status = status; t.history.push({ event: `STATUS_${status.toUpperCase()}`, by, at }); }
  if (assignedTo) { t.assignedTo = assignedTo; t.history.push({ event: `ASSIGNED_${assignedTo}`, by, at }); }
  if (comment) { t.comments.push({ by, text: comment, at }); t.history.push({ event: "COMMENT_ADDED", by, at }); }
  if (rating >= 1 && rating <= 5) { t.rating = rating; t.history.push({ event: `FEEDBACK_${rating}_STARS`, by, at }); }
  return t;
}

export function listTickets(tenantId) {
  return tenantId ? tickets.filter((t) => t.tenantId === tenantId) : tickets;
}
