import { formatISODate } from "@/helpers/time";
import { cn } from "@/lib/utils";
import { EventProps } from "@/modules/units/card/event";
import {
  Calendar,
  ChevronLeft,
  Clock,
  MapPin,
  QrCode,
  Share2,
  Video,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import ticketIcon from "../assets/ticket.svg";
import { ActionDialog } from "@/modules/units/page/action";
import { Button } from "@/modules/ui/button";
import { extractMeetingLink } from "@/helpers/text";
import { ShareDialog } from "@/modules/units/page/share";

type HighlightProps = {
  members?: number;
  avatars?: string[];
  availableTickets: number;
  backRoute: string;
  eventId: string;
  description?: string;
  slug?: string;
} & Omit<EventProps, "price" | "nodeRef" | "id">;

export const Highlight = (props: HighlightProps) => {
  const {
    title,
    date,
    thumbnail,
    avatars,
    members,
    availableTickets,
    backRoute,
    description,
    slug
  } = props;
  const { date: relativeDate, time: relativeTime } = formatISODate(date || "");
  const imageURL = !thumbnail ? "/image/input-preview.jpg" : thumbnail;

  const validAvatars = (avatars || []).filter(Boolean);
  const hasAttendees = (members || 0) > 0;

  return (
    <div className=" lg:w-[92%] lg:max-w-lg lg:mx-auto space-y-4">
      {/* Rounded Event Image Card with Floating Controls */}
      <div className="relative w-full h-56 sm:h-68 md:h-72 rounded-2xl overflow-hidden bg-zinc-900 shadow-sm">
        <img
          className="w-full h-full object-cover"
          src={imageURL}
          alt={title}
        />

        {/* Floating Top Bar: Back Button + Scan Tickets & Share */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-20">
          <Link
            to={backRoute}
            className="w-9 h-9 rounded-xl bg-white text-primary shadow-md flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all"
            title="Back"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/app/tickets/scan"
              className="h-9 px-3.5 rounded-xl bg-white text-primary font-extrabold text-xs sm:text-sm shadow-md inline-flex items-center gap-2 hover:bg-white/95 active:scale-95 transition-all"
            >
              <span>Scan Tickets</span>
              <QrCode size={15} strokeWidth={2.25} />
            </Link>

            <ShareDialog
              dialogTitle="Share this event"
              title={title}
              description={description}
              url={`${slug}.event.hiroek.io`}
              trigger={
                <Button
                  type="button"
                  size="icon"
                  className="w-9 h-9 rounded-xl bg-white text-primary shadow-md hover:bg-white/95 active:scale-95"
                  title="Share event"
                >
                  <Share2 size={16} />
                </Button>
              }
            />
          </div>
        </div>
      </div>

      {/* Event Details Card below the image */}
      <div className="w-full bg-white text-primary rounded-2xl p-5 shadow-sm border border-zinc-100 space-y-3">
        <h1 className="font-extrabold text-base sm:text-lg first-letter:uppercase leading-tight">
          {title}
        </h1>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-400">
              LOCATION
            </span>
            {(props.location || props.meetingLink) && (
              <span className="px-3 py-1 rounded-full bg-primary text-white text-[11px] font-bold">
                {props.location && props.meetingLink
                  ? "Hybrid Event"
                  : props.meetingLink
                    ? "Online Event"
                    : "In-Person Event"}
              </span>
            )}
          </div>

          {props.location && (
            <div className="rounded-xl border border-zinc-200/90 bg-white p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-zinc-500 font-medium leading-tight">
                  In person
                </p>
                <p className="text-sm font-extrabold text-primary leading-snug break-words">
                  {props.location}
                </p>
                <p className="text-xs text-zinc-500 font-medium leading-tight">
                  Venue and address
                </p>
              </div>
            </div>
          )}

          {props.meetingLink && (
            <div className="rounded-xl border border-zinc-200/90 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Video size={18} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs text-zinc-500 font-medium leading-tight">
                    Online
                  </p>
                  <p className="text-sm font-extrabold text-primary leading-snug">
                    Join from anywhere
                  </p>
                  <p className="text-xs text-zinc-500 font-medium leading-tight">
                    Meeting link for guests
                  </p>
                </div>
              </div>

              <ActionDialog
                title="Meeting Details"
                description={`${props.meetingLink}`}
                trigger={
                  <Button
                    type="button"
                    variant="accent"
                    className="w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Video size={16} /> View Details
                  </Button>
                }
                callback={{
                  fn: () => {
                    const safeUrl = extractMeetingLink(props.meetingLink || "");
                    window.open(safeUrl, "_blank", "noopener,noreferrer");
                  },
                  title: "Open Link",
                }}
              />
            </div>
          )}

          {!props.location && !props.meetingLink && (
            <div className="rounded-xl border border-zinc-200/90 bg-white p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <p className="text-sm font-extrabold text-primary leading-snug">
                Location TBD
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-primary">
          <div className="flex items-center gap-1.5">
            <Calendar
              size={16}
              className="fill-primary stroke-white shrink-0"
            />
            <span className="mt-[1px]">{relativeDate || "TBD"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={16} className="fill-primary stroke-white shrink-0" />
            <span>{relativeTime || "TBD"}</span>
          </div>
        </div>

        <div
          className={cn(
            "w-full flex items-center justify-between gap-3 pt-1",
            !hasAttendees && "justify-center",
          )}
        >
          {hasAttendees && (
            <div className="bg-primary/20 py-1.5 px-3 rounded-full flex items-center gap-2">
              {validAvatars.length > 0 && (
                <div className="flex -space-x-2">
                  {validAvatars.slice(0, 3).map((avatar, index) => (
                    <img
                      key={index}
                      src={avatar}
                      alt="Attendee"
                      className="w-6 h-6 rounded-full object-cover border-2 border-white bg-zinc-100"
                    />
                  ))}
                </div>
              )}
              <span className="text-xs font-extrabold text-primary whitespace-nowrap">
                {members} Attending
              </span>
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-1.5",
              !hasAttendees && "justify-center",
            )}
          >
            <img src={ticketIcon} alt="" className="w-3.5 h-3.5 shrink-0" />
            <span className="font-extrabold text-xs sm:text-sm whitespace-nowrap text-primary">
              {availableTickets > 0
                ? `${availableTickets} Tickets Available`
                : "Tickets Available"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
