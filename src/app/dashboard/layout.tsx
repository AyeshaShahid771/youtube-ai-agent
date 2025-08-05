"use client";

import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { NavigationProvider } from "@/lib/NavigationProvider";
import { useAuth } from "@clerk/nextjs";
import { SignInButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <NavigationProvider>
      <div className="flex h-screen bg-gray-100">
        {/* Sidebar - only render when signed in */}
        {isSignedIn && <Sidebar />}

        {/* Main content area */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0",
          // Add left margin on large screens to account for sidebar
          isSignedIn && "lg:ml-0"
        )}>
          {/* Header - only show on mobile/tablet when signed in */}
          {isSignedIn && (
            <div className="lg:hidden">
              <Header />
            </div>
          )}

          {/* Main content */}
          <main className={cn(
            "flex-1 overflow-auto",
            // Add top padding on mobile to account for header
            isSignedIn && "lg:pt-0 pt-14"
          )}>
            {isSignedIn ? (
              children
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <h1 className="text-2xl font-bold mb-4">Welcome to AI Agent Chat</h1>
                  <p className="text-gray-600 mb-6">Please sign in to start chatting with your AI assistant</p>
                  <SignInButton mode="modal">
                    <button className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition-colors">
                      Sign In
                    </button>
                  </SignInButton>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </NavigationProvider>
  );
}
