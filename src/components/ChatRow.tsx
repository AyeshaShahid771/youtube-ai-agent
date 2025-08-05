"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/ui/button";
import { TrashIcon } from "@radix-ui/react-icons";
import { NavigationContext } from "@/lib/NavigationProvider";
import { useContext } from "react";
import { Doc } from "@/convex/_generated/dataModel";
import TimeAgo from "react-timeago";

export default function ChatRow({
  chat,
  lastMessage,
  onDelete,
}: {
  chat: Doc<"chats">;
  lastMessage?: Doc<"messages">;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const { closeMobileNav } = useContext(NavigationContext);

  const handleClick = () => {
    router.push(`/dashboard/chat/${chat._id}`);
    closeMobileNav();
  };

  return (
    <div
      className="group rounded-xl border border-gray-200/30 bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
      onClick={handleClick}
    >
      <div className="p-4">
        <div className="flex justify-between items-start">
          <span>{chat.title || "Untitled Chat"}</span>
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 -mr-2 -mt-2 ml-2 transition-opacity duration-200"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(chat._id);
            }}
          >
            <TrashIcon className="h-4 w-4 text-gray-400 hover:text-red-500 transition-colors" />
          </Button>
        </div>
        {lastMessage && (
          <p className="text-xs text-gray-400 mt-1.5 font-medium">
            <TimeAgo date={lastMessage.createdAt} />
          </p>
        )}
      </div>
    </div>
  );
}
