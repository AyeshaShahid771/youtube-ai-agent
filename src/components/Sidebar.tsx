"use client";

import { useContext } from "react";
import { NavigationContext } from "@/lib/NavigationProvider";
import { useRouter } from "next/navigation";
import { Button } from "@/ui/button";
import { PlusIcon, TrashIcon, Cross1Icon } from "@radix-ui/react-icons";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "@clerk/nextjs";

export default function Sidebar() {
  const router = useRouter();
  const { closeMobileNav, isMobileNavOpen } = useContext(NavigationContext);
  const { isSignedIn, userId } = useAuth();
  const createChat = useMutation(api.chat.createChat);
  const deleteChat = useMutation(api.chat.deleteChat);
  const userChats = useQuery(api.chat.getUserChats);

  const handleNewChat = async () => {
    try {
      console.log("Auth status - isSignedIn:", isSignedIn, "userId:", userId);

      if (!isSignedIn) {
        console.error("User not signed in");
        alert("Please sign in to create a chat");
        return;
      }

      console.log("Creating new chat...");
      const chatId = await createChat({ title: "New Chat" });
      console.log("Chat created with ID:", chatId);

      if (!chatId) {
        console.error("Chat creation returned no ID");
        throw new Error("Failed to create chat - no ID returned");
      }

      console.log("Navigating to chat:", `/dashboard/chat/${chatId}`);
      router.push(`/dashboard/chat/${chatId}`);
      closeMobileNav();
    } catch (error) {
      console.error("Failed to create chat:", error);

      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }

      alert(
        "Failed to create a new chat. Please try again or check if you're logged in."
      );
    }
  };

  const handleChatClick = (chatId: string) => {
    router.push(`/dashboard/chat/${chatId}`);
    closeMobileNav();
  };

  const handleDeleteChat = async (chatId: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent triggering the chat click
    
    try {
      const confirmed = confirm("Are you sure you want to delete this chat? This action cannot be undone.");
      
      if (!confirmed) return;

      await deleteChat({ chatId });
      
      // If we're currently viewing the deleted chat, redirect to dashboard
      if (window.location.pathname.includes(chatId)) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error("Failed to delete chat:", error);
      alert("Failed to delete chat. Please try again.");
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobileNav}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed top-0 left-0 h-full bg-gray-50/95 backdrop-blur-xl border-r border-gray-200/50 transform transition-transform duration-300 ease-in-out z-50 flex flex-col",
          // Mobile: full width on small screens, 80% on slightly larger
          "w-full sm:w-80",
          // Desktop: always visible and positioned with fixed width
          "lg:translate-x-0 lg:static lg:z-auto lg:relative lg:w-72",
          // Mobile state
          isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Mobile header with close button */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200/50 bg-white/50">
          <h1 className="font-semibold text-gray-900">AI Chat</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={closeMobileNav}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
          >
            <Cross1Icon className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-4 border-b border-gray-200/50">
          <Button
            onClick={handleNewChat}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200/50 shadow-sm hover:shadow transition-all duration-200"
          >
            <PlusIcon className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </div>

        <div className="p-4 border-b border-gray-200/50">
          <div className="w-full bg-white text-gray-700 border border-gray-200/50 shadow-sm hover:shadow px-4 py-2 rounded-md text-sm font-medium text-center transition-all duration-200">
            Chat History
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {userChats === undefined ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              Loading chats...
            </div>
          ) : userChats?.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No chats yet. Create your first chat!
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {userChats?.map((chat) => (
                <div
                  key={chat._id}
                  onClick={() => handleChatClick(chat._id)}
                  className="p-3 sm:p-4 bg-white hover:bg-gray-50 border border-gray-200/50 rounded-md cursor-pointer transition-all duration-200 hover:shadow-sm group touch-manipulation"
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate flex-1">
                      {chat.title}
                    </h3>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        {formatTime(chat.lastMessageTime)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleDeleteChat(chat._id, e)}
                        className="h-8 w-8 sm:h-6 sm:w-6 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-50 hover:text-red-600 touch-manipulation"
                      >
                        <TrashIcon className="h-4 w-4 sm:h-3 sm:w-3" />
                      </Button>
                    </div>
                  </div>
                  {chat.lastMessage && (
                    <p className="text-xs sm:text-sm text-gray-600 truncate">
                      {chat.lastMessage}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Apply Jobs Button at bottom */}
        <div className="p-4 border-t border-gray-200/50 bg-white/50">
          <Button
            onClick={() => {
              router.push('/dashboard/apply');
              closeMobileNav();
            }}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-sm hover:shadow transition-all duration-200"
          >
            🚀 Apply for Jobs
          </Button>
        </div>
      </div>
    </>
  );
}