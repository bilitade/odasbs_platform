import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/auth";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Create account" };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await getViewer()) redirect("/account");
  return (
    <div className="wrap py-12 md:py-20">
      <AuthForm mode="sign-up" google={googleEnabled} />
    </div>
  );
}
