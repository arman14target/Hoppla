"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./SceneImage.module.scss";

type SceneImageProps = {
  mainImage: string;
  currentImage: string;
  altText: string;
  wrongAltText?: string;
  isWrong: boolean;
  reducedMotion: boolean;
};

export function SceneImage({
  mainImage,
  currentImage,
  altText,
  wrongAltText,
  isWrong,
  reducedMotion,
}: SceneImageProps) {
  const wrongRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (currentImage !== mainImage) {
      const img = new window.Image();
      img.src = currentImage;
    }
  }, [currentImage, mainImage]);

  const showWrong = isWrong && currentImage !== mainImage;
  const transitionStyle = reducedMotion ? { transition: "none" } : undefined;

  return (
    <div className={styles.scene} aria-label="Story scene">
      <Image
        src={mainImage}
        alt={altText}
        fill
        priority
        sizes="(max-width: 600px) 324px, 450px"
        className={styles.image}
        style={{
          ...transitionStyle,
          opacity: showWrong ? 0 : 1,
        }}
        aria-hidden={showWrong}
      />
      <Image
        ref={wrongRef}
        src={currentImage}
        alt={wrongAltText || altText}
        fill
        sizes="(max-width: 600px) 324px, 450px"
        className={styles.image}
        style={{
          ...transitionStyle,
          opacity: showWrong ? 1 : 0,
        }}
        aria-hidden={!showWrong}
      />
    </div>
  );
}
