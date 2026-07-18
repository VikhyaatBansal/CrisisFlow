"use client";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect } from "react";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-4xl font-bold">Welcome to CrisisFlow</h1>

      <SignedOut>
        {/* ForceRedirectUrl se seedha dashboard bhej rahe hain */}
        <SignInButton forceRedirectUrl="/dashboard">
          <button className="bg-blue-600 text-white px-6 py-2 rounded">Login as Engineer</button>
        </SignInButton>

        <SignInButton forceRedirectUrl="/dashboard/admin">
          <button className="bg-red-600 text-white px-6 py-2 rounded">Login as Admin</button>
        </SignInButton>
      </SignedOut>

      <SignedIn>
        <RoleBasedRedirect />
      </SignedIn>
    </main>
  );
}

function RoleBasedRedirect() {
  const router = useRouter();
  const userRole = useQuery(api.users.getMyRole); // Database se role fetch kiya

  useEffect(() => {
    // Agar role abhi tak load nahi hua (undefined), toh ruk jao
    if (userRole === undefined) return;

    // Role ke basis par sahi dashboard
    if (userRole === "admin") {
      router.push("/dashboard/admin");
    } else {
      router.push("/dashboard"); // Engineer ya default
    }
  }, [userRole, router]);

  return <p>Loading your dashboard...</p>;
}