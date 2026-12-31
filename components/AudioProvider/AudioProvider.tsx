"use client";

import { useEffect, type ReactNode } from "react";
import { hydrateMute } from "@/lib/audio/mute-store";

export function AudioProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateMute();
  }, []);

  return <>{children}</>;
}
