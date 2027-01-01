"use client";

import type { Hotspot } from "@/lib/types";
import styles from "./HotspotLayer.module.scss";

export type HotspotLayerProps = {
  hotspots: Hotspot[];
  disabled?: boolean;
  disabledIds?: ReadonlySet<string> | string[];
  glowId?: string | null;
  showHotspots?: boolean;
  pulse?: boolean;
  reducedMotion?: boolean;
  onSelect: (hotspotId: string) => void;
};

function positionLabel(index: number): string {
  switch (index) {
    case 0:
      return "top left";
    case 1:
      return "top right";
    case 2:
      return "bottom left";
    case 3:
      return "bottom right";
    default:
      return `item ${index + 1}`;
  }
}

function toDisabledSet(
  disabledIds?: ReadonlySet<string> | string[]
): Set<string> {
  if (!disabledIds) return new Set();
  return disabledIds instanceof Set ? disabledIds : new Set(disabledIds);
}

/**
 * JSON-driven hotspot buttons. Place inside a crop-aligned image layer so
 * x/y/w/h percents map directly onto the full 9:16 art.
 */
export function HotspotLayer({
  hotspots,
  disabled,
  disabledIds,
  glowId = null,
  showHotspots = true,
  pulse = false,
  reducedMotion = false,
  onSelect,
}: HotspotLayerProps) {
  if (!showHotspots) return null;

  const disabledSet = toDisabledSet(disabledIds);

  return (
    <div className={styles.layer} role="group" aria-label="Choose an item">
      {hotspots.map((hotspot, index) => {
        const isDisabled = Boolean(disabled) || disabledSet.has(hotspot.id);
        const isGlow = glowId === hotspot.id;
        const isEllipse = hotspot.shape === "ellipse";
        const minHit = Math.max(hotspot.w, (44 / 720) * 100);
        const minHitH = Math.max(hotspot.h, (44 / 1280) * 100);
        const expandW = Math.max(0, minHit - hotspot.w);
        const expandH = Math.max(0, minHitH - hotspot.h);
        const left = hotspot.x - expandW / 2;
        const top = hotspot.y - expandH / 2;
        const width = hotspot.w + expandW;
        const height = hotspot.h + expandH;

        const className = [
          styles.hotspot,
          isEllipse ? styles.ellipse : styles.rect,
          isGlow ? styles.glow : "",
          disabledSet.has(hotspot.id) ? styles.tried : "",
          pulse && !reducedMotion ? styles.pulse : "",
          reducedMotion ? styles.reduced : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <button
            key={hotspot.id}
            type="button"
            className={className}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
            disabled={isDisabled}
            tabIndex={isDisabled ? -1 : 0}
            aria-label={`${hotspot.label.de}, ${positionLabel(index)}`}
            onClick={() => {
              if (isDisabled) return;
              onSelect(hotspot.id);
            }}
          />
        );
      })}
    </div>
  );
}
