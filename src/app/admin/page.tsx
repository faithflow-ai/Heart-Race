import { redirect } from "next/navigation";
import { currentUser, isGuest } from "@/lib/auth";
import { listClasses } from "@/lib/game";
import { AdminHome } from "./AdminHome";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ viewas?: string }> }) {
  const u = await currentUser();
  if (!u) redirect("/login");
  return <AdminHome initialGames={await listClasses(u.id)} initialGuest={isGuest(u)} viewAsEnded={(await searchParams).viewas === "ended"} />;
}
