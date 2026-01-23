"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle, History } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="fixed bottom-6 left-6 right-6 z-50">
      <nav className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl rounded-2xl p-2 flex justify-around items-center">
        <NavItem href="/" icon={<Home size={24} />} label="Home" active={isActive("/")} />
        <NavItem href="/add" icon={<PlusCircle size={32} />} label="Add" active={isActive("/add")} isMain />
        <NavItem href="/history" icon={<History size={24} />} label="History" active={isActive("/history")} />
      </nav>
    </div>
  );
}

function NavItem({ href, icon, label, active, isMain }: { href: string; icon: React.ReactNode; label: string; active: boolean; isMain?: boolean }) {
  if (isMain) {
    return (
      <Link href={href} className="relative -top-8">
        <div className="bg-primary-500 text-white p-4 rounded-full shadow-lg shadow-primary-500/40 hover:scale-105 transition-transform">
          {icon}
        </div>
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className={`flex flex-col items-center p-2 transition-colors ${
        active ? "text-primary-600 font-medium" : "text-slate-400 hover:text-slate-600"
      }`}
    >
      {icon}
      <span className="text-[10px] mt-1">{label}</span>
    </Link>
  );
}
