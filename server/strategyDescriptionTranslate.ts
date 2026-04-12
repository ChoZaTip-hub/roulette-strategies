import { STRATEGY_DESCRIPTION_LOCALES } from "@shared/strategyDescription";

function stripJsonFence(raw: string): string {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```\s*$/m.exec(s);
  if (fence) s = fence[1].trim();
  return s;
}

function normalizeTranslations(raw: unknown, fallback: string): Record<string, string> | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const out: Record<string, string> = {};
  const fb = fallback.trim();
  for (const k of STRATEGY_DESCRIPTION_LOCALES) {
    const v = o[k];
    if (typeof v === "string" && v.trim()) out[k] = v;
    else if (fb) out[k] = fb;
    else out[k] = "";
  }
  return out;
}

/**
 * Returns a map locale → translated description, or null if the API key is missing or the model output is invalid.
 */
export async function translateStrategyDescriptionToAllLanguages(
  source: string,
): Promise<Record<string, string> | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const trimmed = source.trim();
  if (!apiKey || !trimmed) return null;

  const keys = [...STRATEGY_DESCRIPTION_LOCALES];
  const model = process.env.OPENAI_STRATEGY_TRANSLATE_MODEL?.trim() || "gpt-4o-mini";
  const prompt = `You translate short roulette-strategy descriptions for a multilingual website.

Return ONE JSON object with exactly these keys (use these exact ASCII key strings, no extras):
${keys.map((k) => JSON.stringify(k)).join(", ")}

Each value must be the description in that language: same meaning, natural for native speakers. Preserve intentional line breaks as \\n where appropriate. Do not add disclaimers or meta text.

Source (may be any language):
---
${trimmed.slice(0, 6000)}
---`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system" as const,
            content: "You reply with a single JSON object only, no markdown fences.",
          },
          { role: "user" as const, content: prompt },
        ],
        temperature: 0.35,
        max_tokens: 4096,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[strategy-translate] OpenAI error", res.status, errText.slice(0, 500));
      return null;
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content;
    if (typeof raw !== "string") return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(stripJsonFence(raw));
    } catch {
      console.error("[strategy-translate] JSON parse failed");
      return null;
    }

    const normalized = normalizeTranslations(parsed, trimmed);
    if (!normalized) return null;
    return normalized;
  } catch (e) {
    console.error("[strategy-translate] request failed", e);
    return null;
  }
}
