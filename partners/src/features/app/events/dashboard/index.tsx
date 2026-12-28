import { Fragment } from "react";
import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Ticket,
  Undo2,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Stats } from "./modules/stats";
import { useEventStatsQuery } from "./hooks/query";
import { Fallback } from "@/modules/units/page/suspense";
import { TicketSales } from "./modules/tickets";
import { TrackProduct } from "./modules/track-product";
import { TrackMealDrinks } from "./modules/track-meal-drinks";
import { TrackGuestList } from "./modules/track-guest-list";
import {
  useUserMembershipQuery,
  useUserPropertiesQuery,
} from "../../global/hooks/query";
import { useEventDetailsQuery } from "../hooks/query";

const EventDashboard = () => {
  const { id } = useParams({ strict: false });
  const navigate = useNavigate();
  const { currency, view } = useSearch({
    from: "/app/events/$id/dashboard/",
  });

  const { data: stats, isLoading } = useEventStatsQuery({ id });
  const { data: user } = useUserPropertiesQuery();
  const { data: membership } = useUserMembershipQuery();
  const { data: event } = useEventDetailsQuery({ id });

  const organizerId =
    user?._id || membership?.account?._id || event?.admin?._id;
  const resolvedCurrency = currency || event?.currency;
  const isWaitlist = Boolean(
    event?.eventStatus === "waitlist" ||
      event?.isWaitlist ||
      event?.eventType === "waitlist",
  );

  const handleBackToOverview = () => {
    if (!id) return;
    navigate({
      to: "/app/events/$id/dashboard",
      params: { id },
      search: (prev) => ({
        ...prev,
        view: undefined,
      }),
    });
  };

  if (view === "tickets" && id) {
    return <TicketSales onBack={handleBackToOverview} />;
  }

  if ((view === "product" || view === "product-meal") && id) {
    return (
      <TrackProduct
        eventId={id}
        organizerId={organizerId}
        currency={resolvedCurrency}
        products={event?.products}
        onBack={handleBackToOverview}
      />
    );
  }

  if (view === "meal-drinks" && id) {
    return (
      <TrackMealDrinks
        eventId={id}
        organizerId={organizerId}
        foodMenu={event?.foodMenu}
        onBack={handleBackToOverview}
      />
    );
  }

  if (view === "guest-list" && id) {
    return (
      <TrackGuestList
        eventId={id}
        eventName={event?.name}
        onBack={handleBackToOverview}
      />
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header matching mockup */}
      <div className="flex items-center gap-3.5 pt-1">
        {id ? (
          <Link
            to="/app/events/$id"
            params={{ id }}
            className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/15 active:scale-95 transition-all shrink-0"
            title="Back to Event"
          >
            <ChevronLeft size={20} strokeWidth={2.25} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => navigate({ to: "/app" })}
            className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/15 active:scale-95 transition-all shrink-0"
            title="Back"
          >
            <ChevronLeft size={20} strokeWidth={2.25} />
          </button>
        )}

        <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
          Event Dashboard
        </h1>
      </div>

      {isLoading && <Fallback />}
      {!isLoading && id && (
        <Fragment>
          <Stats
            todayDonations={Number(stats?.todayDonations || 0)}
            pledge={Number(stats?.pledges || 0)}
            signups={Number(stats?.members || 0)}
            ticket={{
              revenue: Number(stats?.ticketValues || 0),
              sold: Number(stats?.tickets || 0),
            }}
          />

          {/* Manage your event section */}
          <div className="space-y-3.5 pt-1">
            <h3 className="text-base sm:text-lg font-extrabold text-primary px-0.5">
              Manage your event
            </h3>

            <div className="space-y-3">
              {/* Highlighted Primary Card: Tickets Sold */}
              <Link
                to="/app/events/$id/dashboard"
                params={{ id }}
                search={(prev) => ({
                  ...prev,
                  view: "tickets",
                })}
                className="w-full p-4 rounded-2xl bg-primary text-white flex items-center justify-between gap-3 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#8B3DFF] text-white flex items-center justify-center shrink-0">
                    <Ticket size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm sm:text-base leading-snug">
                      Tickets Sold
                    </p>
                    <p className="text-xs text-white/80 font-medium truncate">
                      Event Tickets Sold So Far
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-white/90 shrink-0" />
              </Link>

              {!isWaitlist && (
                <Fragment>
                  {/* Manage Refunds */}
                  <Link
                    to="/app/events/$id/refunds"
                    params={{ id }}
                    className="w-full p-4 rounded-2xl bg-white border border-zinc-200 text-primary flex items-center justify-between gap-3 shadow-xs hover:bg-zinc-50 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Undo2 size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm sm:text-base leading-snug">
                          Manage Refunds
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-primary shrink-0" />
                  </Link>

                  {/* Track Product */}
                  <Link
                    to="/app/events/$id/dashboard"
                    params={{ id }}
                    search={(prev) => ({
                      ...prev,
                      view: "product",
                    })}
                    className="w-full p-4 rounded-2xl bg-white border border-zinc-200 text-primary flex items-center justify-between gap-3 shadow-xs hover:bg-zinc-50 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <ShoppingBag size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm sm:text-base leading-snug">
                          Track Product
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-primary shrink-0" />
                  </Link>

                  {/* Meal / Drinks Chosen */}
                  <Link
                    to="/app/events/$id/dashboard"
                    params={{ id }}
                    search={(prev) => ({
                      ...prev,
                      view: "meal-drinks",
                    })}
                    className="w-full p-4 rounded-2xl bg-white border border-zinc-200 text-primary flex items-center justify-between gap-3 shadow-xs hover:bg-zinc-50 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <UtensilsCrossed size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm sm:text-base leading-snug">
                          Track Food / Drinks Menu
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-primary shrink-0" />
                  </Link>

                  {/* Track Guest List */}
                  <Link
                    to="/app/events/$id/dashboard"
                    params={{ id }}
                    search={(prev) => ({
                      ...prev,
                      view: "guest-list",
                    })}
                    className="w-full p-4 rounded-2xl bg-white border border-zinc-200 text-primary flex items-center justify-between gap-3 shadow-xs hover:bg-zinc-50 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Users size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm sm:text-base leading-snug">
                          Track Guest List
                        </p>
                        <p className="text-xs text-primary/65 font-medium truncate">
                          See your Special Invitees
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-primary shrink-0" />
                  </Link>
                </Fragment>
              )}
            </div>
          </div>
        </Fragment>
      )}
    </div>
  );
};

export default EventDashboard;
