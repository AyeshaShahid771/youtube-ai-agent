// app/page.tsx
"use client";

import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignOutButton,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex items-center justify-center min-h-screen px-4 bg-[url('/bg-texture.svg')] bg-repeat text-center">
      <section className="max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          AI Agent Assistant
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-6">
          Meet your new AI chat companion that goes beyond conversation – it can
          actually get things done!
        </p>

        <SignedIn>
          <Link href="/dashboard">
            <button className="group relative inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white bg-gradient-to-r from-gray-900 to-gray-800 rounded-full hover:from-gray-800 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-gray-900/20 to-gray-800/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </Link>

          <div className="mt-4 flex justify-center gap-4">
            <UserButton afterSignOutUrl="/" />
            <SignOutButton>
              <button className="text-sm text-red-500 hover:underline">
                Sign Out
              </button>
            </SignOutButton>
          </div>
        </SignedIn>

        <SignedOut>
          <SignInButton
            mode="modal"
            forceRedirectUrl="/dashboard"
            fallbackRedirectUrl="/dashboard"
          >
            <button className="group relative inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white bg-gradient-to-r from-gray-900 to-gray-800 rounded-full hover:from-gray-800 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              Sign Up
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-gray-900/20 to-gray-800/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </SignInButton>
        </SignedOut>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-gray-700 text-sm">
          <div>
            <h3 className="font-semibold text-base">Fast</h3>
            <p>Real-time streamed responses</p>
          </div>
          <div>
            <h3 className="font-semibold text-base">Modern</h3>
            <p>Next.js 15, Tailwind CSS, Convex, Clerk</p>
          </div>
          <div>
            <h3 className="font-semibold text-base">Smart</h3>
            <p>Powered by Your Favourite LLMs</p>
          </div>
        </div>
      </section>
    </main>
  );
}
