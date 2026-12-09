import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import {
  useEventFoodSelectionsQuery,
  useEventProductPurchasesQuery,
} from "../hooks/query";
import { formatCurrency } from "@/helpers/text";
import { CurrencyCode } from "@/stores/currency";
import { ItemNotFound } from "@/modules/units/card/not-found";

type TrackProductAndMealProps = {
  eventId: string;
  organizerId?: string;
  currency?: CurrencyCode;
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

export const TrackProductAndMeal = ({
  eventId,
  organizerId,
  currency,
  onBack,
}: TrackProductAndMealProps) => {
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [showAllMeals, setShowAllMeals] = useState(false);

  const { data: productPurchases = [], isPending: isLoadingProducts } =
    useEventProductPurchasesQuery({ organizerId, eventId });

  const { data: foodSelections = [], isPending: isLoadingMeals } =
    useEventFoodSelectionsQuery({ organizerId, eventId });

  const visibleProducts = showAllProducts
    ? productPurchases
    : productPurchases.slice(0, 5);

  const visibleMeals = showAllMeals
    ? foodSelections
    : foodSelections.slice(0, 3);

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
          Track Product
        </h1>
      </div>

      {/* Track Product List Card */}
      <div className="space-y-2">
        <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
          {isLoadingProducts ? (
            <div className="p-4 space-y-4">
              <RowSkeleton />
              <RowSkeleton />
              <RowSkeleton />
            </div>
          ) : visibleProducts.length > 0 ? (
            visibleProducts.map((item, idx) => {
              const { date, time } = formatTrackingDate(
                item.lastPurchasedAt || item.createdAt,
              );
              const buyerName =
                item.user?.fullname ||
                item.user?.username ||
                "Attendee";
              const avatar =
                item.user?.photo ||
                item.product?.image ||
                "/image/input-preview.jpg";
              const productTitle = item.product?.title || "Product";

              return (
                <div
                  key={item._id || idx}
                  className="p-3.5 sm:p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={avatar}
                      alt={buyerName}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <h4 className="font-extrabold text-sm text-primary truncate">
                        {buyerName}
                      </h4>
                      <p className="text-[11px] sm:text-xs font-medium text-zinc-600 truncate">
                        {date} | {productTitle} | Quantity - {item.quantity ?? 1}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    {time && (
                      <p className="text-[10px] font-medium text-zinc-500">
                        {time}
                      </p>
                    )}
                    <p className="font-extrabold text-sm sm:text-base text-primary">
                      {formatCurrency(item.totalSpent * 100 || 0, currency)}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6">
              <ItemNotFound message="No Purchased Product Found" />
            </div>
          )}
        </div>

        {productPurchases.length > 5 && (
          <div className="flex justify-end pr-1">
            <button
              type="button"
              onClick={() => setShowAllProducts((prev) => !prev)}
              className="text-xs font-bold text-zinc-800 hover:text-primary transition-colors cursor-pointer"
            >
              {showAllProducts ? "Show less" : "View all"}
            </button>
          </div>
        )}
      </div>

      {/* Meal Choosen Section */}
      <div className="space-y-3 pt-2">
        <h2 className="text-lg sm:text-xl font-extrabold text-primary text-center">
          Meal Choosen
        </h2>

        <div className="space-y-2">
          <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
            {isLoadingMeals ? (
              <div className="p-4 space-y-4">
                <RowSkeleton />
                <RowSkeleton />
              </div>
            ) : visibleMeals.length > 0 ? (
              visibleMeals.map((entry, idx) => {
                const { date, time } = formatTrackingDate(
                  entry.updatedAt || entry.createdAt,
                );
                const attendeeName =
                  entry.user?.fullname ||
                  entry.user?.username ||
                  "Attendee";
                const avatar = entry.user?.photo || "/image/input-preview.jpg";

                const chosenMealNames = (entry.foodSelections || []).flatMap(
                  (cat) =>
                    (cat.options || [])
                      .map((opt) => opt.name)
                      .filter(Boolean),
                );

                return (
                  <div
                    key={entry._id || idx}
                    className="p-3.5 sm:p-4 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={avatar}
                        alt={attendeeName}
                        className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="font-extrabold text-sm text-primary truncate">
                          {attendeeName}
                        </h4>
                        <p className="text-[11px] sm:text-xs font-medium text-zinc-600">
                          {date}
                          {time ? ` | ${time}` : ""}
                        </p>
                        {entry.foodAllergies?.hasAllergies &&
                          entry.foodAllergies.details && (
                            <p className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-block mt-1">
                              Allergy: {entry.foodAllergies.details}
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 max-w-[48%] space-y-0.5">
                      {chosenMealNames.length > 0 ? (
                        chosenMealNames.map((meal, mIdx) => (
                          <p
                            key={mIdx}
                            className="text-[11px] text-left sm:text-xs font-bold text-primary leading-snug"
                          >
                            {meal}
                          </p>
                        ))
                      ) : (
                        <p className="text-xs font-medium text-zinc-400">
                          No meals selected
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6">
                <ItemNotFound message="No meal selections found for this event" />
              </div>
            )}
          </div>

          {foodSelections.length > 3 && (
            <div className="flex justify-end pr-1">
              <button
                type="button"
                onClick={() => setShowAllMeals((prev) => !prev)}
                className="text-xs font-bold text-zinc-800 hover:text-primary transition-colors cursor-pointer"
              >
                {showAllMeals ? "Show less" : "View all"}
              </button>
            </div>
          )}
        </div>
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
    <div className="space-y-1.5 text-right">
      <div className="h-2.5 w-10 bg-zinc-100 rounded ml-auto" />
      <div className="h-3.5 w-14 bg-zinc-200 rounded ml-auto" />
    </div>
  </div>
);
