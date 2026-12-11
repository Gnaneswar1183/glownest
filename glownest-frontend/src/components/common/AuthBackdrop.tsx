import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

type AuthBackdropProps = {
  children: ReactNode;
  /** Customer and vendor flows share the theme but shift the accent so they feel distinct. */
  variant?: "customer" | "vendor";
};

const themes = {
  customer: {
    orbA: "bg-emerald-400/25",
    orbB: "bg-[#e9d6a8]/20",
    orbC: "bg-teal-300/18",
    leaf: "text-emerald-200/30",
    sparkle: "text-[#e9d6a8]",
    caption: "Discover. Book. Glow.",
  },
  vendor: {
    orbA: "bg-teal-300/22",
    orbB: "bg-[#c49b58]/22",
    orbC: "bg-emerald-300/16",
    leaf: "text-[#e9d6a8]/26",
    sparkle: "text-emerald-200",
    caption: "Your business, beautifully managed.",
  },
} as const;

const sparkles = [
  { top: "14%", left: "11%", size: 24, delay: "0s" },
  { top: "27%", left: "86%", size: 30, delay: "1.4s" },
  { top: "63%", left: "7%", size: 28, delay: "2.8s" },
  { top: "79%", left: "88%", size: 20, delay: "2s" },
  { top: "8%", left: "72%", size: 16, delay: "3.6s" },
] as const;

export default function AuthBackdrop({
  children,
  variant = "customer",
}: AuthBackdropProps) {
  const theme = themes[variant];

  return (
    <div className="glow-auth-backdrop flex min-h-screen items-center justify-center px-5 py-12 sm:px-6">
      {/* Soft light and colour behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`glow-auth-orb left-[-7rem] top-[-6rem] h-[26rem] w-[26rem] ${theme.orbA}`}
        />
        <div
          className={`glow-auth-orb right-[-9rem] top-[18%] h-[30rem] w-[30rem] ${theme.orbB}`}
          style={{ animationDelay: "-6s" }}
        />
        <div
          className={`glow-auth-orb bottom-[-8rem] left-[22%] h-[24rem] w-[24rem] ${theme.orbC}`}
          style={{ animationDelay: "-11s" }}
        />

        {/* Dotted texture, fading out towards the middle */}
        <div className="glow-auth-dots absolute inset-0" />

        {/* Slow diagonal light sweep */}
        <div className="glow-auth-beam absolute inset-0" />

        {/* Thin ornamental rings */}
        <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10 sm:h-96 sm:w-96" />
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#e9d6a8]/15" />
        <div className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full border border-white/10" />

        {/* Botanical sprigs */}
        <BotanicalBranch
          className={`absolute -bottom-10 left-[-3rem] h-72 w-56 rotate-[8deg] sm:h-[26rem] sm:w-72 ${theme.leaf}`}
        />
        <BotanicalBranch
          className={`absolute -top-12 right-[-2.5rem] h-64 w-52 -rotate-[160deg] sm:h-80 sm:w-64 ${theme.leaf}`}
        />
        <BotanicalLeaf
          className={`absolute bottom-[14%] right-[8%] hidden h-16 w-16 rotate-[35deg] md:block ${theme.leaf}`}
        />
        <BotanicalLeaf
          className={`absolute left-[14%] top-[52%] hidden h-12 w-12 -rotate-[20deg] md:block ${theme.leaf}`}
        />

        {/* Faint twinkles */}
        {sparkles.map((sparkle, index) => (
          <span
            key={index}
            className={`glow-auth-twinkle absolute ${theme.sparkle}`}
            style={{
              top: sparkle.top,
              left: sparkle.left,
              animationDelay: sparkle.delay,
            }}
          >
            <Sparkles size={sparkle.size} strokeWidth={1.4} />
          </span>
        ))}
      </div>

      {/* Page content sits above the decoration */}
      <div className="relative z-10 flex w-full flex-col items-center">
        {children}

        <p className="mt-7 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-white/35">
          {theme.caption}
        </p>
      </div>
    </div>
  );
}

/** A hand-drawn style sprig used in the corners of the backdrop. */
export function BotanicalBranch({ className = "" }: { className?: string }) {
  const leaves = Array.from({ length: 8 }, (_, i) => ({
    y: 44 + i * 33,
    side: i % 2 === 0 ? -1 : 1,
    size: 1 - i * 0.07,
  }));

  return (
    <svg
      viewBox="0 0 240 340"
      fill="none"
      className={className}
      aria-hidden="true"
      role="presentation"
    >
      <path
        d="M120 340C120 250 118 160 96 60C90 34 84 16 76 2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {leaves.map((leaf, i) => (
        <g
          key={i}
          transform={`translate(${114 - i * 2.4} ${leaf.y}) rotate(${leaf.side * (34 + i * 3)}) scale(${leaf.size})`}
        >
          <path
            d="M0 0C22 -18 58 -20 78 0C58 20 22 18 0 0Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M4 0H70" stroke="currentColor" strokeWidth="1" />
        </g>
      ))}
      <circle cx="76" cy="6" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function BotanicalLeaf({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 74C6 40 26 10 74 6C78 44 50 72 6 74Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M14 66C30 48 46 32 66 14" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
