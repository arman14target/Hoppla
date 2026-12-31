"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { withBasePath } from "@/lib/public-asset";
import styles from "./SceneImage.module.scss";

type SceneImageProps = {
  mainImage: string;
  currentImage: string;
  altText: string;
  overlayAltText?: string;
  isWrong: boolean;
  isCorrect: boolean;
  reducedMotion: boolean;
  allWrongImages: (string | null)[];
  correctImage?: string | null;
  nextSceneMainImage?: string;
  nextSceneCorrectImage?: string | null;
  focusX?: number;
  focusY?: number;
};

type OverlayProbe = {
  forImage: string;
  src: string;
  ready: boolean;
  failed: boolean;
};

export function SceneImage({
  mainImage,
  currentImage,
  altText,
  overlayAltText,
  isWrong,
  isCorrect,
  reducedMotion,
  allWrongImages,
  correctImage,
  nextSceneMainImage,
  nextSceneCorrectImage,
  focusX = 50,
  focusY = 45,
}: SceneImageProps) {
  const [probe, setProbe] = useState<OverlayProbe>({
    forImage: mainImage,
    src: mainImage,
    ready: false,
    failed: false,
  });

  useEffect(() => {
    if (currentImage === mainImage) {
      return;
    }

    let cancelled = false;
    const image = new window.Image();
    image.onload = () => {
      if (!cancelled) {
        setProbe({
          forImage: currentImage,
          src: currentImage,
          ready: false,
          failed: false,
        });
      }
    };
    image.onerror = () => {
      if (!cancelled) {
        setProbe({
          forImage: currentImage,
          src: mainImage,
          ready: false,
          failed: true,
        });
      }
    };
    image.src = withBasePath(currentImage);

    return () => {
      cancelled = true;
    };
  }, [currentImage, mainImage]);

  useEffect(() => {
    const imagesToPreload: string[] = [];

    for (const img of allWrongImages) {
      if (img) imagesToPreload.push(img);
    }

    if (correctImage) {
      imagesToPreload.push(correctImage);
    }

    if (nextSceneMainImage) {
      imagesToPreload.push(nextSceneMainImage);
    }

    if (nextSceneCorrectImage) {
      imagesToPreload.push(nextSceneCorrectImage);
    }

    imagesToPreload.forEach((src) => {
      const img = new window.Image();
      img.src = withBasePath(src);
    });
  }, [allWrongImages, correctImage, nextSceneMainImage, nextSceneCorrectImage]);

  const probeMatches = probe.forImage === currentImage;
  const overlaySrc = probeMatches ? probe.src : mainImage;
  const overlayReady = probeMatches && probe.ready;
  const overlayFailed = probeMatches && probe.failed;
  const wantsOverlay = (isWrong || isCorrect) && overlaySrc !== mainImage;
  const showOverlay = wantsOverlay && overlayReady && !overlayFailed;
  const transitionStyle = reducedMotion ? { transition: "none" } : undefined;
  const objectPosition = `${focusX}% ${focusY}%`;

  return (
    <div className={styles.scene} aria-label="Story scene">
      <Image
        src={withBasePath(mainImage)}
        alt={altText}
        fill
        priority
        sizes="(max-width: 600px) 100vw, 450px"
        className={styles.image}
        style={{
          ...transitionStyle,
          opacity: showOverlay ? 0 : 1,
          objectPosition,
        }}
        aria-hidden={showOverlay}
      />
      <Image
        src={withBasePath(overlaySrc)}
        alt={overlayAltText || altText}
        fill
        sizes="(max-width: 600px) 100vw, 450px"
        className={styles.image}
        style={{
          ...transitionStyle,
          opacity: showOverlay ? 1 : 0,
          objectPosition,
        }}
        aria-hidden={!showOverlay}
        onLoad={() => {
          setProbe((prev) =>
            prev.forImage === currentImage
              ? { ...prev, ready: true, failed: false }
              : prev
          );
        }}
        onError={() => {
          setProbe((prev) =>
            prev.forImage === currentImage
              ? { ...prev, src: mainImage, ready: false, failed: true }
              : prev
          );
        }}
      />
    </div>
  );
}
