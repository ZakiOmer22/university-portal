"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";

interface AuthUser {
  id: string;
  email: string;
  role: string;
  fullName: string;
  activated: boolean;
  profileImage?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [checkingUser, setCheckingUser] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    // Prevent multiple redirects
    if (hasRedirected) return;
    
    const checkUser = async () => {
      try {
        // Check localStorage first
        const storedUser = localStorage.getItem("user");
        
        if (!storedUser) {
          console.log("No user in localStorage, redirecting to login");
          toast.error("Please login first.");
          setHasRedirected(true);
          router.replace("/auth/login");
          return;
        }

        const user: AuthUser = JSON.parse(storedUser);
        
        if (!user.activated) {
          console.log("User not activated, redirecting to activation page");
          toast.error("Account is not activated yet.");
          setHasRedirected(true);
          router.replace("/auth/activation-pending");
          return;
        }

        console.log(`User authenticated: ${user.fullName} (${user.role})`);
        toast.success(`Welcome back, ${user.fullName || user.email}!`);
        
        // Trigger navbar update
        window.dispatchEvent(new Event("user-changed"));

        // Role-based redirect
        setHasRedirected(true);
        switch (user.role) {
          case "admin":
            router.replace("/dashboard/admin");
            break;
          case "teacher":
            router.replace("/dashboard/teacher");
            break;
          case "student":
            router.replace("/dashboard/student");
            break;
          case "leader":
            router.replace("/dashboard/leader");
            break;
          case "parent":
            router.replace("/dashboard/parent");
            break;
          case "employee":
            router.replace("/dashboard/employee");
            break;
          case "finance":
            router.replace("/dashboard/finance");
            break;
          case "registrar":
            router.replace("/dashboard/registrar");
            break;
          case "examination":
            router.replace("/dashboard/examination");
            break;
          case "hr":
            router.replace("/dashboard/hr");
            break;
          case "graduated":
            router.replace("/dashboard/graduated");
            break;
          default:
            console.error("Unknown role:", user.role);
            toast.error("Unknown role. Please login again.");
            localStorage.removeItem("user");
            router.replace("/auth/login");
        }
      } catch (err) {
        console.error("Dashboard auth error:", err);
        toast.error("Session error. Please login again.");
        localStorage.removeItem("user");
        setHasRedirected(true);
        router.replace("/auth/login");
      } finally {
        setCheckingUser(false);
      }
    };

    checkUser();
  }, [router, hasRedirected]);

  if (checkingUser) {
    return (
      <>
        <Toaster richColors />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Checking your session…</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Toaster richColors />
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Redirecting to your dashboard…</p>
        </div>
      </div>
    </>
  );
}