"use client";
import { createContext, useContext } from "react";

/** True when the read-only showcase guest is signed in (set once in the instructor layout). */
const GuestContext = createContext(false);

export function GuestProvider({ guest, children }: { guest: boolean; children: React.ReactNode }) {
  return <GuestContext.Provider value={guest}>{children}</GuestContext.Provider>;
}

export const useGuest = () => useContext(GuestContext);

/** Wraps instructor-only controls: the guest doesn't see them at all. */
export function GuestLock({ children }: { children: React.ReactNode }) {
  return useGuest() ? null : <>{children}</>;
}
