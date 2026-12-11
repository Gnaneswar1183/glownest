import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Clock,
  Phone,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getSalons } from "../../services/salonService";
import type { Salon } from "../../types/salon";
import {
  BotanicalBranch,
  BotanicalLeaf,
} from "../../components/common/AuthBackdrop";

interface SalonPageResponse {
  content: Salon[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export default function SalonsPage() {
  const [salons, setSalons] = useState<Salon[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const serviceFilter = searchParams.get("service")?.trim() ?? "";

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSalons(
          serviceFilter ? { service: serviceFilter } : undefined
        );
        const response = data as SalonPageResponse;

        setSalons(response.content ?? []);
      } catch (err) {
        console.error("Salon API Error:", err);
        setError("Unable to load salons. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSalons();
  }, [serviceFilter]);

  const clearServiceFilter = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredSalons = salons.filter((salon) => {
    const searchTerm = search.toLowerCase();

    return (
      salon.name.toLowerCase().includes(searchTerm) ||
      salon.city?.toLowerCase().includes(searchTerm) ||
      salon.category?.toLowerCase().includes(searchTerm)
    );
  });

  const handleViewSalon = (salonId: number) => {
    navigate(`/salons/${salonId}`);
  };

  return (
    <div className="min-h-screen bg-[#fffdf8] text-[#173d32]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#173d32] px-6 pb-16 pt-14 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -left-28 -top-32 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="absolute -right-20 top-0 h-96 w-96 rounded-full bg-[#c49b58]/20 blur-3xl" />
          <div className="glow-soft-pattern absolute inset-0 opacity-[0.07]" />
          <BotanicalBranch className="absolute -bottom-20 right-[-2rem] h-72 w-56 -rotate-[160deg] text-[#e9d6a8]/15" />
          <BotanicalLeaf className="absolute left-[4%] top-10 hidden h-14 w-14 -rotate-12 text-emerald-200/25 md:block" />
          <Sparkles
            className="absolute right-[22%] top-10 text-[#e9d6a8]/60"
            size={24}
            strokeWidth={1.4}
          />
          <Sparkles
            className="absolute bottom-10 left-[38%] text-emerald-200/40"
            size={17}
            strokeWidth={1.6}
          />
        </div>

        <div className="relative mx-auto max-w-7xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#e9d6a8]">
            Find your perfect salon
          </p>

          <h1 className="glow-page-title mt-4 max-w-2xl text-4xl font-bold leading-[1.1] text-white md:text-5xl">
            Explore{" "}
            <span className="font-serif italic font-medium text-[#e9d6a8]">
              salons
            </span>{" "}
            near you.
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-emerald-100/75">
            Discover the best salons and beauty services around you — then make
            a little time for yourself.
          </p>

          <div className="relative mt-8 max-w-xl">
            <Search
              className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#173d32]"
              size={19}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search salons, cities or categories"
              className="w-full rounded-full border-[#e7ded0] bg-[#fffdf8] py-4 pl-12 pr-5 text-[#173d32] shadow-lg shadow-black/20 placeholder:text-[#8a998e]"
            />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-emerald-300/40 via-[#e9d6a8]/70 to-emerald-300/40" />
      </section>

      {/* LISTING */}
      <section className="relative mx-auto max-w-7xl overflow-hidden px-6 py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-[#d9e9d5]/50 blur-3xl"
        />

        <div className="relative">
          {serviceFilter && (
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d5b2] bg-[#f7eeda] px-4 py-2 text-sm font-semibold text-[#8a6a34]">
                <Sparkles size={14} />
                {serviceFilter} services
              </span>

              <button
                onClick={clearServiceFilter}
                className="text-sm font-semibold text-[#173d32] underline decoration-[#c49b58] decoration-2 underline-offset-4 transition hover:text-[#245844]"
              >
                Show all salons
              </button>
            </div>
          )}

          <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-[#e8eee6] pb-6">
            <div>
              <p className="glow-eyebrow">The collection</p>

              <h2 className="glow-page-title mt-2 text-3xl font-bold text-[#173d32] md:text-4xl">
                Available salons
              </h2>
            </div>

            <span className="rounded-full bg-[#f0f5ec] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#52645a]">
              {filteredSalons.length}{" "}
              {filteredSalons.length === 1 ? "salon" : "salons"} found
            </span>
          </div>

          {loading && (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
              <Sparkles
                className="animate-pulse text-[#c49b58]"
                size={30}
                strokeWidth={1.4}
              />

              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8a998e]">
                Finding salons near you
              </p>
            </div>
          )}

          {error && (
            <div className="glow-surface py-14 text-center">
              <p className="font-serif text-xl text-[#173d32]">
                Something got in the way
              </p>

              <p className="mt-2 text-sm text-[#a9534d]">{error}</p>
            </div>
          )}

          {!loading && !error && filteredSalons.length === 0 && (
            <div className="glow-surface relative overflow-hidden px-6 py-16 text-center">
              <BotanicalLeaf className="absolute -bottom-6 -right-4 h-28 w-28 text-[#d9e9d5]" />

              <div className="relative">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f0f5ec] text-[#173d32]">
                  <Search size={26} />
                </div>

                <h3 className="glow-page-title mt-5 text-2xl font-bold text-[#173d32]">
                  No salons found
                </h3>

                <p className="mx-auto mt-3 max-w-md text-[#68766d]">
                  {serviceFilter
                    ? `No salons offer ${serviceFilter} services yet. Try another service or explore everything.`
                    : "Try searching with a different name or city."}
                </p>

                {serviceFilter && (
                  <button
                    onClick={clearServiceFilter}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#173d32] px-6 py-3 font-semibold text-white transition hover:bg-[#245844]"
                  >
                    Show all salons
                    <ArrowRight size={16} className="text-[#e9d6a8]" />
                  </button>
                )}
              </div>
            </div>
          )}

          {!loading && !error && filteredSalons.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredSalons.map((salon) => (
                <article
                  key={salon.id}
                  onClick={() => handleViewSalon(salon.id)}
                  className="glow-enter group flex cursor-pointer flex-col overflow-hidden rounded-[26px] border border-[#e6ece4] bg-[#fffdf8] shadow-[0_12px_35px_rgb(23_61_50/6%)] transition duration-300 hover:-translate-y-1.5 hover:border-[#dcc9a5] hover:shadow-[0_24px_50px_rgb(23_61_50/13%)]"
                >
                  <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#e7efe2]">
                    {salon.imageUrl ? (
                      <img
                        src={new URL(
                          salon.imageUrl,
                          import.meta.env.VITE_API_BASE_URL
                        ).toString()}
                        alt={salon.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <span className="font-serif text-6xl font-bold text-[#173d32]/35">
                        {salon.name.charAt(0)}
                      </span>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-[#173d32]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e9d6a8] backdrop-blur">
                      {salon.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="glow-page-title text-[22px] font-bold leading-snug text-[#173d32]">
                      {salon.name}
                    </h3>

                    <p className="mt-2 min-h-[2.5rem] text-sm leading-6 text-[#68766d]">
                      {salon.description ||
                        "A lovely spot for your next beauty appointment."}
                    </p>

                    <div className="mt-5 space-y-2.5 text-sm text-[#52645a]">
                      <p className="flex items-start gap-2.5">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-[#c49b58]"
                        />
                        <span>
                          {salon.address}, {salon.city}
                        </span>
                      </p>

                      <p className="flex items-center gap-2.5">
                        <Phone size={16} className="shrink-0 text-[#c49b58]" />
                        {salon.phone}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#eef2ec] pt-5">
                      <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a998e]">
                        <Clock size={14} className="shrink-0" />
                        {salon.openingTime?.slice(0, 5)} –{" "}
                        {salon.closingTime?.slice(0, 5)}
                      </span>

                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          handleViewSalon(salon.id);
                        }}
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#173d32] px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-[#245844]"
                      >
                        View salon
                        <ArrowRight
                          size={15}
                          className="text-[#e9d6a8] transition group-hover:translate-x-0.5"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
