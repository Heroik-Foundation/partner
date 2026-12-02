"use client";

import { Link } from "@tanstack/react-router";
import eyeIcon from "../assets/eye.svg";
import messagesIcon from "../assets/messages.svg";
import dashboardIcon from "../assets/dashboard.svg";
import { CurrencyCode, CurrencyCodeEnum } from "@/stores/currency";
import { MarkdownPreview } from "@/modules/ui/markdown-preview";

type InfoProps = {
  id: string;
  description: string;
  startDate: string;
  organizations?: string[];
  currency: CurrencyCode;
};

export default function Info(props: InfoProps) {
  const { id, description, organizations = [], currency } = props;

  const validOrganizations = Array.isArray(organizations) ? organizations : [];
  const isFundraiser = validOrganizations.length >= 1;

  return (
    <div className="space-y-6 w-full">
      {/* Action Buttons Row */}
      <div className="w-full grid grid-cols-2 gap-3">
        <Link
          className="h-12 px-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
          to="/app/events/$id/dashboard"
          params={{ id }}
          search={{ currency: currency as CurrencyCodeEnum }}
        >
          <img src={dashboardIcon} alt="" className="w-4 h-4 shrink-0" />
          <span className="truncate">Event Dashboard</span>
        </Link>
        <Link
          to="/app/events/$id/messages"
          className="h-12 px-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
          params={{ id }}
        >
          <img src={messagesIcon} alt="" className="w-4 h-4 shrink-0" />
          <span className="truncate">Event Messages</span>
        </Link>
      </div>

      {/* About Event */}
      <div className="space-y-2.5 text-center px-2">
        <div className="flex items-center justify-center">
          <h5 className="text-xs px-3.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex">
            About Event
          </h5>
        </div>

        <MarkdownPreview
          content={description || ""}
          className="text-center text-xs sm:text-sm font-semibold text-primary leading-relaxed max-w-md mx-auto"
        />
      </div>

      {/* Charity Partners */}
      {isFundraiser && validOrganizations[0] !== "" && (
        <div className="flex items-start justify-around pt-1">
          <div className="space-y-2.5 flex flex-col items-center">
            <h5 className="text-xs px-3.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex w-fit">
              Charity Partner (s)
            </h5>
            <Link
              to="/app/events/$id/partners"
              params={{ id }}
              className="font-bold text-xs rounded-full bg-primary py-3.5 px-6 w-fit mx-auto text-white inline-flex items-center space-x-2 shadow-xs hover:bg-primary/95 active:scale-98 transition-all"
            >
              <span>View Charity Partners</span>
              <img src={eyeIcon} alt="" className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
