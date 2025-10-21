import {
    ScanLine,
    MapPin,
    Trophy,
    Users,
    BookOpen,
    type LucideIcon,
  } from 'lucide-react';
  
  type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
  };
  
  export const NAV_ITEMS: NavItem[] = [
    {
      label: 'Smart Scanner',
      href: '/dashboard',
      icon: ScanLine,
    },
    {
      label: 'Center Locator',
      href: '/dashboard/locator',
      icon: MapPin,
    },
    {
      label: 'Rewards',
      href: '/dashboard/rewards',
      icon: Trophy,
    },
    {
      label: 'Leaderboard',
      href: '/dashboard/leaderboard',
      icon: Users,
    },
    {
      label: 'Education Hub',
      href: '/dashboard/education',
      icon: BookOpen,
    },
  ];
  