"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import type { Glossary } from "@/lib/glossary/types";
import { tokenizeGerman } from "@/lib/glossary/tokenize";
import { audioController } from "@/lib/audio/controller";
import { isPlayableAudio } from "@/lib/types";
import { TranslationBubble } from "@/components/TranslationBubble";
import styles from "./TappableText.module.scss";

type TappableTextProps = {
  text: string;
  glossary: Glossary | null;
  muted?: boolean;
  className?: string;
  lang?: string;
  onWordLookedUp?: (wordId: string) => void;
  /** Glossary id to visually emphasize (Sagi hint highlight). */
  highlightWordId?: string | null;
};

export function TappableText({
  text,
  glossary,
  muted,
  className,
  lang = "de",
  onWordLookedUp,
  highlightWordId = null,
}: TappableTextProps) {
  const tokens = useMemo(() => tokenizeGerman(text, glossary), [text, glossary]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeText, setActiveText] = useState(text);
  const groupId = useId();

  if (text !== activeText) {
    setActiveText(text);
    setOpenId(null);
  }

  const close = useCallback(() => setOpenId(null), []);

  useEffect(() => {
    if (!openId) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest(`[data-tappable-group="${groupId}"]`)) return;
      close();
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [openId, close, groupId]);

  const playWord = useCallback(
    (audioPath: string | null | undefined) => {
      if (muted || !isPlayableAudio(audioPath)) return;
      if (!audioController.isUnlocked()) audioController.unlock();
      audioController.playOne(audioPath);
    },
    [muted]
  );

  if (!glossary || tokens.every((token) => token.type === "text")) {
    return (
      <span className={className} lang={lang}>
        {text}
      </span>
    );
  }

  return (
    <span className={`${styles.line} ${className ?? ""}`} lang={lang} data-tappable-group={groupId}>
      {tokens.map((token, index) => {
        if (token.type === "text") {
          return <span key={`${index}-${token.value}`}>{token.value}</span>;
        }

        const isOpen = openId === `${token.wordId}-${index}`;
        const isHighlighted = Boolean(
          highlightWordId && token.wordId === highlightWordId
        );
        return (
          <span key={`${index}-${token.wordId}`} className={styles.wordWrap}>
            <button
              type="button"
              className={`${styles.word} ${isOpen ? styles.open : ""} ${isHighlighted ? styles.highlighted : ""}`}
              aria-expanded={isOpen}
              aria-label={`${token.value}: show English`}
              onClick={(event) => {
                event.stopPropagation();
                if (isOpen) {
                  close();
                  return;
                }
                setOpenId(`${token.wordId}-${index}`);
                onWordLookedUp?.(token.wordId);
                playWord(token.entry.audio);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
            >
              {token.value}
            </button>
            <TranslationBubble
              entry={token.entry}
              open={isOpen}
              muted={muted}
              onClose={close}
              onPlayAudio={() => playWord(token.entry.audio)}
              placement="above"
            />
          </span>
        );
      })}
    </span>
  );
}
