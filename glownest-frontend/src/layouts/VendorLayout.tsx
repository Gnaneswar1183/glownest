import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, CalendarDays, Scissors, Store, LogOut, Menu, X, Sparkles, ArrowUpRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  { name: "Overview", path: "/vendor/dashboard", icon: LayoutDashboard },
  { name: "Bookings", path: "/vendor/bookings", icon: CalendarDays },
  { name: "Services & pricing", path: "/vendor/services", icon: Scissors },
  { name: "Salon profile", path: "/vendor/salon-profile", icon: Store },
];

export default function VendorLayout() {
  const navigate = useNavigate();
  const { logout, userName } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const displayName = userName || "Vendor";
  const initial = displayName.charAt(0).toUpperCase();
  const handleLogout = () => { logout(); navigate("/vendor/login", { replace: true }); };

  const renderMenuItems = () => menuItems.map(({ name, path, icon: Icon }) => (
    <NavLink key={path} to={path} onClick={() => setMobileMenuOpen(false)}
      className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-[#dcebdd] text-[#173d32] shadow-sm" : "text-[#d4e2d5] hover:bg-white/10 hover:text-white"}`}>
      <Icon size={18} strokeWidth={1.8} />{name}
      {path === "/vendor/dashboard" && <ArrowUpRight className="ml-auto opacity-0 transition group-hover:opacity-60" size={15} />}
    </NavLink>
  ));

  return (
    <div className="flex h-[100dvh] min-h-0 overflow-hidden bg-[#f5f7f1] text-[#173d32]">
      <aside className="hidden w-[270px] shrink-0 flex-col bg-[#173d32] text-white md:flex">
        <div className="border-b border-white/10 px-7 py-7">
          <h1 className="font-serif text-[29px] font-bold tracking-tight">Glownest<span className="text-[#d2b77f]">.</span></h1>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-[#d9dfc8]"><Sparkles size={12} /> Partner studio</div>
        </div>
        <nav className="flex-1 space-y-2 px-4 py-7">
          <p className="mb-4 px-4 text-[10px] font-bold uppercase tracking-[.2em] text-[#a9c4ad]">Manage your business</p>
          {renderMenuItems()}
        </nav>
        <div className="border-t border-white/10 p-4">
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#d4e2d5] transition hover:bg-white/10 hover:text-white"><LogOut size={18} /> Sign out</button>
          <p className="px-4 pt-3 text-[10px] text-[#9eb5a2]">Your business, beautifully managed.</p>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex h-[76px] items-center justify-between border-b border-[#e6ece3] bg-[#fffdf8]/95 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-xl border border-[#e1e9df] p-2 text-[#173d32] hover:bg-[#f0f5ec] md:hidden" aria-label="Toggle navigation">{mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}</button>
            <div>
              <p className="font-serif text-xl font-bold text-[#173d32]">Studio workspace</p>
              <p className="hidden text-xs text-[#829087] sm:block">A calm space to run your salon</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-[#f0f5ec] px-4 py-2 text-xs font-semibold text-[#54715b] sm:flex"><Sparkles size={14} /> Welcome back</div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#dcebdd] font-serif text-lg font-bold text-[#173d32] shadow-sm">{initial}</div>
            <span className="hidden max-w-36 truncate text-sm font-semibold text-[#40584a] lg:block">{displayName}</span>
          </div>
        </header>

        {mobileMenuOpen && <div className="fixed inset-0 top-[76px] z-30 bg-[#173d32] p-5 md:hidden">
          <nav className="space-y-2">{renderMenuItems()}</nav>
          <button onClick={handleLogout} className="mt-6 flex w-full items-center gap-3 rounded-xl border-t border-white/15 px-4 py-4 text-sm font-semibold text-white"><LogOut size={18} />Sign out</button>
        </div>}

        <main className="glow-enter min-h-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
