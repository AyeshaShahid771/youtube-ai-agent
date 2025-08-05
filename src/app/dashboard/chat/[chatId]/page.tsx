"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/ui/button";

interface Message {
  _id: Id<"messages">;
  chatId: Id<"chats">;
  content: string;
  role: "user" | "assistant";
  createdAt: number;
}

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Add validation for chatId
  if (!chatId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-red-500">Invalid chat ID</div>
      </div>
    );
  }

  const messages =
    useQuery(api.chat.getChatMessages, { chatId: chatId as Id<"chats"> }) || [];
  const addMessage = useMutation(api.chat.addMessage);

  useEffect(() => {
    setMounted(true);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading || !chatId) return;

    const userMessage = message.trim();
    setMessage("");
    setIsLoading(true);

    try {
      // Add user message
      await addMessage({
        chatId: chatId as Id<"chats">,
        content: userMessage,
        role: "user",
      });

      // Call the real AI backend
      try {
        const response = await fetch("http://localhost:8000/chat/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userMessage,
            chat_id: chatId,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const aiResponse = await response.json();

        await addMessage({
          chatId: chatId as Id<"chats">,
          content:
            aiResponse.response || "Sorry, I couldn't process your request.",
          role: "assistant",
        });
      } catch (error) {
        console.error("Failed to get AI response:", error);
        await addMessage({
          chatId: chatId as Id<"chats">,
          content:
            "Sorry, I'm having trouble connecting to the AI service. Please try again later.",
          role: "assistant",
        });
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Failed to send message:", error);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number) => {
    // Prevent hydration mismatch
    if (typeof window === "undefined") {
      return "";
    }
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!chatId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Invalid Chat
          </h2>
          <p className="text-gray-500">
            The requested chat could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-blue-50/30">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-4l-4 4z"
                  />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Start the conversation
              </h1>
              <p className="text-gray-500 mb-8">
                Type your message below to begin chatting with your AI
                assistant.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <span className="bg-white/80 backdrop-blur-sm text-blue-700 px-4 py-2 rounded-full text-sm border border-blue-100 shadow-sm">
                  💡 Ask questions
                </span>
                <span className="bg-white/80 backdrop-blur-sm text-purple-700 px-4 py-2 rounded-full text-sm border border-purple-100 shadow-sm">
                  🚀 Get assistance
                </span>
                <span className="bg-white/80 backdrop-blur-sm text-green-700 px-4 py-2 rounded-full text-sm border border-green-100 shadow-sm">
                  🎯 Solve problems
                </span>
              </div>
            </div>
          ) : (
            messages.map((msg: Message) => (
              <div
                key={msg._id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-6 py-4 shadow-sm ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-gray-900"
                  }`}
                >
                  <div className="space-y-2">
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <time
                      className={`text-xs block ${
                        msg.role === "user" ? "text-blue-100" : "text-gray-400"
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </time>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Loading indicator with typing dots */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                  <span className="text-gray-500 text-sm">AI is typing...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-200/60 bg-white/80 backdrop-blur-sm p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-4 items-end">
            <div className="flex-1 relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message here... Press Enter to send"
                className="w-full resize-none border border-slate-300 rounded-2xl px-6 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm placeholder-gray-400 text-gray-900 max-h-32 min-h-[56px]"
                rows={1}
                disabled={isLoading}
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || isLoading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed h-14"
            >
              {isLoading ? (
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></div>
                  <div
                    className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
