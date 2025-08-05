"use client";

import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useAuth, UserButton } from "@clerk/nextjs";
import { Button } from "@/ui/button";

export default function DashboardHome() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useAuth();
  const createChat = useMutation(api.chat.createChat);

  const handleNewChat = async () => {
    try {
      console.log("=== NEW CHAT DEBUG START ===");
      console.log("Auth status - isSignedIn:", isSignedIn, "userId:", userId);
      console.log("Convex URL:", process.env.NEXT_PUBLIC_CONVEX_URL);

      if (!isSignedIn) {
        console.error("User not signed in");
        alert("Please sign in to create a chat");
        return;
      }

      // Additional auth debugging
      try {
        console.log("Attempting to get convex token...");
        // Try default token first to see if that works
        const token = await getToken();
        console.log("Default token:", token ? "Token exists" : "No token");
        console.log(
          "Token preview:",
          token ? token.substring(0, 50) + "..." : "N/A"
        );

        if (!token) {
          console.log("No JWT token found");
          throw new Error("No authentication token available");
        }
      } catch (tokenError) {
        console.error("Token error:", tokenError);
        const errorMessage =
          tokenError instanceof Error
            ? tokenError.message
            : "Unknown token error";
        throw new Error("Authentication token error: " + errorMessage);
      }

      console.log("Creating new chat...");
      console.log("Calling createChat mutation...");
      const chatId = await createChat({ title: "New Chat" });
      console.log("Chat created with ID:", chatId);

      if (!chatId) {
        console.error("Chat creation returned no ID");
        throw new Error("Failed to create chat - no ID returned");
      }

      console.log("Navigating to chat:", `/dashboard/chat/${chatId}`);
      router.push(`/dashboard/chat/${chatId}`);
    } catch (error) {
      console.error("Failed to create chat:", error);

      // More detailed error logging
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }

      // Show user-friendly error (you could replace this with a toast notification)
      alert(
        "Failed to create a new chat. Please try again or check if you're logged in."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="flex items-center justify-between p-6">
        {/* Header Icon and Title */}
        <div className="flex items-center gap-3">
          {/* Header Robot Icon - Different Style */}
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-lg flex items-center justify-center shadow-md relative">
            {/* Header Robot Face */}
            <div className="relative">
              {/* Eyes */}
              <div className="flex space-x-1 mb-0.5">
                <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                <div
                  className="w-1 h-1 bg-white rounded-full animate-pulse"
                  style={{ animationDelay: "0.3s" }}
                ></div>
              </div>
              {/* Mouth */}
              <div className="w-1.5 h-0.5 bg-white rounded-full mx-auto"></div>
            </div>
            {/* Subtle glow */}
            <div
              className="absolute inset-0 bg-white opacity-10 rounded-lg animate-pulse"
              style={{ animationDuration: "2s" }}
            ></div>
          </div>

          <h1 className="text-lg font-medium text-gray-800">
            Chat with an{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-semibold">
              AI Agent
            </span>
          </h1>
        </div>

        {/* User Profile - Top Right */}
        <div className="flex items-center gap-4">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8",
              },
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          {/* Robotic Avatar - Larger */}
          <div className="relative mx-auto w-40 h-40 mb-8">
            <div className="w-40 h-40 bg-gradient-to-br from-gray-800 to-black rounded-full flex items-center justify-center relative overflow-hidden shadow-2xl">
              {/* Robot Face */}
              <div className="relative">
                {/* Eyes */}
                <div className="flex space-x-3 mb-2">
                  <div className="w-5 h-5 bg-blue-400 rounded-full animate-pulse"></div>
                  <div
                    className="w-5 h-5 bg-blue-400 rounded-full animate-pulse"
                    style={{ animationDelay: "0.5s" }}
                  ></div>
                </div>
                {/* Mouth */}
                <div className="w-8 h-1.5 bg-gray-300 rounded-full mx-auto"></div>
                {/* Additional circuit-like details */}
                <div
                  className="absolute -top-3 -left-3 w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"
                  style={{ animationDelay: "1s" }}
                ></div>
                <div
                  className="absolute -top-2 -right-3 w-1.5 h-1.5 bg-red-400 rounded-full animate-ping"
                  style={{ animationDelay: "1.5s" }}
                ></div>
              </div>

              {/* Rotating ring */}
              <div
                className="absolute inset-0 border-3 border-transparent border-t-blue-400 rounded-full animate-spin"
                style={{ animationDuration: "3s" }}
              ></div>

              {/* Circuit patterns */}
              <div className="absolute top-6 left-6 w-4 h-4 border border-white opacity-30"></div>
              <div className="absolute bottom-6 right-6 w-3 h-3 border border-white opacity-30"></div>
            </div>
          </div>

          {/* Main Message */}
          <div className="space-y-6">
            <h1 className="text-xl md:text-2xl lg:text-3xl font-light tracking-tight text-gray-900 leading-tight max-w-2xl mx-auto">
              Meet your new{" "}
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent font-medium">
                AI chat companion
              </span>{" "}
              that goes beyond conversation –{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent font-medium">
                it can actually get things done!
              </span>
            </h1>

            {/* Call to Action */}
            <div className="mt-8">
              <Button
                onClick={handleNewChat}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                Start New Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
