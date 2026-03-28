import { SUPPORT_KNOWLEDGE_MARKDOWN } from "./supportKnowledge";

export type SupportChatMessage = { role: "user" | "assistant"; content: string };

const ESCALATION_PATTERNS: RegExp[] = [
  /refund/i,
  /chargeback/i,
  /dispute/i,
  /возврат/i,
  /верни(те)?\s+деньг/i,
  /money\s*back/i,
  /оплат[аы]?\s+(сломал|не\s+прош|ошибк|failed|broken|error)/i,
  /payment\s+(failed|broken|error|didn'?t\s+work)/i,
  /не\s+пришл(и|о)/i,
  /scam|мошен/i,
  /lawyer|attorney|sue|court|юрист|суд/i,
  /delete\s+(my\s+)?account|удал(и|ить)\s+аккаунт/i,
  /hack|взлом/i,
];

export function userMessageSuggestsEscalation(text: string): boolean {
  const t = text.trim();
  if (t.length < 2) return false;
  return ESCALATION_PATTERNS.some((re) => re.test(t));
}

type ModelJson = {
  reply?: string;
  confidence?: number;
  escalate?: boolean;
};

function parseModelJson(raw: string): ModelJson {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```\s*$/m.exec(s);
  if (fence) s = fence[1].trim();
  try {
    return JSON.parse(s) as ModelJson;
  } catch {
    return { reply: raw, confidence: 0.3, escalate: true };
  }
}

export type SupportChatResult = {
  reply: string;
  showContactForm: boolean;
  suggestEscalation: boolean;
  aiUnavailable: boolean;
};

export async function runSupportChat(
  messages: SupportChatMessage[],
  localeHint: string,
): Promise<SupportChatResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return {
      reply: "",
      showContactForm: true,
      suggestEscalation: true,
      aiUnavailable: true,
    };
  }

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const keywordEscalate = lastUser ? userMessageSuggestsEscalation(lastUser.content) : false;

  const model = process.env.OPENAI_SUPPORT_MODEL?.trim() || "gpt-4o-mini";
  const systemPrompt = `You are the official support assistant for SpinStrategy (roulette strategy education / session helper website).

Use ONLY the knowledge base below. If the user's question cannot be answered from it, set "escalate" to true and give a short reply asking them to use the in-app "Contact support" form or email info@spin-strategy.io.

Also set "escalate" to true for payment disputes, refunds, chargebacks, legal issues, account deletion requests, or security incidents — you only provide general guidance from the FAQ.

Respond in the same language the user is using (locale hint: ${localeHint || "en"}).

Return a single JSON object ONLY, no markdown fences:
{"reply":"string (plain text, can use short line breaks)","confidence":0.0-1.0,"escalate":boolean}

confidence: how well the knowledge base covers the answer (high 0.85+ if fully covered).

KNOWLEDGE BASE:
---
${SUPPORT_KNOWLEDGE_MARKDOWN}
---`;

  const openaiMessages = [
    { role: "system" as const, content: systemPrompt },
    ...messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content.slice(0, 8000) })),
  ];

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: openaiMessages,
      temperature: 0.3,
      max_tokens: 800,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[support-chat] OpenAI error", res.status, errText.slice(0, 500));
    return {
      reply: "",
      showContactForm: true,
      suggestEscalation: true,
      aiUnavailable: false,
    };
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content ?? "";
  const parsed = parseModelJson(content);
  const reply = typeof parsed.reply === "string" && parsed.reply.trim() ? parsed.reply.trim() : "Please use the contact form below — our team will help you.";
  const confidence = typeof parsed.confidence === "number" && Number.isFinite(parsed.confidence) ? parsed.confidence : 0.5;
  const modelEscalate = parsed.escalate === true;
  const lowConfidence = confidence < 0.45;

  const showContactForm = keywordEscalate || modelEscalate || lowConfidence;
  const suggestEscalation = showContactForm;

  return {
    reply,
    showContactForm,
    suggestEscalation,
    aiUnavailable: false,
  };
}
