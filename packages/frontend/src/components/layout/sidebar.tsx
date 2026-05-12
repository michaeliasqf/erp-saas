"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/lang";
import { useAuthStore } from "@/stores/auth-store";
import {
  LayoutDashboard,
  Package,
  FileText,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const getNavigation = (t: (path: string) => string) => [
  {
    label: t("sidebar.dashboard"),
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: t("sidebar.inventory"),
    href: "/inventory",
    icon: Package,
    submenu: [
      { label: t("sidebar.products"), href: "/inventory" },
      { label: t("sidebar.categories"), href: "/inventory/categories" },
    ],
  },
  {
    label: t("sidebar.sales"),
    href: "/sales",
    icon: FileText,
    submenu: [
      { label: t("sidebar.invoices"), href: "/sales" },
      { label: t("sidebar.customers"), href: "/sales/customers" },
    ],
  },
  {
    label: t("sidebar.purchases"),
    href: "/purchases",
    icon: ShoppingCart,
    submenu: [
      { label: t("sidebar.orders"), href: "/purchases" },
      { label: t("sidebar.suppliers"), href: "/purchases/suppliers" },
    ],
  },
];

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const t = useT();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen flex flex-col transition-all duration-300 ease-in-out",
        "bg-sidebar-bg text-sidebar-text border-r border-sidebar-border",
        isCollapsed ? "w-[68px]" : "w-64"
      )}
    >
      <div className={cn(
        "flex items-center border-b border-sidebar-border h-16 shrink-0",
        isCollapsed ? "justify-center px-2" : "justify-between px-4"
      )}>
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-white">{t("app.name")}</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="text-sidebar-muted hover:text-sidebar-text hover:bg-sidebar-hover shrink-0"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
        {getNavigation(t).map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <div key={item.href}>
              <Link
                href={item.submenu ? item.submenu[0].href : item.href}
                className={cn(
                  "sidebar-link",
                  active ? "sidebar-link-active" : "sidebar-link-inactive"
                )}
              >
                <Icon size={20} className="shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
              {!isCollapsed && item.submenu && (
                <div className="ml-3 mt-0.5 space-y-0.5 border-l border-sidebar-border pl-3">
                  {item.submenu.map((subItem) => {
                    const subActive = pathname === subItem.href;
                    return (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all duration-200",
                          subActive
                            ? "text-white bg-sidebar-hover font-medium"
                            : "text-sidebar-muted hover:text-sidebar-text hover:bg-sidebar-hover"
                        )}
                      >
                        <span className={cn(
                          "h-1 w-1 rounded-full transition-colors",
                          subActive ? "bg-primary" : "bg-sidebar-muted"
                        )} />
                        {subItem.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className={cn(
          "flex items-center gap-3",
          isCollapsed ? "justify-center" : ""
        )}>
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarFallback className="bg-primary/20 text-primary text-xs font-medium">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-sidebar-muted truncate">
                  {user?.email}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="text-sidebar-muted hover:text-destructive hover:bg-transparent shrink-0"
                title={t("auth.logout")}
              >
                <LogOut size={16} />
              </Button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
