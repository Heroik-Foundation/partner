import { Link } from "@tanstack/react-router";
import { Calendar, Clock, MapPin, Ticket, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatISODate } from "@/helpers/time";
import { formatCurrency } from "@/helpers/text";
import { CurrencyCode } from "@/stores/currency";

export type PhysicalEvent = {
  id: string;
  title: string;
  date: string;
  price: number;
  thumbnail: string;
  currency: CurrencyCode;
  location: string;
  meetingLink?: never;
  hasMultipletTickets?: boolean;
  nodeRef?: any;
  className?: string;
  availableTickets?: number;
};

export type VirtualEvent = {
  id: string;
  title: string;
  date: string;
  price: number;
  thumbnail: string;
  currency: CurrencyCode;
  meetingLink: string;
  hasMultipletTickets?: boolean;
  location?: never;
  nodeRef?: any;
  className?: string;
  availableTickets?: number;
};

export type EventProps = PhysicalEvent | VirtualEvent;

export type DetailProps = {
  icon: LucideIcon;
  content: string;
};

export const Event = (props: EventProps) => {
  const {
    id,
    title,
    date,
    price,
    thumbnail,
    nodeRef,
    className,
    availableTickets,
    currency,
    hasMultipletTickets,
  } = props;
  const { date: relativeDate, time: relativeTime } = formatISODate(date);
  const imageURL = thumbnail === "" ? "/image/input-preview.jpg" : thumbnail;

  return (
    <Link
      to="/app/events/$id"
      params={{
        id,
      }}
      className={cn(
        "rounded-3xl relative flex flex-col justify-between p-4 sm:p-5 gap-10 min-h-[260px] sm:min-h-[300px] overflow-hidden shadow-sm",
        className,
      )}
      style={{
        backgroundImage: `url('${imageURL}')`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundColor: "#4A2E25",
      }}
      ref={nodeRef}
    >
      {/* Top-right Price Pill */}
      <div
        className={cn(
          "self-end rounded-full px-4 py-1.5 bg-white font-extrabold text-sm shadow-xs",
          hasMultipletTickets ? "text-accent" : "text-primary",
        )}
      >
        {hasMultipletTickets && "From "}
        {formatCurrency(price, currency)}
      </div>

      {/* Bottom Floating White Details Card */}
      <div className="w-full p-4 sm:p-5 bg-white text-primary rounded-2xl space-y-2 shadow-sm">
        <p className="font-extrabold text-base sm:text-lg first-letter:uppercase leading-snug">
          {title}
        </p>

        <EventDetail
          icon={MapPin}
          content={
            props.meetingLink ? "Online" : props.location ? props.location : ""
          }
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <EventDetail icon={Calendar} content={relativeDate} />
          <EventDetail icon={Clock} content={relativeTime} />
        </div>

        {typeof availableTickets === "number" && availableTickets > 0 && (
          <EventDetail
            icon={Ticket}
            content={`${availableTickets} Spots Available`}
          />
        )}
      </div>
    </Link>
  );
};

export const EventSkeletonLoader = () => {
  return (
    <div className="w-full min-h-[260px] sm:min-h-[300px] rounded-3xl bg-gray-300 animate-pulse" />
  );
};

export const EventNotFound = ({ type }: { type?: string }) => {
  return (
    <div className="flex items-center justify-center bg-red-100 text-red-500 rounded-3xl h-64">
      <span className="text-sm font-semibold">
        No {type || "active"} event found
      </span>
    </div>
  );
};

const EventDetail = ({ icon, content }: DetailProps) => {
  const Icon = icon;
  return (
    <div className="flex items-start space-x-1.5 font-semibold text-xs sm:text-sm">
      <div className="w-4 h-4 shrink-0 mt-0.5">
        <Icon className="fill-primary stroke-white" size={16} />
      </div>
      <span className="leading-snug">{content}</span>
    </div>
  );
};
