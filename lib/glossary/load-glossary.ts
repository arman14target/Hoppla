import type { Glossary, GlossaryEntry } from "./types";

function isEntry(value: unknown): value is GlossaryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as GlossaryEntry;
  return typeof entry.de === "string" && typeof entry.en === "string";
}

/** Normalize raw glossary JSON. Invalid entries are skipped. */
export function normalizeGlossary(raw: unknown): Glossary {
  if (!raw || typeof raw !== "object") return {};
  const result: Glossary = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isEntry(value)) continue;
    result[id] = {
      de: value.de,
      en: value.en,
      article: typeof value.article === "string" ? value.article : undefined,
      phrase: Boolean(value.phrase),
      audio: typeof value.audio === "string" ? value.audio : value.audio ?? null,
      image: typeof value.image === "string" ? value.image : value.image ?? null,
    };
  }
  return result;
}
