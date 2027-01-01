"use client";

import { useRef, type ReactNode } from "react";
import { Phone } from "@/components/phone";
import { useTurn } from "@/components/use-turn";

/** The phone that visitors can use. It turns a little toward the pointer. */
export function TurningPhone({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  useTurn(root);
  return (
    <Phone ref={root} hasAllSides className={`phone--turning ${className}`}>
      {children}
    </Phone>
  );
}
