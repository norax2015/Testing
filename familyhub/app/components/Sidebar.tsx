'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/app/lib/supabase';
import { FamilyMember } from '@/app/types';
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  BookOpen,
  ShoppingCart,
  FileText,
  Gift,
  Bell,
  Users,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  currentUser: any;
  currentMember: FamilyMember | null;
}

const navItems = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/calendar', label: 'Calendar', icon: Calendar },
  { href: '/app/tasks', label: 'To-Do List', icon: CheckSquare },
  { href: '/app/homework', label: 'Homework', icon: BookOpen },
  { href: '/app/groceries', label: 'Groceries', icon: ShoppingCart },
  { href: '/app/bills', label: 'Bills', icon: FileText },
  { href: '/app/rewards', label: 'Rewards', icon: Gift },
  { href: '/app/notifications', label: 'Notifications', icon: Bell },
  { href: '/app/family', label: 'Family', icon: Users },
  { href: '/app/reports', label: 'Reports', icon: BarChart3 },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ currentUser, currentMember }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Logo/Title */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-indigo-600">FamilyHub</h1>
        <p className="text-sm text-gray-600 mt-1">Family Management</p>
      </div>

      {/* User Info */}
      {currentMember && (
        <div className="p-4 bg-indigo-50 border-b border-gray-200">
          <p className="text-sm font-medium text-gray-700">{currentMember.name}</p>
          <p className="text-xs text-gray-600 mt-1 capitalize">{currentMember.role}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign Out Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <span className="text-sm font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
