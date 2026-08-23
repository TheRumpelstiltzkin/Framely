import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { Logo } from "@/components/chrome";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Framely to open your saved edits. Free forever, no watermark.",
};

export default async function SignInPage() {
  const user = await getCurrentUser();
  if (user) redirect("/library");
  return (
    <main className="sunray grain relative grid min-h-dvh place-items-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <AuthForm mode="sign-in" />
        <p className="mt-5 text-center text-[0.82rem] text-ink-3">
          <Link href="/" className="underline-offset-4 hover:underline">← Back to framely</Link>
        </p>
      </div>
    </main>
  );
}
