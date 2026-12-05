"use client";
import { useLayoutEffect, useRef } from "react";

/** A large writing box that grows with its text, so students never scroll inside it. */
export function BigText({ tall, className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { tall?: boolean }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value]);
  return <textarea ref={ref} className={`big-text ${tall ? "tall" : ""} ${className ?? ""}`} {...props} />;
}
