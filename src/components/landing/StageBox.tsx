"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A stage's box: decorative, so screen readers skip it. Its size is reserved in
// landing.css and the stage stays hidden until data-js is set, which happens after
// the stage has measured itself and picked its layout.
export function StageBox({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.setAttribute("data-js", ""), []);
  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`fd-stage w-full ${className}`}
    >
      {children}
    </div>
  );
}
