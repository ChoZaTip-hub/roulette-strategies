import { STRATEGY_DESCRIPTION_LOCALES, type StrategyDescriptionTranslationSaveInfo } from "@shared/strategyDescription";

export type { StrategyDescriptionTranslationSaveInfo };

function stripJsonFence(raw: string): string {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```\s*$/m.exec(s);
  if (fence) s = fence[1].trim();
  return s;
}

function normalizeTranslations(raw: unknown, fallback: string): Record<string, string> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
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
 * Calls OpenAI to build locale → description. On failure returns diagnostics (no throw).
 */
export async function translateStrategyDescriptionToAllLanguages(
  source: string,
): Promise<{ translations: Record<string, string> | null; meta: StrategyDescriptionTranslationSaveInfo }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const trimmed = source.trim();
  if (!trimmed) {
    return { translations: null, meta: { saved: false, reason: "empty_description" } };
  }
  if (!apiKey) {
    console.warn("[strategy-translate] OPENAI_API_KEY is missing or empty");
    return { translations: null, meta: { saved: false, reason: "no_api_key" } };
  }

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
        max_tokens: 8192,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[strategy-translate] OpenAI HTTP", res.status, errText.slice(0, 600));
      return {
        translations: null,
        meta: {
          saved: false,
          reason: "openai_http",
          httpStatus: res.status,
          detail: errText.slice(0, 500),
        },
      };
    }

    const data = (await res.json()) as {
      choices?: {
        message?: { content?: string | null };
        finish_reason?: string;
      }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
    };

    const usage = data.usage;
    if (usage) {
      console.log(
        "[strategy-translate] usage prompt=%s completion=%s total=%s",
        String(usage.prompt_tokens ?? "?"),
        String(usage.completion_tokens ?? "?"),
        String(usage.total_tokens ?? "?"),
      );
    }

    const choice0 = data.choices?.[0];
    const finishReason = choice0?.finish_reason;
    if (finishReason && finishReason !== "stop") {
      console.warn("[strategy-translate] finish_reason=%s", finishReason);
    }

    const raw = choice0?.message?.content;
    if (typeof raw !== "string" || !raw.trim()) {
      console.error("[strategy-translate] empty message.content", JSON.stringify(choice0).slice(0, 400));
      return {
        translations: null,
        meta: { saved: false, reason: "openai_no_content", detail: finishReason ? `finish_reason=${finishReason}` : undefined },
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(stripJsonFence(raw));
    } catch (e) {
      console.error("[strategy-translate] JSON.parse failed", e);
      return {
        translations: null,
        meta: {
          saved: false,
          reason: "openai_json_parse",
          detail: stripJsonFence(raw).slice(0, 600),
        },
      };
    }

    const normalized = normalizeTranslations(parsed, trimmed);
    if (!normalized) {
      console.error("[strategy-translate] normalized payload invalid (expected object with locale keys)");
      return {
        translations: null,
        meta: { saved: false, reason: "openai_json_parse", detail: "Model JSON was not an object with locale keys." },
      };
    }

    console.log("[strategy-translate] ok model=%s locales=%s", model, keys.length);
    return { translations: normalized, meta: { saved: true } };
  } catch (e) {
    console.error("[strategy-translate] network/request error", e);
    return {
      translations: null,
      meta: { saved: false, reason: "network", detail: e instanceof Error ? e.message : String(e) },
    };
  }
}
