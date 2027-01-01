"use client";

import { useEffect, useId, useRef } from "react";
import type { GlossaryEntry } from "@/lib/glossary/types";
import { formatGlossaryLabel } from "@/lib/glossary/types";
import { isPlayableAudio } from "@/lib/types";
import styles from "./TranslationBubble.module.scss";

type TranslationBubbleProps = {
  entry: GlossaryEntry;
  open: boolean;
  muted?: boolean;
  onClose: () => void;
  onPlayAudio?: () => void;
  placement?: "above" | "below";
};

export function TranslationBubble({
  entry,
  open,
  muted,
  onClose,
  onPlayAudio,
  placement = "above",
}: TranslationBubbleProps) {
  const labelId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const canPlay = Boolean(onPlayAudio && isPlayableAudio(entry.audio));

  useEffect(() => {
    if (!open) return;
    const timeout = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(timeout);
  }, [open, onClose, entry.de, entry.en]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={`${styles.bubble} ${placement === "below" ? styles.below : styles.above}`}
      role="tooltip"
      id={labelId}
    >
      <span className={styles.label} lang="en">
        {formatGlossaryLabel(entry)}
      </span>
      {canPlay ? (
        <button
          type="button"
          className={styles.speaker}
          aria-label={`Play ${entry.de}`}
          disabled={muted}
          onClick={(event) => {
            event.stopPropagation();
            onPlayAudio?.();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
