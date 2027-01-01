export type GlossaryEntry = {
  de: string;
  en: string;
  article?: string;
  phrase?: boolean;
  audio?: string | null;
  image?: string | null;
};

export type Glossary = Record<string, GlossaryEntry>;

export type TextToken =
  | { type: "text"; value: string }
  | { type: "word"; value: string; wordId: string; entry: GlossaryEntry };

export function formatGlossaryLabel(entry: GlossaryEntry): string {
  const german = entry.article ? `${entry.article} ${entry.de}` : entry.de;
  return `${german} – ${entry.en}`;
}
