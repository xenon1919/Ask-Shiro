/**
 * Mock "life inbox" data and actions for the Ask Shiro demo.
 *
 * Everything lives in memory on the server process, reset on restart. Each
 * action tool mutates the matching item and returns its new state so the
 * model can render a confirmation instead of just a toolResult.
 */

type InboxKind = "email" | "bill" | "signature" | "invite";

interface InboxItemBase {
  id: string;
  kind: InboxKind;
  title: string;
  from: string;
  dueLabel: string;
  status: "pending" | "done";
}

interface EmailItem extends InboxItemBase {
  kind: "email";
  preview: string;
  suggestedReplies: string[];
}

interface BillItem extends InboxItemBase {
  kind: "bill";
  amount: number;
  currency: string;
}

interface SignatureItem extends InboxItemBase {
  kind: "signature";
  documentName: string;
}

interface InviteItem extends InboxItemBase {
  kind: "invite";
  when: string;
}

type InboxItem = EmailItem | BillItem | SignatureItem | InviteItem;

const inbox: InboxItem[] = [
  {
    id: "email-1",
    kind: "email",
    title: "Dinner Friday?",
    from: "Priya Shah",
    dueLabel: "received 2h ago",
    status: "pending",
    preview: "Hey! Are we still on for dinner Friday at 7? Let me know if that still works.",
    suggestedReplies: [
      "Yes, Friday at 7 works great, see you then!",
      "Can we push it to 7:30? Everything else works.",
      "Friday's tough for me this week, can we do next week instead?",
    ],
  },
  {
    id: "bill-1",
    kind: "bill",
    title: "Electric bill",
    from: "City Power & Light",
    dueLabel: "due Dec 24",
    status: "pending",
    amount: 142.5,
    currency: "USD",
  },
  {
    id: "signature-1",
    kind: "signature",
    title: "Lease renewal",
    from: "Maple Court Apartments",
    dueLabel: "due Dec 28",
    status: "pending",
    documentName: "2027 Lease Renewal Agreement",
  },
  {
    id: "invite-1",
    kind: "invite",
    title: "Design sync",
    from: "Jordan Lee",
    dueLabel: "Fri, Dec 20 · 3:00 PM",
    status: "pending",
    when: "Friday, December 20 at 3:00 PM",
  },
];

const byId = (id: string) => inbox.find((item) => item.id === id);

export function listInboxItems(filter?: "pending" | "done") {
  const items = filter ? inbox.filter((item) => item.status === filter) : inbox;
  return items.map((item) => ({ ...item }));
}

export function getInboxItem(id: string) {
  const item = byId(id);
  return item ? { ...item } : null;
}

export function markBillPaid(id: string) {
  const item = byId(id);
  if (!item || item.kind !== "bill") return { error: `No bill with id "${id}"` };
  item.status = "done";
  return { ...item, confirmation: `Paid $${item.amount.toFixed(2)} to ${item.from}.` };
}

export function signDocumentById(id: string) {
  const item = byId(id);
  if (!item || item.kind !== "signature") return { error: `No document with id "${id}"` };
  item.status = "done";
  return { ...item, confirmation: `Signed "${item.documentName}" and sent it to ${item.from}.` };
}

export function sendEmailReply(id: string, message: string) {
  const item = byId(id);
  if (!item || item.kind !== "email") return { error: `No email with id "${id}"` };
  if (!message.trim()) return { error: "message is required" };
  item.status = "done";
  return { ...item, sentMessage: message, confirmation: `Sent to ${item.from}: "${message}"` };
}

export function respondToInvite(id: string, response: "accepted" | "declined") {
  const item = byId(id);
  if (!item || item.kind !== "invite") return { error: `No invite with id "${id}"` };
  item.status = "done";
  return {
    ...item,
    response,
    confirmation:
      response === "accepted"
        ? `Accepted "${item.title}" with ${item.from} on ${item.when}.`
        : `Declined "${item.title}" with ${item.from}.`,
  };
}

// --- Notification settings, for the "quiet at night but let Mum through" case ---

interface NotificationSettings {
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  alwaysAllow: string[];
}

const notificationSettings: NotificationSettings = {
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
  alwaysAllow: [],
};

export function getNotificationSettings() {
  return { ...notificationSettings, alwaysAllow: [...notificationSettings.alwaysAllow] };
}

export function updateNotificationSettings(update: {
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  alwaysAllow?: string[];
}) {
  if (update.quietHoursEnabled !== undefined) {
    notificationSettings.quietHoursEnabled = update.quietHoursEnabled;
  }
  if (update.quietHoursStart) notificationSettings.quietHoursStart = update.quietHoursStart;
  if (update.quietHoursEnd) notificationSettings.quietHoursEnd = update.quietHoursEnd;
  if (update.alwaysAllow) notificationSettings.alwaysAllow = update.alwaysAllow;
  return getNotificationSettings();
}
