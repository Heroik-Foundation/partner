import { useState } from "react";
import { type EventTicketing } from "@/features/app/global/types";

import editIcon from "../assets/edit.svg";
import { Link } from "@tanstack/react-router";
import { formatCurrency } from "@/helpers/text";
import { formatISODate, isPastDate } from "@/helpers/time";
import { CurrencyCode } from "@/stores/currency";
import { PlusIcon } from "lucide-react";
import { MarkdownPreview } from "@/modules/ui/markdown-preview";

type Props = {
  tickets?: EventTicketing[];
  eventId: string;
  currency: CurrencyCode;
  donationAmount?: number;
  isFundraiser: boolean;
};

export const Tickets = ({
  tickets = [],
  eventId,
  currency,
  donationAmount = 0,
  isFundraiser,
}: Props) => {
  const safeTickets = Array.isArray(tickets) ? tickets : [];

  return (
    <div className="flex flex-col items-center justify-center space-y-5 w-full">
      <h5 className="text-sm px-2.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex w-fit">
        Tickets Available
      </h5>

      <ul className="w-full space-y-3">
        {safeTickets.map((item, index) => (
          <Ticket
            eventId={eventId}
            currency={currency}
            {...item}
            key={item._id || index}
          />
        ))}
      </ul>

      {isFundraiser && (
        <div className="text-primary bg-white shadow py-4 px-4 flex rounded-lg w-full border flex-col items-start space-y-1">
          <span className="text-xs font-bold">Donations</span>
          <h2 className="font-extrabold text-base">
            {formatCurrency(donationAmount || 0, currency)}
          </h2>
        </div>
      )}

      <Link
        params={{
          id: eventId,
        }}
        to="/app/events/$id/edit/add-tickets"
        className="text-primary bg-white shadow py-4 px-4 flex items-center space-x-1.5 rounded-lg w-full border"
      >
        <PlusIcon size={16} />
        <span className="text-xs font-bold">Add more ticket types</span>
      </Link>
    </div>
  );
};

const Ticket = (
  props: EventTicketing & { eventId: string; currency: CurrencyCode },
) => {
  const {
    ticketType,
    ticketPrice,
    salesEndDate,
    signUpLimit,
    _id,
    eventId,
    spotsLeft,
    currency,
    ticketDetails,
  } = props;

  const [isExpanded, setIsExpanded] = useState(false);
  const isPastDeadline = salesEndDate ? isPastDate(salesEndDate) : false;
  const trimmedDetails = ticketDetails?.trim() || "";
  const isLongDetails = trimmedDetails.length > 100;
  const displayedDetails =
    isLongDetails && !isExpanded
      ? `${trimmedDetails.slice(0, 100).trimEnd()}...`
      : trimmedDetails;

  return (
    <li className="text-primary bg-white flex flex-col space-y-5 w-full p-4 shadow rounded-lg">
      <div className="flex items-center justify-between">
        <div className="space-y-2.5">
          <h5 className="first-letter:uppercase text-xs font-semibold text">
            {ticketType} Tickets
          </h5>
          <h2 className="font-extrabold text-base">
            {formatCurrency(ticketPrice || 0, currency)}{" "}
            <span className="text-xs font-semibold">
              {signUpLimit > 0
                ? `${spotsLeft ?? signUpLimit} Tickets Available`
                : "Per Ticket"}
            </span>
          </h2>
          {salesEndDate && (
            <span className="text-xs font-semibold">
              Sales End{isPastDeadline && "ed"} On{" "}
              {formatISODate(salesEndDate).date}
            </span>
          )}
        </div>

        {_id && (
          <Link
            to="/app/events/$id/edit/$ticketTypeId"
            params={{
              id: eventId,
              ticketTypeId: _id,
            }}
            search={{
              currency: currency as any,
            }}
          >
            <img src={editIcon} alt="" className="w-5 h-5" />
          </Link>
        )}
      </div>

      {trimmedDetails && (
        <div className="text-xs sm:text-sm font-medium text-zinc-700 leading-relaxed pt-2 border-t border-zinc-100">
          <MarkdownPreview content={displayedDetails} />
          {isLongDetails && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="mt-1 text-xs font-bold text-accent hover:underline cursor-pointer"
            >
              {isExpanded ? "View less" : "View more"}
            </button>
          )}
        </div>
      )}
    </li>
  );
};
