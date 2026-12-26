import { ChevronLeft } from "lucide-react";
import { useEventGuestListQuery } from "../hooks/query";
import { ItemNotFound } from "@/modules/units/card/not-found";

type TrackGuestListProps = {
  eventId: string;
  eventName?: string;
  onBack: () => void;
};

function formatTrackingDate(iso?: string): { date: string; time: string } {
  if (!iso || isNaN(Date.parse(iso))) {
    return { date: "—", time: "" };
  }
  const d = new Date(iso);
  const month = d.toLocaleString("en-US", { month: "short" });
  const day = d.getDate();
  const year = d.getFullYear();
  const time = d
    .toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s+/g, "")
    .toLowerCase();

  return {
    date: `${month}. ${day}- ${year}`,
    time,
  };
}

export const TrackGuestList = ({
  eventId,
  eventName,
  onBack,
}: TrackGuestListProps) => {
  const displayEventName = eventName || "Event";
  const { data: guests = [], isPending: isLoading } = useEventGuestListQuery({
    eventId,
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="relative flex items-center justify-center pt-1">
        <button
          type="button"
          onClick={onBack}
          className="absolute left-0 w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm hover:bg-primary/90 active:scale-95 transition-all cursor-pointer"
          title="Back to Event Dashboard"
        >
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <h1 className="text-xl sm:text-2xl font-extrabold text-primary text-center">
          Track Guest List
        </h1>
      </div>

      {/* Guest List Card */}
      <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        ) : guests.length > 0 ? (
          guests.map((entry, idx) => {
            const person = entry.user || entry.guest || entry;
            const name =
              person.fullname ||
              (person as any).name ||
              person.username ||
              person.email ||
              "Guest";
            const avatar =
              person.photo ||
              (person as any).avatar ||
              "/image/input-preview.jpg";
            const tickets =
              entry.tickets ?? entry.ticketCount ?? entry.quantity ?? 1;
            const { date, time } = formatTrackingDate(
              entry.claimedAt || entry.createdAt || entry.updatedAt,
            );

            return (
              <div
                key={entry._id || entry.id || idx}
                className="p-3.5 sm:p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={avatar}
                    alt={name}
                    className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <h4 className="font-extrabold text-sm text-primary truncate">
                      {name}
                    </h4>
                    <p className="text-[11px] sm:text-xs font-medium text-zinc-600 truncate">
                      {date} | {displayEventName} | Ticket - {tickets}
                    </p>
                  </div>
                </div>

                {time && (
                  <span className="text-[10px] font-medium text-zinc-500 shrink-0 pt-0.5">
                    {time}
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-6">
            <ItemNotFound message="No Guests Found" />
          </div>
        )}
      </div>
    </div>
  );
};

const RowSkeleton = () => (
  <div className="flex items-center justify-between animate-pulse">
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-zinc-200" />
      <div className="space-y-1.5">
        <div className="h-3.5 w-28 bg-zinc-200 rounded" />
        <div className="h-2.5 w-40 bg-zinc-100 rounded" />
      </div>
    </div>
    <div className="h-2.5 w-10 bg-zinc-100 rounded" />
  </div>
);
