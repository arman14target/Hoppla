"use client";

import { useEffect } from "react";
import Image from "next/image";
import styles from "./SceneImage.module.scss";

type SceneImageProps = {
  mainImage: string;
  currentImage: string;
  altText: string;
  wrongAltText?: string;
  isWrong: boolean;
  reducedMotion: boolean;
  allWrongImages: (string | null)[];
  nextSceneMainImage?: string;
};

export function SceneImage({
  mainImage,
  currentImage,
  altText,
  wrongAltText,
  isWrong,
  reducedMotion,
  allWrongImages,
  nextSceneMainImage,
}: SceneImageProps) {
  useEffect(() => {
    const imagesToPreload: string[] = [];

    for (const img of allWrongImages) {
      if (img) imagesToPreload.push(img);
    }

    if (nextSceneMainImage) {
      imagesToPreload.push(nextSceneMainImage);
    }

    imagesToPreload.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [allWrongImages, nextSceneMainImage]);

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
