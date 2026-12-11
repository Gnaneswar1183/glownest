import { Link } from "react-router-dom";
import {
  Search,
  Scissors,
  CalendarCheck,
  Sparkles,
  Heart,
  ArrowRight,
  Clock,
  Star,
  Flower2,
  Brush,
  Gem,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import type { ReactNode } from "react";

const categories = [
  {
    name: "Hair Styling",
    description: "Cuts, colours & styling",
    service: "Hair",
    icon: Scissors,
    color: "bg-emerald-100",
    iconColor: "text-emerald-800",
  },
  {
    name: "Spa & Wellness",
    description: "Relax, refresh & recharge",
    service: "Spa",
    icon: Flower2,
    color: "bg-rose-100",
    iconColor: "text-rose-700",
  },
  {
    name: "Skin Care",
    description: "Facials & skin treatments",
    service: "Skin",
    icon: Sparkles,
    color: "bg-amber-100",
    iconColor: "text-amber-700",
  },
  {
    name: "Nail Studio",
    description: "Manicures & nail art",
    service: "Nails",
    icon: Brush,
    color: "bg-purple-100",
    iconColor: "text-purple-700",
  },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#fffdf8] text-[#173d32]">
      {/* HERO SECTION */}
      <section className="relative bg-[#f0f5ec]">
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-amber-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 py-16 md:grid-cols-2 md:py-24 lg:py-28">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/70 px-4 py-2 text-sm font-semibold text-emerald-800">
              <Sparkles size={15} />
              BEAUTY BEGINS WITH YOU
            </div>

            <h1 className="max-w-xl text-5xl font-bold leading-[1.12] tracking-tight text-[#173d32] md:text-6xl lg:text-7xl">
              A little
              <span className="relative mx-3 inline-block font-serif font-medium italic text-emerald-700">
                glow
                <svg
                  viewBox="0 0 150 12"
                  className="absolute -bottom-2 left-0 w-full"
                  fill="none"
                >
                  <path
                    d="M3 8C42 -1 104 -1 147 7"
                    stroke="#c59c58"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              goes a long way.
            </h1>

            <p className="mt-8 max-w-lg text-lg leading-8 text-gray-600">
              Discover your favourite beauty spots, explore amazing services,
              and make time for the moments that make you feel wonderful.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/salons"
                className="inline-flex items-center gap-3 rounded-full bg-[#173d32] px-8 py-4 font-semibold text-white shadow-lg shadow-emerald-950/15 transition hover:-translate-y-1 hover:bg-emerald-800"
              >
                Explore Salons
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/salons"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/20 bg-white/70 px-7 py-4 font-semibold text-[#173d32] transition hover:bg-white"
              >
                <Search size={18} />
                Find a Service
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <ShieldCheck size={19} className="text-emerald-700" />
                Trusted salons
              </div>
              <div className="flex items-center gap-2">
                <CalendarCheck size={19} className="text-emerald-700" />
                Easy booking
              </div>
              <div className="flex items-center gap-2">
                <Heart size={19} className="text-emerald-700" />
                Your self-care space
              </div>
            </div>
          </div>

          {/* ILLUSTRATED HERO */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute left-8 top-8 h-72 w-72 rounded-full bg-[#d9e9d5] md:h-96 md:w-96" />

            <div className="absolute right-5 top-10 rotate-12 text-emerald-700">
              <Sparkles size={38} strokeWidth={1.3} />
            </div>

            <div className="absolute left-2 top-24 -rotate-12 text-[#b38c4e]">
              <Sparkles size={28} strokeWidth={1.5} />
            </div>

            <div className="relative z-10">
              <HeroIllustration />
            </div>

            <div className="absolute -bottom-1 left-0 z-20 flex items-center gap-3 rounded-2xl border border-white bg-white/95 p-4 shadow-xl md:-left-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Scissors size={23} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#173d32]">
                  Your beauty journey
                </p>
                <p className="text-xs text-gray-500">
                  Starts right here
                </p>
              </div>
            </div>

            <div className="absolute -right-1 top-1/2 z-20 hidden -translate-y-1/2 rounded-2xl border border-white bg-white/95 p-4 shadow-xl sm:block">
              <div className="flex items-center gap-2 text-amber-500">
                <Star size={17} fill="currentColor" />
                <Star size={17} fill="currentColor" />
                <Star size={17} fill="currentColor" />
              </div>
              <p className="mt-1 text-xs font-semibold text-[#173d32]">
                Feel good. Look good.
              </p>
            </div>
          </div>
        </div>

        <div className="h-3 bg-gradient-to-r from-emerald-200 via-[#d9c69d] to-emerald-200" />
      </section>

      {/* CATEGORY SECTION */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-emerald-700">
            Find your moment
          </p>

          <h2 className="text-3xl font-bold text-[#173d32] md:text-4xl">
            What are you in the mood for?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-gray-500">
            Whatever makes you feel your best, there's a place for it at
            Glownest.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                to={`/salons?service=${encodeURIComponent(category.service)}`}
                key={category.name}
                className="group rounded-3xl border border-gray-100 bg-white p-5 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl md:p-8"
              >
                <div
                  className={`mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] ${category.color} transition duration-300 group-hover:rotate-6 group-hover:scale-110`}
                >
                  <Icon
                    size={36}
                    strokeWidth={1.5}
                    className={category.iconColor}
                  />
                </div>

                <h3 className="mt-5 font-bold text-[#173d32]">
                  {category.name}
                </h3>

                <p className="mt-2 text-xs text-gray-500 md:text-sm">
                  {category.description}
                </p>

                <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 opacity-0 transition group-hover:opacity-100">
                  Explore <ArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#f4f5ed] px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-emerald-700">
                Simple as it should be
              </p>

              <h2 className="max-w-lg text-4xl font-bold leading-tight text-[#173d32] md:text-5xl">
                Your next favourite salon is just a few clicks away.
              </h2>

              <p className="mt-6 max-w-lg leading-7 text-gray-600">
                Finding the right beauty service shouldn't be complicated.
                Glownest makes discovering salons and booking appointments
                simple.
              </p>

              <Link
                to="/salons"
                className="mt-8 inline-flex items-center gap-2 font-bold text-emerald-800 transition hover:gap-4"
              >
                Start exploring <ArrowRight size={19} />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Feature
                number="01"
                icon={<Search size={25} />}
                title="Discover"
                description="Find salons around you and explore the services they offer."
              />

              <Feature
                number="02"
                icon={<Gem size={25} />}
                title="Choose"
                description="Explore treatments, compare prices and find what suits you."
              />

              <Feature
                number="03"
                icon={<CalendarCheck size={25} />}
                title="Book"
                description="Choose your preferred service and schedule your visit."
              />

              <Feature
                number="04"
                icon={<Heart size={25} />}
                title="Enjoy"
                description="Show up, relax and make some time for yourself."
              />
            </div>
          </div>
        </div>
      </section>

      {/* SELF CARE BANNER */}
      <section className="px-6 py-20 md:py-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-[#173d32] px-7 py-16 text-center md:px-16 md:py-20">
          <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -right-10 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-[#e9d6a8]">
              <Sparkles size={31} />
            </div>

            <p className="mt-6 text-sm font-bold uppercase tracking-[0.25em] text-[#e9d6a8]">
              A moment just for you
            </p>

            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight text-white md:text-5xl">
              Because taking care of yourself is always in style.
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-emerald-100/75">
              Discover wonderful salons, find your perfect service and give
              yourself something to look forward to.
            </p>

            <Link
              to="/salons"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#e9d6a8] px-8 py-4 font-bold text-[#173d32] transition hover:-translate-y-1 hover:bg-white"
            >
              Find Your Salon
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER STRIP
      <section className="border-t border-emerald-100 bg -[#f4f5ed] px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-sm text-gray-500 md:flex-row md:text-left">
          <p className="font-serif text-xl font-bold text-[#173d32]">
            Glownest<span className="text-emerald-600">.</span>
          </p>

          <p>Discover. Book. Glow. ✨</p>

          <div className="flex items-center gap-2">
            <MapPin size={15} />
            Your beauty, your way
          </div>
        </div>
      </section> */}
    </main>
  );
}

function Feature({
  number,
  icon,
  title,
  description,
}: {
  number: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-3xl border border-white bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 transition group-hover:bg-[#173d32] group-hover:text-white">
          {icon}
        </div>

        <span className="font-serif text-3xl text-emerald-100">
          {number}
        </span>
      </div>

      <h3 className="mt-6 text-xl font-bold text-[#173d32]">{title}</h3>

      <p className="mt-3 text-sm leading-6 text-gray-500">{description}</p>
    </div>
  );
}

/* Decorative custom SVG illustration */
function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 560 540"
      className="w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of a hairstylist with beauty tools"
    >
      {/* Decorative leaves */}
      <path
        d="M90 350C40 280 55 200 115 165C130 230 120 290 90 350Z"
        fill="#A7C6A1"
      />
      <path
        d="M90 350C90 270 100 220 115 165"
        stroke="#517C5A"
        strokeWidth="3"
      />
      <path
        d="M105 300C65 270 65 240 68 220"
        stroke="#517C5A"
        strokeWidth="2"
      />

      <path
        d="M460 330C510 270 495 205 450 185C430 245 438 295 460 330Z"
        fill="#B5D0AA"
      />
      <path
        d="M460 330C455 270 450 220 450 185"
        stroke="#517C5A"
        strokeWidth="3"
      />

      {/* Hairdresser body */}
      <path
        d="M170 470C170 390 210 350 280 350C355 350 390 400 400 470L420 520H140L170 470Z"
        fill="#234D3E"
      />

      {/* Neck */}
      <path
        d="M250 320V375C270 395 300 395 320 375V315"
        fill="#D89D78"
      />

      {/* Hair behind head */}
      <path
        d="M195 190C180 105 235 55 310 75C395 95 405 170 385 250L370 335L180 325L195 190Z"
        fill="#49312B"
      />

      {/* Face */}
      <path
        d="M205 175C205 115 250 92 295 100C350 107 365 145 355 210L345 280C330 330 285 350 245 325C215 307 200 250 205 175Z"
        fill="#E9B28D"
      />

      {/* Hair front */}
      <path
        d="M195 195C185 115 220 75 280 70C340 60 380 110 370 180C350 155 325 145 305 120C285 165 240 165 195 195Z"
        fill="#49312B"
      />
      <path
        d="M205 180C185 230 190 275 215 305C195 270 205 230 205 180Z"
        fill="#49312B"
      />
      <path
        d="M355 175C385 220 380 270 355 315C365 260 350 220 355 175Z"
        fill="#49312B"
      />

      {/* Face details */}
      <path
        d="M238 215C248 207 260 207 270 215"
        stroke="#563A31"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M302 215C312 207 324 207 334 215"
        stroke="#563A31"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M252 230C252 238 258 238 258 230"
        stroke="#49312B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M315 230C315 238 321 238 321 230"
        stroke="#49312B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M280 240L274 270L288 270"
        stroke="#C48268"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M266 291C278 300 294 300 306 290"
        stroke="#A9534D"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Shirt collar */}
      <path
        d="M245 365L280 405L315 365L345 385L320 520H240L215 385L245 365Z"
        fill="#F4E9D8"
      />
      <path
        d="M245 365L280 405L260 435L230 380"
        fill="#D8C5A7"
      />
      <path
        d="M315 365L280 405L300 435L330 380"
        fill="#D8C5A7"
      />

      {/* Hand and scissors */}
      <path
        d="M355 390C375 370 390 345 400 320L420 330L405 390L380 420"
        fill="#E9B28D"
      />
      <path
        d="M395 310L420 275"
        stroke="#C49B58"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M420 310L395 275"
        stroke="#C49B58"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="390" cy="270" r="13" stroke="#C49B58" strokeWidth="5" />
      <circle cx="425" cy="270" r="13" stroke="#C49B58" strokeWidth="5" />

      {/* Decorative hair comb */}
      <g transform="translate(90 390) rotate(-25)">
        <rect
          x="0"
          y="0"
          width="90"
          height="15"
          rx="5"
          fill="#C49B58"
        />
        {Array.from({ length: 10 }).map((_, i) => (
          <path
            key={i}
            d={`M${8 + i * 8} 15V29`}
            stroke="#A47D3E"
            strokeWidth="2"
          />
        ))}
      </g>

      {/* Stars */}
      <path
        d="M440 105L447 122L464 129L447 136L440 153L433 136L416 129L433 122L440 105Z"
        fill="#C49B58"
      />
      <path
        d="M120 110L125 121L136 126L125 131L120 142L115 131L104 126L115 121L120 110Z"
        fill="#7EAA79"
      />
      <circle cx="450" cy="195" r="5" fill="#C49B58" />
      <circle cx="125" cy="175" r="4" fill="#C49B58" />
    </svg>
  );
}