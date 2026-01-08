"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle, History } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe">
      <div className="flex justify-around items-center h-16">
        <Link
          href="/"
          className={`flex flex-col items-center p-2 ${
            isActive("/") ? "text-blue-600" : "text-slate-400"
          }`}
        >
          <Home size={24} />
          <span className="text-xs mt-1">Home</span>
        </Link>
        <Link
          href="/add"
          className={`flex flex-col items-center p-2 ${
            isActive("/add") ? "text-blue-600" : "text-slate-400"
          }`}
        >
          <PlusCircle size={24} />
          <span className="text-xs mt-1">Add</span>
        </Link>
        <Link
          href="/history"
          className={`flex flex-col items-center p-2 ${
            isActive("/history") ? "text-blue-600" : "text-slate-400"
          }`}
        >
          <History size={24} />
          <span className="text-xs mt-1">History</span>
        </Link>
      </div>
    </nav>
  );
}
