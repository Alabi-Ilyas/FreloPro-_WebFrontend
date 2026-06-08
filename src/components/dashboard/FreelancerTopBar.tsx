"use client";

import { Search, Bell, Plus, Menu, Command } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useGetNotificationsQuery } from "@/store/api/notificationApi";
import { useGetUserProfileQuery } from "@/store/api/profileApi";

export const FreelancerTopBar = ({
  onMenuClick,
}: {
  onMenuClick?: () => void;
}) => {
  const { data: profileData } = useGetUserProfileQuery();
  const { data: notifData } = useGetNotificationsQuery({
    filter: "unread",
    page: 1,
  });

  const unreadCount: number = notifData?.meta?.unreadCount ?? 0;
  const user = profileData?.user;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";
  const avatarColor = user?.avatarColor ?? "#7C6EF8";

  return (
    <header className="fixed top-0 right-0 w-full md:w-[calc(100%-16rem)] z-40 bg-fl-surface-low/80 backdrop-blur-xl flex justify-between items-center px-6 md:px-10 h-20 border-b border-fl-outline-variant/30 transition-all font-sans">
      <div className="flex items-center gap-6 w-full md:w-1/2">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2.5 -ml-2 text-fl-primary hover:bg-fl-surface-high rounded-xl transition-all active:scale-90"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="relative w-full max-w-lg focus-within:ring-2 focus-within:ring-fl-secondary/20 rounded-2xl overflow-hidden hidden sm:flex items-center bg-fl-surface-lowest border border-fl-outline-variant/30 shadow-inner group">
          <Search className="absolute left-4 w-4 h-4 text-fl-outline/40 group-focus-within:text-fl-secondary transition-colors" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full bg-transparent border-none py-3 pl-12 pr-12 text-[10px] font-black uppercase tracking-widest focus:ring-0 transition-colors text-fl-primary placeholder:text-fl-outline/30"
          />
          <div className="absolute right-4 flex items-center gap-1 opacity-20 group-focus-within:opacity-40 transition-opacity">
            <Command className="w-3 h-3 text-fl-primary" />
            <span className="text-[10px] font-black text-fl-primary pt-0.5">
              K
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        {/* Live notification bell */}
        <Link
          href="/dashboard/freelancer/notifications"
          className="relative p-2.5 text-fl-outline hover:text-fl-secondary hover:bg-fl-surface-high rounded-xl transition-all group"
        >
          <Bell className="w-6 h-6 group-hover:rotate-12 transition-transform" />
          {unreadCount > 0 ? (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-fl-primary text-white text-[9px] font-black rounded-full flex items-center justify-center px-1 ring-2 ring-fl-surface-low">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-fl-error rounded-full ring-2 ring-fl-surface-low shadow-sm" />
          )}
        </Link>

        {/* Dynamic avatar */}
        <Link
          href="/dashboard/freelancer/profile"
          className="flex items-center gap-4 group"
        >
          <div
            className="w-12 h-12 rounded-2xl border-2 border-fl-outline-variant/30 flex items-center justify-center shadow-sm cursor-pointer hover:border-fl-secondary-container transition-all group-hover:scale-105 overflow-hidden shrink-0"
            style={{ backgroundColor: avatarColor }}
          >
            <span className="text-sm font-black text-white font-outfit">
              {initials}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
};
