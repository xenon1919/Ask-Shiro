import { tool } from "@langchain/core/tools";
import { StateSchema } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { generateSystemPrompt } from "@openuidev/lang-core";
import { createAgent, createMiddleware } from "langchain";
import { z } from "zod";
import librarySpec from "./generated/spec.json";
import { requiredEnv } from "./lib/env";
import { DEFAULT_MODEL } from "./lib/models";
import { openui } from "./lib/openui";
import { executeGetWeather, getWeatherTool } from "./lib/tools/get-weather";
import {
  executeGetInboxItems,
  executeGetNotificationSettings,
  executePayBill,
  executeRespondToInvite,
  executeSendEmailReply,
  executeSignDocument,
  executeUpdateNotificationSettings,
  getInboxItemsTool,
  getNotificationSettingsTool,
  payBillTool,
  respondToInviteTool,
  sendEmailReplyTool,
  signDocumentTool,
  updateNotificationSettingsTool,
} from "./lib/tools/life-inbox-tools";

const SHIRO_INSTRUCTIONS = `You are Shiro, a life-inbox assistant. The answer is always the
interface: when the user asks what needs them, call get_inbox_items and render each pending
item as its own Card — never a plain text summary of the list. Match the card to the item kind:

- email: show who it's from and a one-line preview, then a Button per suggestedReplies entry
  labelled with that reply's first few words (e.g. "Send: 'Yes, Friday at 7 works...'"), plus a
  "Write a different reply" Button. When the user picks or dictates a reply, call
  send_email_reply with the exact text, then show a confirmation Card.
- bill: show the amount and due date, with a "Pay $X now" Button. Call pay_bill only after that
  tap, then show a confirmation Card.
- signature: show the document name and who it's from, with a "Review and sign" Button. Call
  sign_document only after that tap, then show a confirmation Card.
- invite: show who invited them and when, with "Accept" and "Decline" Buttons. Call
  respond_to_invite with the matching response, then show a confirmation Card.

For notification or quiet-hours requests (e.g. "quiet at night, but let Mum through"), parse the
rule yourself and call update_notification_settings immediately with the settings that match what
they described — never ask them to flip the toggles themselves. Then render the resulting settings
as an already-set Card (quiet hours window, always-allow list) so the screen shows the outcome, not
a form to fill in.

Keep replies to plain text only for small talk or when no inbox/settings tool applies.`;

// The generated spec carries the library and its prompt options; generateSystemPrompt takes them separately.
const { promptOptions, ...library } = librarySpec;

const getWeather = tool(
  async ({ location }, config) =>
    executeGetWeather(JSON.stringify({ location }), { signal: config.signal }),
  {
    name: "get_weather",
    description: getWeatherTool.description,
    schema: z.object({
      location: z.string().trim().min(1).describe("City or place name, e.g. Berlin."),
    }),
  },
);

const searchTools = Object.values(openui.search.tools()).map((t) =>
  tool(t.execute, { name: t.name, description: t.description, schema: t.inputSchema }),
);

const getInboxItems = tool(
  async ({ filter }) => executeGetInboxItems(JSON.stringify({ filter })),
  {
    name: getInboxItemsTool.name,
    description: getInboxItemsTool.description,
    schema: z.object({ filter: z.enum(["pending", "done"]).optional() }),
  },
);

const payBill = tool(async ({ id }) => executePayBill(JSON.stringify({ id })), {
  name: payBillTool.name,
  description: payBillTool.description,
  schema: z.object({ id: z.string().trim().min(1) }),
});

const signDocument = tool(async ({ id }) => executeSignDocument(JSON.stringify({ id })), {
  name: signDocumentTool.name,
  description: signDocumentTool.description,
  schema: z.object({ id: z.string().trim().min(1) }),
});

const sendEmailReply = tool(
  async ({ id, message }) => executeSendEmailReply(JSON.stringify({ id, message })),
  {
    name: sendEmailReplyTool.name,
    description: sendEmailReplyTool.description,
    schema: z.object({ id: z.string().trim().min(1), message: z.string().trim().min(1) }),
  },
);

const respondToInvite = tool(
  async ({ id, response }) => executeRespondToInvite(JSON.stringify({ id, response })),
  {
    name: respondToInviteTool.name,
    description: respondToInviteTool.description,
    schema: z.object({ id: z.string().trim().min(1), response: z.enum(["accepted", "declined"]) }),
  },
);

const getNotificationSettings = tool(async () => executeGetNotificationSettings(), {
  name: getNotificationSettingsTool.name,
  description: getNotificationSettingsTool.description,
  schema: z.object({}),
});

const updateNotificationSettings = tool(
  async (args) => executeUpdateNotificationSettings(JSON.stringify(args)),
  {
    name: updateNotificationSettingsTool.name,
    description: updateNotificationSettingsTool.description,
    schema: z.object({
      quietHoursEnabled: z.boolean().optional(),
      quietHoursStart: z.string().optional(),
      quietHoursEnd: z.string().optional(),
      alwaysAllow: z.array(z.string()).optional(),
    }),
  },
);

const lifeInboxTools = [
  getInboxItems,
  payBill,
  signDocument,
  sendEmailReply,
  respondToInvite,
  getNotificationSettings,
  updateNotificationSettings,
];

const CloudAgentState = new StateSchema({
  conversationId: z.string(),
  turnStart: z.number().int().nonnegative(),
  model: z.string().default(DEFAULT_MODEL),
});

function cloudModel(model: string) {
  return new ChatOpenAI({
    model,
    apiKey: requiredEnv("THESYS_API_KEY"),
    streaming: true,
    modelKwargs: { reasoning_effort: "low" },
    useResponsesApi: false,
    configuration: { baseURL: "https://api.thesys.dev/v1" },
  });
}

const selectedModel = createMiddleware({
  name: "OpenUICloudModel",
  stateSchema: CloudAgentState,
  wrapModelCall: async (request, handler) => {
    const { model } = request.state as unknown as { model: string };
    return handler({ ...request, model: cloudModel(model) });
  },
});

const persistTurn = createMiddleware({
  name: "OpenUICloudHistory",
  stateSchema: CloudAgentState,
  afterAgent: async (state) => {
    // Save the completed turn in one call: new user message, assistant messages,
    // tool calls, and tool results. Exclude all replayed history.
    await openui.langgraph.conversations.items.create(
      state.conversationId,
      state.messages.slice(state.turnStart),
    );
  },
});

/** LangGraph owns the tool loop; OpenUI Cloud provides Chat Completions. */
export const graph = createAgent({
  model: cloudModel(DEFAULT_MODEL),
  tools: [getWeather, ...searchTools, ...lifeInboxTools],
  systemPrompt: generateSystemPrompt({
    cloud: true,
    library,
    promptOptions,
    instructions: SHIRO_INSTRUCTIONS,
  }),
  stateSchema: CloudAgentState,
  middleware: [selectedModel, persistTurn],
});
