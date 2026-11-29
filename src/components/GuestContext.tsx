"use client";
import { createContext, useContext } from "react";

/** True when the read-only showcase guest is signed in (set once in the instructor layout). */
const GuestContext = createContext(false);

export function GuestProvider({ guest, children }: { guest: boolean; children: React.ReactNode }) {
  return <GuestContext.Provider value={guest}>{children}</GuestContext.Provider>;
}

export const useGuest = () => useContext(GuestContext);

/** Wraps instructor-only controls: for the guest they show but are greyed out and can't be used. */
export function GuestLock({ children }: { children: React.ReactNode }) {
  const guest = useGuest();
  if (!guest) return <>{children}</>;
  return (
    <fieldset disabled title="Read-only guest: this can't be changed" style={{ border: 0, padding: 0, margin: 0, minWidth: 0, display: "contents" }}>
      {children}
    </fieldset>
  );
}
