import { ChevronLeft } from "lucide-react";

type TrackGuestListProps = {
  eventName?: string;
  onBack: () => void;
};

const DUMMY_GUESTS = [
  {
    id: "1",
    name: "Charles Dowman",
    date: "Apr. 12- 2026",
    time: "12:45pm",
    tickets: 1,
    avatar: "/image/input-preview.jpg",
  },
  {
    id: "2",
    name: "James Milner",
    date: "Apr. 12- 2026",
    time: "12:45pm",
    tickets: 1,
    avatar: "/image/input-preview.jpg",
  },
  {
    id: "3",
    name: "Jenny Pack",
    date: "Apr. 12- 2026",
    time: "12:45pm",
    tickets: 1,
    avatar: "/image/input-preview.jpg",
  },
  {
    id: "4",
    name: "Penny Dowman",
    date: "Apr. 12- 2026",
    time: "12:45pm",
    tickets: 1,
    avatar: "/image/input-preview.jpg",
  },
  {
    id: "5",
    name: "Louis Benson",
    date: "Apr. 12- 2026",
    time: "12:45pm",
    tickets: 1,
    avatar: "/image/input-preview.jpg",
  },
];

export const TrackGuestList = ({ eventName, onBack }: TrackGuestListProps) => {
  const displayEventName = eventName || "Event name";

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
        {DUMMY_GUESTS.map((guest) => (
          <div
            key={guest.id}
            className="p-3.5 sm:p-4 flex items-start justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={guest.avatar}
                alt={guest.name}
                className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
              />
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-primary truncate">
                  {guest.name}
                </h4>
                <p className="text-[11px] sm:text-xs font-medium text-zinc-600 truncate">
                  {guest.date} | {displayEventName} | Ticket - {guest.tickets}
                </p>
              </div>
            </div>

            <span className="text-[10px] font-medium text-zinc-500 shrink-0 pt-0.5">
              {guest.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
