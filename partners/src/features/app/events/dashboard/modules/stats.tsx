"use client";

import { formatCurrency } from "@/helpers/text";
import { useSearch } from "@tanstack/react-router";

type StatProps = {
  pledge: number;
  ticket: {
    sold: number;
    revenue: number;
  };
  signups: number;
  todayDonations: number;
};

export const Stats = ({ ticket, signups, todayDonations }: StatProps) => {
  const { currency } = useSearch({
    from: "/app/events/$id/dashboard/",
  });

  return (
    <div
      style={{
        background:
          "linear-gradient(135deg, #8F43FF 0%, #8338EC 50%, #7428E0 100%)",
      }}
      className="rounded-3xl bg-gradient-to-br from-[#8F43FF] via-[#8338EC] to-[#7428E0] p-6 text-white shadow-md space-y-5"
    >
      {/* Top Revenue Section */}
      <div className="space-y-1">
        <p className="text-sm font-medium text-white/90">Ticket revenue</p>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {formatCurrency(Number(ticket.revenue || 0), currency)}
        </h2>
      </div>

      <hr className="border-white/25" />

      {/* Bottom 3-Column Metrics */}
      <div className="grid grid-cols-3 gap-3 items-start">
        <div className="space-y-0.5">
          <p className="text-xl font-extrabold leading-tight text-white">
            {Number(ticket.sold || 0).toLocaleString()}
          </p>
          <p className="text-xs font-medium text-white/85">Tickets sold</p>
        </div>

        <div className="space-y-0.5">
          <p className="text-xl font-extrabold leading-tight text-white">
            {Number(signups || 0).toLocaleString()}
          </p>
          <p className="text-xs font-medium text-white/85">Event sign-up</p>
        </div>

        <div className="space-y-0.5 text-right sm:text-left">
          <p className="text-xl font-extrabold leading-tight truncate text-white">
            {formatCurrency(Number(todayDonations || 0), currency)}
          </p>
          <p className="text-xs font-medium text-white/85">Donations</p>
        </div>
      </div>
    </div>
  );
};
