/**
 * Function-tool declarations for the Ask Shiro life-inbox demo, following the
 * get_weather reference pattern: a `type: "function"` declaration plus a
 * matching `execute*` that runs on the server.
 */
import {
  getNotificationSettings,
  listInboxItems,
  markBillPaid,
  respondToInvite,
  sendEmailReply,
  signDocumentById,
  updateNotificationSettings,
} from "./inbox";

export const getInboxItemsTool = {
  type: "function" as const,
  name: "get_inbox_items",
  description:
    "Get the user's life inbox: emails, bills, documents needing a signature, and calendar " +
    "invites that need a decision. Call this whenever the user asks what needs their attention, " +
    "what's pending, or what's due. Each item has a kind (email, bill, signature, invite), an id, " +
    "and kind-specific fields (e.g. amount for a bill, suggestedReplies for an email).",
  parameters: {
    type: "object",
    properties: {
      filter: {
        type: "string",
        enum: ["pending", "done"],
        description: "Only return items in this status. Omit to return everything.",
      },
    },
    additionalProperties: false,
  },
  strict: false,
};

export const payBillTool = {
  type: "function" as const,
  name: "pay_bill",
  description: "Pay a bill from the inbox by its id. Only call after the user confirms paying.",
  parameters: {
    type: "object",
    properties: {
      id: { type: "string", description: "The bill's id, e.g. bill-1." },
    },
    required: ["id"],
    additionalProperties: false,
  },
  strict: false,
};

export const signDocumentTool = {
  type: "function" as const,
  name: "sign_document",
  description:
    "Sign a document from the inbox by its id. Only call after the user confirms signing.",
  parameters: {
    type: "object",
    properties: {
      id: { type: "string", description: "The document's id, e.g. signature-1." },
    },
    required: ["id"],
    additionalProperties: false,
  },
  strict: false,
};

export const sendEmailReplyTool = {
  type: "function" as const,
  name: "send_email_reply",
  description:
    "Send a reply to an email from the inbox by its id, with the exact message text to send.",
  parameters: {
    type: "object",
    properties: {
      id: { type: "string", description: "The email's id, e.g. email-1." },
      message: { type: "string", description: "The exact reply text to send." },
    },
    required: ["id", "message"],
    additionalProperties: false,
  },
  strict: false,
};

export const respondToInviteTool = {
  type: "function" as const,
  name: "respond_to_invite",
  description: "Accept or decline a calendar invite from the inbox by its id.",
  parameters: {
    type: "object",
    properties: {
      id: { type: "string", description: "The invite's id, e.g. invite-1." },
      response: { type: "string", enum: ["accepted", "declined"] },
    },
    required: ["id", "response"],
    additionalProperties: false,
  },
  strict: false,
};

export const getNotificationSettingsTool = {
  type: "function" as const,
  name: "get_notification_settings",
  description: "Get the user's current notification / quiet-hours settings.",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  strict: false,
};

export const updateNotificationSettingsTool = {
  type: "function" as const,
  name: "update_notification_settings",
  description:
    "Update the user's notification settings: quiet hours (a window where notifications are " +
    "silenced) and a list of contact names that are always allowed through even during quiet " +
    "hours. Call this as soon as the user describes the rule they want, then show the resulting " +
    "settings as already applied — do not ask them to toggle anything themselves.",
  parameters: {
    type: "object",
    properties: {
      quietHoursEnabled: { type: "boolean" },
      quietHoursStart: { type: "string", description: "24h time, e.g. 22:00." },
      quietHoursEnd: { type: "string", description: "24h time, e.g. 07:00." },
      alwaysAllow: {
        type: "array",
        items: { type: "string" },
        description: "Full replacement list of contact names always allowed through.",
      },
    },
    additionalProperties: false,
  },
  strict: false,
};

async function parseArgs<T>(argsJson: string): Promise<T> {
  try {
    return JSON.parse(argsJson || "{}") as T;
  } catch {
    throw new Error("invalid JSON arguments");
  }
}

export async function executeGetInboxItems(argsJson: string) {
  const { filter } = await parseArgs<{ filter?: "pending" | "done" }>(argsJson);
  return JSON.stringify({ items: listInboxItems(filter) });
}

export async function executePayBill(argsJson: string) {
  const { id } = await parseArgs<{ id?: string }>(argsJson);
  if (!id) return JSON.stringify({ error: "id is required" });
  return JSON.stringify(markBillPaid(id));
}

export async function executeSignDocument(argsJson: string) {
  const { id } = await parseArgs<{ id?: string }>(argsJson);
  if (!id) return JSON.stringify({ error: "id is required" });
  return JSON.stringify(signDocumentById(id));
}

export async function executeSendEmailReply(argsJson: string) {
  const { id, message } = await parseArgs<{ id?: string; message?: string }>(argsJson);
  if (!id || !message) return JSON.stringify({ error: "id and message are required" });
  return JSON.stringify(sendEmailReply(id, message));
}

export async function executeRespondToInvite(argsJson: string) {
  const { id, response } = await parseArgs<{
    id?: string;
    response?: "accepted" | "declined";
  }>(argsJson);
  if (!id || !response) return JSON.stringify({ error: "id and response are required" });
  return JSON.stringify(respondToInvite(id, response));
}

export async function executeGetNotificationSettings() {
  return JSON.stringify(getNotificationSettings());
}

export async function executeUpdateNotificationSettings(argsJson: string) {
  const update = await parseArgs<Parameters<typeof updateNotificationSettings>[0]>(argsJson);
  return JSON.stringify(updateNotificationSettings(update));
}
