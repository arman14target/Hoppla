"use client";

import { useState } from "react";
import Image from "next/image";
import { withBasePath } from "@/lib/public-asset";
import styles from "./SagiHintButton.module.scss";

type SagiHintButtonProps = {
  iconSrc: string;
  disabled?: boolean;
  used?: boolean;
  onHint: () => void;
  compact?: boolean;
};

export function SagiHintButton({
  iconSrc,
  disabled,
  used,
  onHint,
  compact,
}: SagiHintButtonProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const isDisabled = Boolean(disabled || used);

  return (
    <button
      type="button"
      className={`${styles.button} ${compact ? styles.compact : ""} ${used ? styles.used : ""}`}
      onClick={onHint}
      disabled={isDisabled}
      aria-label={used ? "Hint already used in this scene" : "Ask Sagi for a hint"}
      title={used ? "Hint used" : "Sagi hint"}
    >
      <span className={styles.face} aria-hidden="true">
        {!imageFailed ? (
          <Image
            src={withBasePath(iconSrc)}
            alt=""
            width={32}
            height={32}
            className={styles.icon}
            onError={() => setImageFailed(true)}
            unoptimized
          />
        ) : (
          <svg viewBox="0 0 32 32" className={styles.fallback}>
            <circle cx="16" cy="16" r="15" fill="#f2c14e" />
            <circle cx="11.5" cy="14" r="2" fill="#49372d" />
            <circle cx="20.5" cy="14" r="2" fill="#49372d" />
            <path d="M11 20c1.5 2.2 8.5 2.2 10 0" fill="none" stroke="#49372d" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className={styles.label}>Hint</span>
    </button>
  );
}
