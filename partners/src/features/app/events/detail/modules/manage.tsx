import { Button } from "@/modules/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { SquarePen, Copy, Trash2 } from "lucide-react";
import { getDateStatePrecise, isAtLeast7DaysAhead } from "@/helpers/time";
import { useEventFormStore } from "@/features/app/global/hooks/logic";
import { Event } from "@/features/app/global/types";
import { safeExtractDate, safeGetTimeFromISO } from "../../edit/helpers/time";
import { getSafeCoordinate } from "../../edit/helpers/location";
import { useCurrencyStore } from "@/stores/currency";
import { ActionDrawer } from "@/modules/units/page/action";
import { useEventTerminationByIDMutation } from "../hooks/mutation";
import { usePermissions } from "@/hooks/use-permissions";

export const Manage = ({
  id,
  event,
}: {
  id: string;
  endDate: string;
  event: Event;
}) => {
  const { canEditEvent, canDeleteEvent, canCreateEvent } = usePermissions();
  const issueRefund = event.endTime ? isAtLeast7DaysAhead(event.endTime) : false;
  const { mutate, isPending, isSuccess, isError } =
    useEventTerminationByIDMutation({
      id,
      shouldRefund: issueRefund,
    });

  const { setSelectedCurrency, getSymbolByValue } = useCurrencyStore();
  const { setFormState } = useEventFormStore();
  const navigate = useNavigate();
  const dateState = getDateStatePrecise(
    event.endTime || "",
    event.eventEndDate || event.endTime || "",
  );

  const handleEventDuplication = () => {
    const startTime = safeGetTimeFromISO(event.endTime);
    const endTime = safeGetTimeFromISO(event.eventEndDate);

    const startDate = safeExtractDate(event.endTime);
    const endDate = safeExtractDate(event.eventEndDate);

    const longitude = getSafeCoordinate(event.loc?.coordinates, 0);
    const latitude = getSafeCoordinate(event.loc?.coordinates, 1);

    const currency = event.currency;
    const currencySymbol = getSymbolByValue(event.currency);

    if (currencySymbol) {
      setSelectedCurrency({
        symbol: currencySymbol,
        value: currency,
      });
    }

    const isHybrid = Boolean(event.meetingLink && event.address);
    const isOnlineEvent = Boolean(event.meetingLink && !event.address);
    const eventType =
      event.eventType ||
      (isHybrid ? "hybrid" : isOnlineEvent ? "online" : "in-person");

    const locationDetails: any = {
      ...(event.meetingLink ? { meetingLink: event.meetingLink } : {}),
      ...(event.address
        ? {
            address: event.address,
            longitude,
            latitude,
          }
        : {}),
    };

    setFormState({
      name: event.name,
      ...locationDetails,
      eventType: eventType as any,
      isOnlineEvent,
      ...(event.category && {
        category: {
          id: event.category._id,
          image: event.category.image,
          name: event.category.name,
        },
      }),
      absorbFees: event.absorbFees,
      description: event.description,
      endDate,
      startDate,
      startTime,
      endTime,
      photo: event.photo,
      eventId: event._id,
      privacy: event.privacy,
      currentTicketIndex: 1,
      ...(Array.isArray(event.ticketing) && {
        ticketing: event.ticketing.map((ticket) => ({
          ...ticket,
          ticketPrice: Math.abs(Number((ticket.ticketPrice || 0) / 100)),
          salesStartDate: safeExtractDate(ticket.salesStartDate),
          salesEndDate: safeExtractDate(ticket.salesEndDate),
        })),
      }),
      ...(event.eventPledge &&
        event.eventPledge.organizations &&
        event.eventPledge.minimumPledge && {
        fundRaiser: {
          fundRaisingGoal: Math.abs(
            Number(event.eventPledge.minimumPledge / 100),
          ),
          organizations: event.eventPledge.organizations.map(
            (organization) => ({
              name: organization.name,
              id: organization._id,
            }),
          ),
        },
      }),
      ...(event.recurrence && {
        recurrence: event.recurrence as any,
      }),
    });

    navigate({
      to: "/app/events/create",
    });
  };

  const showEdit =
    canEditEvent && (dateState === "present" || dateState === "upcoming");
  const showDelete = canDeleteEvent && dateState === "upcoming";
  const showDuplicate = canCreateEvent && dateState === "past";

  if (!showEdit && !showDelete && !showDuplicate) {
    return null;
  }

  return (
    <div className="flex flex-col space-y-3 w-full pt-2">
      {showEdit && (
        <Link
          to="/app/events/$id/edit"
          params={{ id }}
          className="w-full py-3 rounded-2xl bg-primary text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
        >
          <SquarePen size={17} />
          <span>Edit Event</span>
        </Link>
      )}

      {showDelete && (
        <ActionDrawer
          trigger={
            <Button
              size="lg"
              variant="destructive"
              className="w-full py-3 rounded-2xl bg-[#D94646] hover:bg-[#c53b3b] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              <Trash2 size={17} />
              <span>Delete Event</span>
            </Button>
          }
          callback={{
            fn: () => {
              mutate();
            },
            title: "Proceed",
          }}
          extraSteps={[
            <div key="delete-step" className="px-5 space-y-5">
              <div className="text-primary text-sm font-bold flex flex-col items-start">
                <span>Event Name: {event.name}</span>
                <span>
                  Refund Status:{" "}
                  {issueRefund ? "Refund Activated" : "Refund Unactivated"}
                </span>
              </div>

              <div className="text-sm font-semibold">
                <h6 className="text-accent font-extrabold">Issue Voucher</h6>
                <p>
                  {issueRefund
                    ? `Issue Refund Attendees will be issued with a refund.`
                    : `Attendees will receive a voucher they can use for a future
                  event. Voucher valid for 1 year.`}
                </p>
              </div>
            </div>,
          ]}
          title={{
            error: "Unable To Delete Event",
            initial: "Delete Event",
            pending: "Processing Request",
            success: "Event Deleted",
          }}
          description={
            <p>
              Are you sure you want to delete this event ? <br />{" "}
              <span className="text-primary font-extrabold">
                This action cannot be undone
              </span>
            </p>
          }
          isSuccess={isSuccess}
          isPending={isPending}
          isError={isError}
        />
      )}

      {showDuplicate && (
        <div className=" w-full h-fit " >
          <Button
            onClick={handleEventDuplication}
            className="w-full h-13! rounded-2xl font-bold text-sm"
            size="lg"
            variant="secondary"
          >
            <span>Duplicate Event</span>
            <Copy size={16} />
          </Button>
        </div>
      )}
    </div>
  );
};
