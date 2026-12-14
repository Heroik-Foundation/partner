"use client";

import { useEventMembersTicketPurchasesQuery } from "../hooks/query";
import { Link, useParams } from "@tanstack/react-router";
import { Fragment } from "react";
import { ItemNotFound } from "@/modules/units/card/not-found";
import { getReadableTime } from "@/helpers/time";
import { formatCurrency } from "@/helpers/text";
import {
  BanknoteArrowDownIcon,
  ChevronLeft,
  MoreVerticalIcon,
  ShoppingBag,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/modules/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type TicketSalesProps = {
  onBack?: () => void;
};

export const TicketSales = ({ onBack }: TicketSalesProps) => {
  const { id } = useParams({
    strict: false,
  });

  const { data, isPending, isFetchingNextPage } =
    useEventMembersTicketPurchasesQuery({
      eventId: String(id),
    });

  const rows = data?.pages || [];

  return (
    <div className="space-y-5 w-full pb-10">
      <div className="flex items-center justify-between gap-2 pt-1">
        {onBack ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shrink-0"
              title="Back to Event Dashboard"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
            <div>
              <h6 className="font-extrabold text-lg text-primary leading-tight">
                Tickets Sold
              </h6>
              <p className="text-xs font-medium text-primary/60">
                Event Tickets Sold So Far
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h6 className="font-bold text-primary">Tickets Sold</h6>
            <p className="text-sm font-medium text-primary/50">
              Event Tickets Sold So Far
            </p>
          </div>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger>
            <MoreVerticalIcon className="text-primary" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[230px]">
            <DropdownMenuItem
              asChild
              className={cn(
                "h-[44px] text-primary focus:text-primary cursor-pointer",
              )}
            >
              <Link
                to="/app/events/$id/refunds"
                params={{
                  id: String(id),
                }}
                className="flex items-center gap-2.5 w-full"
              >
                <BanknoteArrowDownIcon className="w-4 h-4 shrink-0" />
                <span className="text-sm font-bold">Manage Refunds</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={cn(
                "h-[44px] text-primary focus:text-primary cursor-pointer",
              )}
            >
              <Link
                to="/app/events/$id/dashboard"
                params={{
                  id: String(id),
                }}
                search={(prev) => ({
                  ...prev,
                  view: "product",
                })}
                className="flex items-center gap-2.5 w-full"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="text-sm font-bold">Track Product</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={cn(
                "h-[44px] text-primary focus:text-primary cursor-pointer",
              )}
            >
              <Link
                to="/app/events/$id/dashboard"
                params={{
                  id: String(id),
                }}
                search={(prev) => ({
                  ...prev,
                  view: "meal-drinks",
                })}
                className="flex items-center gap-2.5 w-full"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span className="text-sm font-bold">Meal / Drinks Chosen</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={cn(
                "h-[44px] text-primary focus:text-primary cursor-pointer",
              )}
            >
              <Link
                to="/app/events/$id/dashboard"
                params={{
                  id: String(id),
                }}
                search={(prev) => ({
                  ...prev,
                  view: "guest-list",
                })}
                className="flex items-center gap-2.5 w-full"
              >
                <Users className="w-4 h-4 shrink-0" />
                <span className="text-sm font-bold">Track Guest List</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-4">
        {rows.map((sale, index) => {
          const quantity = sale.tickets.length;
          const ticketTypeName = sale.ticketType.ticketType;
          return (
            <div
              key={index}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs"
            >
              <div className="flex items-center space-x-3">
                <img
                  src={sale.user.photo || "/image/input-preview.jpg"}
                  loading="eager"
                  className="w-11 h-11 rounded-xl object-cover object-center bg-zinc-100"
                />
                <div>
                  <h5 className="text-primary font-bold text-sm">
                    {sale.user.fullname || "Name"}
                  </h5>
                  <p className="text-primary/50 font-bold text-xs">
                    <span>{getReadableTime(sale.updatedAt)}</span> |{" "}
                    <span>Tickets: {sale.totalTickets}</span>
                  </p>
                  <p className="text-xs font-bold text-primary/50">
                    {ticketTypeName} Ticket(s)
                  </p>
                </div>
              </div>

              <span className="font-extrabold text-primary">
                {formatCurrency(
                  sale.ticketType.ticketPrice * Number(quantity),
                  sale.event.currency,
                )}
              </span>
            </div>
          );
        })}

        {(isPending || isFetchingNextPage) && (
          <Fragment>
            <TicketSaleSkeletonLoader />
            <TicketSaleSkeletonLoader />
          </Fragment>
        )}

        {!isPending && !isFetchingNextPage && rows.length < 1 && (
          <ItemNotFound message="No sales record found" />
        )}
      </div>
    </div>
  );
};

const TicketSaleSkeletonLoader = () => {
  return (
    <div className="flex items-center justify-between animate-pulse p-3.5 rounded-2xl bg-white border border-zinc-200/80">
      <div className="flex items-center space-x-3">
        <div className="w-11 h-11 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-2.5 w-32 bg-gray-100 dark:bg-gray-600 rounded" />
        </div>
      </div>
      <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
    </div>
  );
};
