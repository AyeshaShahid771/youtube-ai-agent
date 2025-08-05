"use client";

import { Button } from "@/ui/button";
import { HamburgerMenuIcon } from "@radix-ui/react-icons";
import { useContext } from "react";
import { useRouter } from "next/navigation";
import { NavigationContext } from "@/lib/NavigationProvider";

export default function Header() {
  const { setIsMobileNavOpen } = useContext(NavigationContext);
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 border-b border-gray-200/50 bg-white/95 backdrop-blur-xl z-30 lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileNavOpen(true)}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
          >
            <HamburgerMenuIcon className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold text-gray-900">AI Chat</h1>
        </div>
        
        <Button
          onClick={() => router.push('/dashboard/apply')}
          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Apply Jobs
        </Button>
      </div>
    </header>
  );
}
