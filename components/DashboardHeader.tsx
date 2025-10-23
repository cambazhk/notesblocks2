'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileText, User, LogOut, Shield, CreditCard } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function DashboardHeader() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth/sign-in');
  };

  const initials = user?.email?.substring(0, 2).toUpperCase() || 'U';

  return (
    <header className="border-b border-slate-800 bg-slate-900 shadow-sm">
      <div className="flex h-16 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold group">
          <div className="h-8 w-8 rounded-lg bg-[#364a51] flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg text-white">NotesBlocks</span>
        </Link>

        <div className="ml-auto flex items-center gap-4">
          {profile?.plan && (
            <div className="text-sm px-3 py-1.5 bg-[#364a51]/20 rounded-full border border-[#364a51]/30">
              <span className="text-slate-400">Plan: </span>
              <span className="font-semibold text-[#6b8a95]">{profile.plan.name}</span>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/account')}
            className="gap-2 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <CreditCard className="h-4 w-4" />
            Pricing
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.email}</p>
                  <p className="text-xs leading-none text-slate-500">
                    {profile?.storage_used_mb?.toFixed(2) || 0} MB used
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/account')}>
                <User className="mr-2 h-4 w-4" />
                Account
              </DropdownMenuItem>
              {profile?.is_admin && (
                <DropdownMenuItem onClick={() => router.push('/admin')}>
                  <Shield className="mr-2 h-4 w-4" />
                  Admin
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
