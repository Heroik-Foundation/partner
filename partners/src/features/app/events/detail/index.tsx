import { useState } from "react";
import { useEventDetailsQuery } from "../hooks/query";
import { Highlight } from "./modules/highlight";
import { Link, useParams } from "@tanstack/react-router";
import Info from "./modules/info";
import { Manage } from "./modules/manage";
import { ChevronRight, LayoutList, Plus } from "lucide-react";
import { Button } from "@/modules/ui/button";
import { SuspenseLoader } from "@/modules/units/page/suspense";
import { useRouteStore } from "@/hooks/router";
import { Tickets } from "./modules/tickets";
import { EventCountdown } from "./modules/countdown";
import { GuestInvitationsModal } from "./modules/guest-invitations-modal";
import { PromoCodesSection } from "./modules/promo-codes-section";
import {
  EventHeadlinerModal,
  EditableHeadliner,
} from "./modules/headliner-modal";
import {
  useAddHeadlinerMutation,
  useEditHeadlinerMutation,
  useRemoveHeadlinerMutation,
} from "./hooks/mutation";
import { usePermissions } from "@/hooks/use-permissions";
import { toast } from "sonner";

const EventDetail = () => {
  const { id } = useParams({
    strict: false,
  });
  const { data: event, isLoading, isError, refetch } = useEventDetailsQuery({
    id,
  });
  const { canEditEvent } = usePermissions();
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);

  const addHeadlinerMutation = useAddHeadlinerMutation(id || "");
  const editHeadlinerMutation = useEditHeadlinerMutation(id || "");
  const removeHeadlinerMutation = useRemoveHeadlinerMutation(id || "");

  const isSavingHeadliner =
    addHeadlinerMutation.isPending ||
    editHeadlinerMutation.isPending ||
    removeHeadlinerMutation.isPending;

  const { previousPath } = useRouteStore();
  const backRoute = previousPath === "/app/events" ? "/app/events" : "/app";

  // Headliner modal state
  const [selectedHeadlinerIndex, setSelectedHeadlinerIndex] = useState<
    number | null
  >(null);
  const [isAddingHeadliner, setIsAddingHeadliner] = useState(false);

  if (isLoading) {
    return <SuspenseLoader />;
  }

  if (isError || !event || !id) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center space-y-4">
        <h2 className="text-lg font-extrabold text-primary">
          Unable to load event details
        </h2>
        <p className="text-sm text-zinc-600 max-w-sm">
          We couldn&apos;t retrieve this event right now. Please try again or go
          back to your events list.
        </p>
        <div className="flex items-center gap-3">
          <Button type="button" onClick={() => refetch()}>
            Try Again
          </Button>
          <Link to={backRoute}>
            <Button type="button" variant="outline">
              Go Back
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const ticketingList = Array.isArray(event.ticketing) ? event.ticketing : [];
  let ticketsAvailable = 0;

  if (ticketingList.length > 0) {
    const hasZeroSignUpLimit = ticketingList.some(
      (obj) => obj.signUpLimit === 0,
    );

    if (!hasZeroSignUpLimit) {
      ticketsAvailable = ticketingList.reduce(
        (sum, obj) => sum + (obj.spotsLeft || 0),
        0,
      );
    }
  }

  console.log(event);


  const organizations = Array.isArray(event.fundRaiser?.recipientCharities)
    ? event.fundRaiser?.recipientCharities
    : [];
  const isFundraiser = organizations.length >= 1;

  const membersList = Array.isArray(event.members) ? event.members : [];
  const avatars = membersList
    .map((member) =>
      member && typeof member === "object" ? member.photo : "",
    )
    .filter(Boolean);

  const headliners = Array.isArray(event.headliners) ? event.headliners : [];
  const isWaitlist = Boolean(
    event.eventStatus === "waitlist" ||
      event.isWaitlist ||
      event.eventType === "waitlist",
  );

  const selectedHeadliner =
    selectedHeadlinerIndex !== null
      ? headliners[selectedHeadlinerIndex] ?? null
      : null;

  // --- Headliner Handlers (PUT add-headliner & DELETE remove-headliner) ---
  const handleSaveHeadliner = async (updated: EditableHeadliner) => {
    const payload = {
      name: updated.name,
      ...(updated.description ? { description: updated.description } : {}),
      ...(updated.image ? { image: updated.image } : {}),
    };

    if (isAddingHeadliner) {
      await addHeadlinerMutation.mutateAsync(payload);
      toast.success("Headliner added successfully");
    } else if (selectedHeadliner) {
      await editHeadlinerMutation.mutateAsync({
        headlinerId: selectedHeadliner._id,
        payload,
      });
      toast.success("Headliner updated successfully");
      setSelectedHeadlinerIndex(null);
    }
  };

  const handleDeleteHeadliner = async () => {
    if (!selectedHeadliner?._id) {
      toast.error("Unable to delete headliner: missing headliner ID");
      return;
    }

    await removeHeadlinerMutation.mutateAsync(selectedHeadliner._id);
    toast.success("Headliner removed successfully");
  };

  return (
    <div className="min-h-screen pb-14 bg-zinc-50/40">
      <Highlight
        eventId={event._id || id}
        backRoute={backRoute}
        description={event.description}
        currency={event.currency}
        availableTickets={ticketsAvailable}
        title={event.name}
        thumbnail={event.photo || ""}
        members={membersList.length}
        date={event.endTime}
        avatars={avatars}
        {...(event.meetingLink ? { meetingLink: event.meetingLink } : {})}
        {...(event.address ? { location: event.address } : {})}
      />

      <div className=" lg:w-[92%] lg:max-w-lg lg:mx-auto space-y-6 mt-6">
        <Info
          currency={event.currency}
          startDate={event.endTime}
          description={event.description || ""}
          id={id}
          organizations={organizations}
          isWaitlist={isWaitlist}
        />

        {/* Lineup Section */}
        {!isWaitlist && (headliners.length > 0 || canEditEvent) && (
          <div className="space-y-2.5 w-full">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-base font-extrabold text-primary">Lineup</h3>
              {canEditEvent && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedHeadlinerIndex(null);
                    setIsAddingHeadliner(true);
                  }}
                  className="text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={13} strokeWidth={2.5} />
                  <span>Add</span>
                </button>
              )}
            </div>

            {headliners.length > 0 ? (
              <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
                {headliners.map((headliner, idx) => {
                  const hPhotoUrl =
                    headliner.image ||
                    headliner.photo ||
                    "/image/input-preview.jpg";

                  return (
                    <div
                      key={headliner._id || idx}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setIsAddingHeadliner(false);
                        setSelectedHeadlinerIndex(idx);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setIsAddingHeadliner(false);
                          setSelectedHeadlinerIndex(idx);
                        }
                      }}
                      className="p-3.5 flex items-center gap-3.5 hover:bg-zinc-50 active:bg-zinc-100 transition-colors cursor-pointer select-none"
                    >
                      <img
                        src={hPhotoUrl}
                        alt={headliner.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                      />
                      <span className="font-extrabold text-sm text-primary flex-1 truncate">
                        {headliner.name}
                      </span>
                      <ChevronRight
                        size={18}
                        className="text-primary shrink-0 stroke-[2.5]"
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedHeadlinerIndex(null);
                  setIsAddingHeadliner(true);
                }}
                className="w-full py-3.5 px-4 rounded-2xl border border-dashed border-zinc-300 bg-white text-xs font-bold text-primary/70 hover:text-primary hover:border-primary/40 transition-colors cursor-pointer"
              >
                + Add headliner to lineup
              </button>
            )}
          </div>
        )}

        {/* Tickets Available Section */}
        <Tickets
          donationAmount={event.fundRaiser?.fundRaised ?? 0}
          currency={event.currency}
          eventId={id}
          tickets={ticketingList}
          isFundraiser={isFundraiser}
        />

        {/* Promo Codes */}
        <PromoCodesSection eventId={id} />

        {/* Guest List Button */}
        {!isWaitlist && (
          <button
            type="button"
            onClick={() => setIsGuestModalOpen(true)}
            className="w-full bg-white border border-zinc-200 text-primary font-bold text-sm py-3.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 hover:bg-zinc-50 active:scale-[0.99] transition-all cursor-pointer"
          >
            <LayoutList size={18} />
            <span>Guest List</span>
          </button>
        )}

        {/* Event Countdown */}
        {!isFundraiser && event.endTime && (
          <EventCountdown startDate={event.endTime} />
        )}

        {/* Manage Buttons (Edit Event / Delete Event / Duplicate Event) */}
        <Manage id={id} endDate={event.endTime} event={event} />
      </div>

      {/* Guest Invitations Modal */}
      <GuestInvitationsModal
        open={isGuestModalOpen}
        onClose={() => setIsGuestModalOpen(false)}
        eventId={id}
        eventName={event.name}
      />

      {/* Headliner Detail / Edit / Delete Modal */}
      <EventHeadlinerModal
        open={isAddingHeadliner || selectedHeadlinerIndex !== null}
        onClose={() => {
          setIsAddingHeadliner(false);
          setSelectedHeadlinerIndex(null);
        }}
        headliner={selectedHeadliner}
        isNew={isAddingHeadliner}
        canEdit={canEditEvent}
        isSaving={isSavingHeadliner}
        onSave={handleSaveHeadliner}
        onDelete={
          !isAddingHeadliner && selectedHeadliner?._id
            ? handleDeleteHeadliner
            : undefined
        }
      />
    </div>
  );
};

export default EventDetail;
