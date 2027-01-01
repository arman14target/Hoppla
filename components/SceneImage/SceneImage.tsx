"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  /** Natural image size fallback when the loaded bitmap is not ready. */
  imageSize?: { width: number; height: number } | null;
  /** Content mapped through the same object-fit:cover crop as the image. */
  overlayContent?: ReactNode;
  showOverlayContent?: boolean;
};

type OverlayProbe = {
  forImage: string;
  src: string;
  ready: boolean;
  failed: boolean;
};

type CropRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

function computeCoverCrop(
  frameW: number,
  frameH: number,
  imageW: number,
  imageH: number,
  focusX: number,
  focusY: number
): CropRect {
  const scale = Math.max(frameW / imageW, frameH / imageH);
  const rw = imageW * scale;
  const rh = imageH * scale;
  const left = (frameW - rw) * (focusX / 100);
  const top = (frameH - rh) * (focusY / 100);
  return { left, top, width: rw, height: rh };
}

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
  imageSize = null,
  overlayContent = null,
  showOverlayContent = true,
}: SceneImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [probe, setProbe] = useState<OverlayProbe>({
    forImage: mainImage,
    src: mainImage,
    ready: false,
    failed: false,
  });
  const [measuredSize, setMeasuredSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [crop, setCrop] = useState<CropRect | null>(null);
  const naturalSize = measuredSize ?? imageSize;

  const updateCrop = useCallback(() => {
    const frame = frameRef.current;
    if (!frame || !naturalSize) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setCrop(
      computeCoverCrop(
        rect.width,
        rect.height,
        naturalSize.width,
        naturalSize.height,
        focusX,
        focusY
      )
    );
  }, [naturalSize, focusX, focusY]);

  useEffect(() => {
    updateCrop();
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => updateCrop());
    observer.observe(frame);
    return () => observer.disconnect();
  }, [updateCrop, mainImage]);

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
    <div className={styles.scene} aria-label="Story scene" ref={frameRef}>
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
        onLoadingComplete={(img) => {
          if (img.naturalWidth && img.naturalHeight) {
            setMeasuredSize({
              width: img.naturalWidth,
              height: img.naturalHeight,
            });
          }
        }}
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
      {overlayContent && showOverlayContent && crop ? (
        <div
          className={styles.cropLayer}
          style={{
            left: crop.left,
            top: crop.top,
            width: crop.width,
            height: crop.height,
          }}
        >
          {overlayContent}
        </div>
      ) : null}
    </div>
  );
}
