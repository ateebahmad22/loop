"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Inbox,
  TrendingUp,
  MessageSquareCode,
  FileSpreadsheet,
  Settings,
  LogOut,
  Flame,
  ShieldCheck,
  X,
} from "lucide-react";

export default function Sidebar({
  isOpen,
  onClose,
}: {
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "ANALYST";
  const workspaceName = (session?.user as any)?.workspaceName || "Acme Corp SaaS";

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Feedback Inbox", href: "/inbox", icon: Inbox },
    { label: "Themes & Trends", href: "/trends", icon: TrendingUp },
    { label: "Ask LOOP (RAG)", href: "/ask", icon: MessageSquareCode },
    { label: "VoC Reports", href: "/reports", icon: FileSpreadsheet },
    { label: "Team & Settings", href: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
        ></div>
      )}

      <aside
        className={`w-64 bg-[#0c0c10] border-r border-red-900/20 flex flex-col justify-between h-screen fixed md:sticky top-0 z-50 select-none transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-red-900/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center glow-red">
                <Flame className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-wider text-white flex items-center gap-1.5">
                  LOOP <span className="text-xs px-1.5 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/40">AI</span>
                </h1>
                <p className="text-[11px] text-zinc-400 font-mono tracking-tight truncate max-w-[110px]">
                  {workspaceName}
                </p>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-md md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-red-950/80 to-red-900/30 text-white border-l-4 border-red-500 shadow-sm"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-red-400" : "text-zinc-500"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-red-900/20">
          <div className="p-3 rounded-lg bg-[#121218] border border-red-900/20 flex items-center justify-between">
            <div className="truncate mr-2">
              <p className="text-xs font-semibold text-white truncate">{session?.user?.name || "User Account"}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3 text-red-400" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-red-400 font-bold">
                  {userRole}
                </span>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Log Out"
              className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-950/40 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
