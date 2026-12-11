import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Search, UserRound, CalendarCheck, LogOut, ChevronDown, Menu, X, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function CustomerLayout() {
  const navigate = useNavigate();
  const { isAuthenticated, role, userName, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenus = () => {
    setLoginOpen(false);
    setRegisterOpen(false);
    setMobileOpen(false);
  };
  const handleLogout = () => {
    logout();
    closeMenus();
    navigate("/", { replace: true });
  };
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors ${isActive ? "text-emerald-800" : "text-[#52645a] hover:text-emerald-800"}`;

  const accountActions = () => isAuthenticated && role === "CUSTOMER" ? (
    <>
      <Link to="/customer/bookings" className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#dce8dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#173d32] hover:bg-[#f0f5ec]">
        <CalendarCheck size={16} /> My bookings
      </Link>
      <span className="hidden lg:inline-flex items-center gap-2 rounded-full bg-[#f0f5ec] px-4 py-2.5 text-sm font-semibold text-[#173d32]">
        <UserRound size={16} /> {userName || "Customer"}
      </span>
      <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full bg-[#173d32] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#245844]">
        <LogOut size={16} /><span className="hidden sm:inline">Logout</span>
      </button>
    </>
  ) : isAuthenticated && role === "VENDOR" ? (
    <>
      <Link to="/vendor/dashboard" className="rounded-full bg-[#f0f5ec] px-4 py-2.5 text-sm font-semibold text-[#173d32]">Vendor dashboard</Link>
      <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full bg-[#173d32] px-4 py-2.5 text-sm font-semibold text-white"><LogOut size={16} />Logout</button>
    </>
  ) : (
    <>
      <div className="relative">
        <button onClick={() => { setLoginOpen(!loginOpen); setRegisterOpen(false); }} className="inline-flex items-center gap-2 rounded-full border border-[#dce8dc] px-4 py-2.5 text-sm font-semibold text-[#173d32] hover:bg-[#f0f5ec]">Login <ChevronDown size={15} /></button>
        {loginOpen && <div className="absolute right-0 z-50 mt-3 w-48 overflow-hidden rounded-2xl border border-[#e6ece4] bg-white p-2 shadow-xl">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[#8a998e]">Continue as</p>
          <Link onClick={closeMenus} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-[#f0f5ec]" to="/customer/login">Customer</Link>
          <Link onClick={closeMenus} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-[#f0f5ec]" to="/vendor/login">Vendor</Link>
        </div>}
      </div>
      <div className="relative">
        <button onClick={() => { setRegisterOpen(!registerOpen); setLoginOpen(false); }} className="inline-flex items-center gap-2 rounded-full bg-[#173d32] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#245844]">Get started <ChevronDown size={15} /></button>
        {registerOpen && <div className="absolute right-0 z-50 mt-3 w-48 overflow-hidden rounded-2xl border border-[#e6ece4] bg-white p-2 shadow-xl">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[#8a998e]">Create an account</p>
          <Link onClick={closeMenus} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-[#f0f5ec]" to="/customer/register">Customer</Link>
          <Link onClick={closeMenus} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-[#f0f5ec]" to="/vendor/register">Vendor</Link>
        </div>}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#fffdf8] text-[#173d32]">
      <div className="hidden bg-[#173d32] py-2 text-center text-[11px] font-medium tracking-wide text-[#e8dfc8] sm:block">
        <Sparkles className="mr-2 inline" size={13} /> A little time for yourself goes a long way.
      </div>
      <header className="sticky top-0 z-40 border-b border-[#e9eee6] bg-[#fffdf8]/95 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-7">
          <Link to="/" onClick={closeMenus} className="font-serif text-[29px] font-bold tracking-tight text-[#173d32]">
            Glownest<span className="text-[#c49b58]">.</span>
            <span className="ml-2 hidden align-middle font-sans text-[9px] font-bold uppercase tracking-[.22em] text-[#839184] sm:inline">Beauty, made personal</span>
          </Link>
          <div className="hidden items-center gap-9 md:flex">
            <NavLink to="/" className={navClass}>Home</NavLink>
            <NavLink to="/salons" className={navClass}>Explore salons</NavLink>
            {isAuthenticated && role === "CUSTOMER" && <NavLink to="/customer/bookings" className={navClass}>My bookings</NavLink>}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <Link to="/salons" aria-label="Search salons" className="mr-1 rounded-full p-2.5 text-[#52645a] hover:bg-[#f0f5ec]"><Search size={19} /></Link>
            {accountActions()}
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-full border border-[#e2eae0] p-2.5 md:hidden" aria-label="Toggle menu">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
        {mobileOpen && <div className="border-t border-[#e9eee6] bg-[#fffdf8] p-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-4">
            <NavLink onClick={closeMenus} to="/" className={navClass}>Home</NavLink>
            <NavLink onClick={closeMenus} to="/salons" className={navClass}>Explore salons</NavLink>
            {isAuthenticated && role === "CUSTOMER" && <NavLink onClick={closeMenus} to="/customer/bookings" className={navClass}>My bookings</NavLink>}
            <div className="flex flex-wrap gap-2 border-t border-[#e9eee6] pt-4">{accountActions()}</div>
          </div>
        </div>}
      </header>
      <main><Outlet /></main>
      <footer className="mt-16 border-t border-[#e7ede4] bg-[#f0f5ec]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-9 text-center sm:flex-row sm:text-left">
          <Link to="/" className="font-serif text-2xl font-bold text-[#173d32]">Glownest<span className="text-[#c49b58]">.</span></Link>
          <p className="text-sm text-[#68766d]">Discover. Book. Glow. <span className="text-[#c49b58]">✦</span></p>
          <p className="text-xs text-[#87938a]">© {new Date().getFullYear()} Glownest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
