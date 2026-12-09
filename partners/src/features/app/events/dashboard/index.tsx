import { Fragment } from "react";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { Header } from "../../global/header";
import { Stats } from "./modules/stats";
import { useEventStatsQuery } from "./hooks/query";
import { Fallback } from "@/modules/units/page/suspense";
import { TicketSales } from "./modules/tickets";
import { TrackProductAndMeal } from "./modules/track-product-meal";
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

  const { data: stats } = useEventStatsQuery({ id });
  const { data: user } = useUserPropertiesQuery();
  const { data: membership } = useUserMembershipQuery();
  const { data: event } = useEventDetailsQuery({ id });

  const organizerId =
    user?._id || membership?.account?._id || event?.admin?._id;
  const resolvedCurrency = currency || event?.currency;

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

  if (view === "product-meal" && id) {
    return (
      <TrackProductAndMeal
        eventId={id}
        organizerId={organizerId}
        currency={resolvedCurrency}
        onBack={handleBackToOverview}
      />
    );
  }

  if (view === "guest-list") {
    return (
      <TrackGuestList
        eventName={event?.name}
        onBack={handleBackToOverview}
      />
    );
  }

  return (
    <div className="space-y-5">
      <Header
        header={{
          title: "Event Dashboard",
          position: "inline",
        }}
        previousButtonRoute={`/app/events/${id}`}
      />
      {!stats && <Fallback />}
      {stats && id && (
        <Fragment>
          <Stats
            todayDonations={stats.todayDonations}
            pledge={Number(stats.pledges || 0)}
            signups={stats.members}
            ticket={{
              revenue: Number(stats.ticketValues || 0),
              sold: stats.tickets || 0,
            }}
          />
          <TicketSales />
        </Fragment>
      )}
    </div>
  );
};

export default EventDashboard;
