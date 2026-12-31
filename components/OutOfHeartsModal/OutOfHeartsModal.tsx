"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { versionedAsset } from "@/lib/asset-versions";
import { withBasePath } from "@/lib/public-asset";
import styles from "./OutOfHeartsModal.module.scss";

function subscribeNoop() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

type OutOfHeartsModalProps = {
  totalHearts: number;
  onRestart: () => void;
};

const heartPath =
  "M12 21s-9.2-5.7-9.2-11.6A5.1 5.1 0 0 1 12 6.2a5.1 5.1 0 0 1 9.2 3.2C21.2 15.3 12 21 12 21Z";

export function OutOfHeartsModal({ totalHearts, onRestart }: OutOfHeartsModalProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  const cardRef = useRef<HTMLElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isClient) return;

    const prevFocused = document.activeElement as HTMLElement;
    restartRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.key === "Tab") {
        e.preventDefault();
        restartRef.current?.focus();
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        restartRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);

    const appEl = document.querySelector("[data-app-shell]");
    if (appEl) {
      appEl.setAttribute("inert", "");
      appEl.setAttribute("aria-hidden", "true");
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      if (appEl) {
        appEl.removeAttribute("inert");
        appEl.removeAttribute("aria-hidden");
      }
      prevFocused?.focus?.();
    };
  }, [isClient]);

  const numPairs = totalHearts / 2;
  const pairs = Array.from({ length: numPairs }, () => [false, false]);

  if (!isClient) return null;

  return createPortal(
    <div className={styles.overlay} role="presentation">
      <section
        ref={cardRef}
        className={styles.card}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="oh-title"
        aria-describedby="oh-text"
        tabIndex={-1}
      >
        <div className={styles.art}>
          <Image
            src={withBasePath(versionedAsset("/scenes/im-cafe/s1-main.png"))}
            alt="Sago worn out while Sagi cheers him on"
            fill
            sizes="480px"
            style={{ objectFit: "cover", objectPosition: "center 35%" }}
          />
          <div className={styles.heartsFloat} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={heartPath} />
            </svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={heartPath} />
            </svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={heartPath} />
            </svg>
          </div>
        </div>
        <div className={styles.content}>
          <h2 id="oh-title">Out of hearts!</h2>
          <p id="oh-text" className={styles.text}>
            Sago and Sagi need another try. Start the café story again with all {totalHearts} hearts.
          </p>
          <p className={styles.de} lang="de">
            Hoppla! Versuchen wir es noch einmal.
          </p>
          <div
            className={styles.hearts}
            role="img"
            aria-label={`0 of ${totalHearts} hearts remaining`}
          >
            <span className={styles.pairs}>
              {pairs.map((pair, pairIndex) => (
                <span key={pairIndex} className={styles.pair}>
                  {pair.map((_, heartIndex) => (
                    <svg
                      key={heartIndex}
                      className={styles.heart}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    >
                      <path d={heartPath} />
                    </svg>
                  ))}
                </span>
              ))}
            </span>
          </div>
          <button
            ref={restartRef}
            type="button"
            className={styles.restart}
            onClick={onRestart}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Restart story</span>
            <small lang="de">Nochmal von vorn</small>
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}
