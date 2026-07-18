"use client";
import { updateUserRole } from "../actions/users";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Onboarding() {
  const router = useRouter();
  const userRole = useQuery(api.users.getMyRole); // Hook component ke top par hai

  // Auto-redirect agar role pehle se exist karta hai
  useEffect(() => {
    if (userRole) {
      router.push("/dashboard");
    }
  }, [userRole, router]);

  // Role select karne wala function
  const handleSelectRole = async (role) => {
    try {
      await updateUserRole(role);
      // Success hone par, Convex data update hone ka wait karega 
      // aur hamara useEffect automatically redirect kar dega
      console.log("Role updated successfully!");
    } catch (err) {
      console.error("Role update failed:", err);
      alert("Something went wrong!");
    }
  };

  return (
    <div>
      <button onClick={() => handleSelectRole("admin")}>Admin</button>
      <button onClick={() => handleSelectRole("engineer")}>Engineer</button>
    </div>
  );
}