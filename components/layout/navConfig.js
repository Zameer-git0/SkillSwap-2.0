import {
  LayoutDashboard,
  Compass,
  Send,
  Inbox,
  Users,
  MessageSquare,
  Calendar,
  PlayCircle,
  User
} from 'lucide-react';

export const desktopNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Discover', href: '/discover', icon: Compass },
  { name: 'Requests Sent', href: '/requests-sent', icon: Send },
  { name: 'Requests Received', href: '/requests-received', icon: Inbox },
  { name: 'Matches', href: '/matches', icon: Users },
  { name: 'Messages', href: '/chat', icon: MessageSquare },
  { name: 'Sessions', href: '/session', icon: Calendar },
  { name: 'Ongoing', href: '/ongoing', icon: PlayCircle },
  { name: 'Profile', href: '/profile', icon: User },
];

export const mobileNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Discover', href: '/discover', icon: Compass },
  { name: 'Matches', href: '/matches', icon: Users },
  { name: 'Messages', href: '/chat', icon: MessageSquare },
  { name: 'Profile', href: '/profile', icon: User },
];
