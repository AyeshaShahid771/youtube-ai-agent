"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export default function ChatPage() {
  const router = useRouter();
  const createChat = useMutation(api.chat.createChat);

  useEffect(() => {
    const createNewChat = async () => {
      try {
        const chatId = await createChat({ title: "New Chat" });
        router.replace(`/dashboard/chat/${chatId}`);
      } catch (error) {
        console.error("Failed to create chat:", error);
        router.replace("/dashboard");
      }
    };

    createNewChat();
  }, [createChat, router]);

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
        <p className="text-gray-600">Creating new chat...</p>
      </div>
    </div>
  );
}