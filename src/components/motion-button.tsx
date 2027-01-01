"use client";

import { useSyncExternalStore } from "react";
import { Pause, Play } from "@/components/icons";
import { isPaused, setPaused, subscribeToMotion } from "@/lib/motion";

/** Stops and starts the slow movement of the cloth and the mark. */
export function MotionButton({ className = "" }: { className?: string }) {
  const paused = useSyncExternalStore(subscribeToMotion, isPaused, () => false);
  return (
    <button
      type="button"
      className={`motion-button ${className}`}
      onClick={() => setPaused(!paused)}
    >
      {paused ? <Play /> : <Pause />}
      {paused ? "Play background motion" : "Pause background motion"}
    </button>
  );
}
