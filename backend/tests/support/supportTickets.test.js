import test from "node:test";
import assert from "node:assert/strict";
import { createTicket, updateTicket, listTickets } from "../../src/modules/support/supportTickets.js";

test("creates ticket, assigns agent, adds reply, records history and feedback", () => {
  const t = createTicket({ tenantId: "acme", subject: "Invoice GST doubt", category: "Billing", priority: "High", attachment: { name: "inv.pdf" } });
  assert.equal(t.status, "Open");
  const u = updateTicket(t.id, { status: "Resolved", assignedTo: "Priya", comment: "Updated GSTIN.", rating: 5 });
  assert.equal(u.status, "Resolved");
  assert.equal(u.assignedTo, "Priya");
  assert.equal(u.comments.length, 1);
  assert.equal(u.rating, 5);
  assert.ok(u.history.length >= 4);
  assert.equal(listTickets("acme").length, 1);
});
