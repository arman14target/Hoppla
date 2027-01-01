"use client";

import styles from "./HeartBar.module.scss";

type HeartBarProps = {
  hearts: number;
  totalHearts: number;
  numScenes: number;
  justLost?: boolean;
};

const heartPath =
  "M12 21s-9.2-5.7-9.2-11.6A5.1 5.1 0 0 1 12 6.2a5.1 5.1 0 0 1 9.2 3.2C21.2 15.3 12 21 12 21Z";

export function HeartBar({
  hearts,
  totalHearts,
  numScenes,
  justLost = false,
}: HeartBarProps) {
  const heartsPerPair = 2;
  const pairCount = Math.max(numScenes, Math.ceil(totalHearts / heartsPerPair));
  const lostHeartIndex = justLost ? hearts : -1;
  const pairs = Array.from({ length: pairCount }, (_, pairIndex) => {
    return Array.from({ length: heartsPerPair }, (_, heartInPair) => {
      const heartIndex = pairIndex * heartsPerPair + heartInPair;
      return heartIndex < hearts;
    });
  });

  return (
    <div
      className={[styles.bar, pairCount > 2 ? styles.compact : ""].filter(Boolean).join(" ")}
      role="img"
      aria-label={`${hearts} of ${totalHearts} hearts remaining`}
    >
      <span className={styles.pairs} aria-hidden="true">
        {pairs.map((pair, pairIndex) => (
          <span key={pairIndex} className={styles.pair}>
            {pair.map((isFull, heartInPair) => {
              const heartIndex = pairIndex * heartsPerPair + heartInPair;
              const justLostThis = heartIndex === lostHeartIndex;
              return (
                <svg
                  key={heartIndex}
                  className={[
                    styles.heart,
                    isFull ? styles.full : styles.lost,
                    justLostThis ? styles.justLost : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  viewBox="0 0 24 24"
                  fill={isFull ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth={isFull ? "1.4" : "2.1"}
                  strokeLinejoin="round"
                >
                  <path d={heartPath} />
                </svg>
              );
            })}
          </span>
        ))}
      </span>
      <span className={styles.count} aria-hidden="true">
        {hearts}
        <small>/{totalHearts}</small>
      </span>
    </div>
  );
}
