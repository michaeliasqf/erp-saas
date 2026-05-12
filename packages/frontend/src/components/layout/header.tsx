"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/lang";
import { useThemeStore } from "@/stores/theme-store";
import { useAuthStore } from "@/stores/auth-store";
import {
  Menu,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  onMenuClick: () => void;
  isCollapsed: boolean;
}

const breadcrumbMap: Record<string, { label: string; href?: string }[]> = {
  "/dashboard": [{ label: "Dashboard" }],
  "/profile": [{ label: "Perfil" }],
  "/settings": [{ label: "Configuración" }],
  "/inventory": [
    { label: "Inventory", href: "/inventory" },
    { label: "Products" },
  ],
  "/inventory/categories": [
    { label: "Inventory", href: "/inventory" },
    { label: "Categories" },
  ],
  "/sales": [
    { label: "Sales", href: "/sales" },
    { label: "Invoices" },
  ],
  "/sales/customers": [
    { label: "Sales", href: "/sales" },
    { label: "Customers" },
  ],
  "/purchases": [
    { label: "Purchases", href: "/purchases" },
    { label: "Purchase Orders" },
  ],
  "/purchases/suppliers": [
    { label: "Purchases", href: "/purchases" },
    { label: "Suppliers" },
  ],
};

export function Header({ onMenuClick, isCollapsed }: HeaderProps) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();

  const breadcrumbs = breadcrumbMap[pathname] || [];

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 h-16 z-30 transition-all duration-300 flex items-center justify-between px-4",
        "glass border-b border-border",
        isCollapsed ? "left-16" : "left-64"
      )}
    >
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="md:hidden text-muted-foreground"
        >
          <Menu size={20} />
        </Button>

        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground flex items-center"
          >
            <Home size={14} />
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center">
              <ChevronRight size={14} className="text-muted-foreground mx-1" />
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground font-medium">
                  {crumb.label}
                </span>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="text-muted-foreground"
          title={theme === "light" ? t("header.switchToDark") : t("header.switchToLight")}
        >
          {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 h-10">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="bg-primary-600 text-white text-xs">
                  {user ? getInitials(user.name) : "U"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline text-sm font-medium">
                {user?.name || "User"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t("auth.myAccount")}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => router.push("/profile")}>
              <User size={16} />
              <span>{t("auth.profile")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => router.push("/settings")}>
              <Settings size={16} />
              <span>{t("auth.settings")}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="gap-2 cursor-pointer text-red-600 dark:text-red-400"
              onClick={logout}
            >
              <LogOut size={16} />
              <span>{t("auth.logout")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
