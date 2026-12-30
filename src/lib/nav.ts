// OWNER: Person 1. Sidebar links for all (app) routes.
import {
  CalendarCheck,
  Compass,
  FileText,
  FolderOpen,
  LayoutDashboard,
  PenLine,
  ScrollText,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/compatibility", label: "Opportunities", icon: Compass },
  { href: "/workspace", label: "My Applications", icon: FolderOpen },
  { href: "/cv-builder", label: "CV Builder", icon: FileText },
  { href: "/letter-assistant", label: "Letter Assistant", icon: PenLine },
  { href: "/tailored-letter", label: "Specialized Letter", icon: ScrollText },
  { href: "/ai-review", label: "AI Review", icon: Sparkles },
  { href: "/tracker", label: "Tracker", icon: CalendarCheck },
];

export const PUBLIC_NAV = [
  { href: "/blogs", label: "Blogs" },
  { href: "/login", label: "Log in" },
];
