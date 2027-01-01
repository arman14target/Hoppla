"use client";

import Link from "next/link";
import Image from "next/image";
import type { StoryMeta } from "@/lib/data/stories";
import { getSceneCount, getHeartCount } from "@/lib/data/stories";
import { withBasePath } from "@/lib/public-asset";
import { audioController } from "@/lib/audio/controller";
import styles from "./StoryCard.module.scss";

type StoryCardProps = {
  story: StoryMeta;
  featured?: boolean;
};

function HeartPairs({ count }: { count: number }) {
  const pairs = Math.ceil(count / 2);
  return (
    <div className={styles.lifePairs}>
      {Array.from({ length: pairs }).map((_, i) => (
        <span key={i} className={styles.lifePair}>
          <svg
            className={styles.lifeHeart}
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 21s-9.2-5.7-9.2-11.6A5.1 5.1 0 0 1 12 6.2a5.1 5.1 0 0 1 9.2 3.2C21.2 15.3 12 21 12 21Z" />
          </svg>
          {i * 2 + 1 < count && (
            <svg
              className={styles.lifeHeart}
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 21s-9.2-5.7-9.2-11.6A5.1 5.1 0 0 1 12 6.2a5.1 5.1 0 0 1 9.2 3.2C21.2 15.3 12 21 12 21Z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

export function StoryCard({ story, featured = false }: StoryCardProps) {
  const sceneCount = getSceneCount(story);
  const heartCount = getHeartCount(story);

  if (story.status === "comingSoon") {
    return (
      <article
        className={`${styles.card} ${styles.locked}`}
        aria-labelledby={`${story.id}-title`}
      >
        <div className={styles.art}>
          <Image
            src={withBasePath(story.thumbnail)}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 600px) 112px, 128px"
            className={styles.thumbnail}
          />
          <span className={styles.lock} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2.5" />
            </svg>
          </span>
        </div>
        <div className={styles.body}>
          <span className={styles.soon}>Coming soon</span>
          <h2 id={`${story.id}-title`} lang="de" className={styles.title}>
            {story.title}
          </h2>
          <p className={styles.subtitle}>{story.subtitle}</p>
          <p className={styles.lockedNote}>{story.description}</p>
        </div>
      </article>
    );
  }

  const cardClass = featured ? `${styles.card} ${styles.featured}` : styles.card;

  return (
    <article className={cardClass} aria-labelledby={`${story.id}-title`}>
      <div className={styles.art}>
        <Image
          src={withBasePath(story.thumbnail)}
          alt={`${story.title} - ${story.subtitle}`}
          fill
          sizes="(max-width: 600px) 100vw, 640px"
          className={styles.thumbnail}
          priority={featured}
        />
        <span className={styles.level}>
          <span className={styles.levelDot} aria-hidden="true" />
          {story.level}
        </span>
      </div>
      <div className={styles.body}>
        <div className={styles.titleBlock}>
          <h2 id={`${story.id}-title`} lang="de" className={styles.title}>
            {story.title}
          </h2>
          <p className={styles.subtitle}>{story.subtitle}</p>
          <p className={styles.description}>{story.description}</p>
        </div>
        <div className={styles.meta}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>
            {sceneCount} {sceneCount === 1 ? "scene" : "scenes"} · ~{story.estimatedMinutes} min
          </span>
        </div>
        <div
          className={styles.hearts}
          role="img"
          aria-label={`${heartCount} hearts`}
        >
          <HeartPairs count={heartCount} />
          <span className={styles.heartCount}>{heartCount} hearts</span>
        </div>
        <Link
          href={`/story/${story.slug}`}
          className={styles.start}
          onClick={() => audioController.unlock()}
        >
          <span lang="de">Los geht&apos;s</span>
          <small>Start</small>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
        {story.slug === "im-cafe" ? (
          <Link
            href={`/story/${story.slug}?practice=1`}
            className={styles.practice}
            onClick={() => audioController.unlock()}
          >
            Practice words
          </Link>
        ) : null}
      </div>
    </article>
  );
}
