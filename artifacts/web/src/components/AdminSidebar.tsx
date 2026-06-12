import { Link, useLocation } from "wouter";
import { Plane, Users, BarChart3, Settings, PlaneTakeoff, Building2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/flights", label: "Flights", icon: Plane },
  { href: "/admin/aircraft", label: "Aircraft", icon: PlaneTakeoff },
  { href: "/admin/airports", label: "Airports", icon: Building2 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: TrendingUp },
];

export default function AdminSidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-60 shrink-0 bg-sidebar text-sidebar-foreground min-h-screen flex flex-col border-r border-sidebar-border">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2 text-sidebar-primary font-bold text-lg">
          <Plane className="w-5 h-5" />
          SkyBook Admin
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? location === href : location.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        <Link href="/" className="flex items-center gap-2 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
          Back to Site
        </Link>
      </div>
    </aside>
  );
}
