import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useEventFoodSelectionsQuery } from "../hooks/query";
import { ItemNotFound } from "@/modules/units/card/not-found";
import { cn } from "@/lib/utils";

type CreatedFoodMenu = {
  enabled?: boolean;
  categories?: {
    _id?: string;
    title: string;
    options?: (string | { _id?: string; name: string })[];
  }[];
};

type TrackMealDrinksProps = {
  eventId: string;
  organizerId?: string;
  foodMenu?: CreatedFoodMenu;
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

export const TrackMealDrinks = ({
  eventId,
  organizerId,
  foodMenu,
  onBack,
}: TrackMealDrinksProps) => {
  const [activeTab, setActiveTab] = useState<"selections" | "created">("selections");
  const [showAllMeals, setShowAllMeals] = useState(false);

  const createdCategories = foodMenu?.categories || [];

  const { data: foodSelections = [], isPending: isLoadingMeals } =
    useEventFoodSelectionsQuery({ organizerId, eventId });

  const visibleMeals = showAllMeals
    ? foodSelections
    : foodSelections.slice(0, 5);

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
        <h1 className="text-xl sm:text-2xl font-extrabold text-primary text-center px-12">
          Food / Drinks Menu
        </h1>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 border border-zinc-200/70">
        <button
          type="button"
          onClick={() => setActiveTab("selections")}
          className={cn(
            "py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer",
            activeTab === "selections"
              ? "bg-primary text-white shadow-xs"
              : "text-primary/70 hover:text-primary",
          )}
        >
          Attendee Picks ({foodSelections.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("created")}
          className={cn(
            "py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer",
            activeTab === "created"
              ? "bg-primary text-white shadow-xs"
              : "text-primary/70 hover:text-primary",
          )}
        >
          Event Menu ({createdCategories.length})
        </button>
      </div>

      {activeTab === "created" ? (
        <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
          {createdCategories.length > 0 ? (
            createdCategories.map((cat, idx) => (
              <div key={cat._id || idx} className="p-4 space-y-2">
                <h4 className="font-extrabold text-sm text-primary">
                  {cat.title}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(cat.options || []).map((opt, oIdx) => {
                    const label = typeof opt === "string" ? opt : opt.name;
                    const key = typeof opt === "string" ? oIdx : opt._id || oIdx;
                    return (
                      <span
                        key={key}
                        className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-semibold"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="p-6">
              <ItemNotFound message="No Food Menu Created" />
            </div>
          )}
        </div>
      ) : (
        /* Meal / Drinks Chosen List Card */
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
                  entry.user?.fullname || entry.user?.username || "Attendee";
                const avatar = entry.user?.photo || "/image/input-preview.jpg";

                const chosenCategories = (entry.foodSelections || [])
                  .map((cat) => ({
                    categoryName: cat.categoryName || "",
                    items: (cat.options || [])
                      .map((opt) => opt.name)
                      .filter(Boolean),
                  }))
                  .filter((cat) => cat.items.length > 0);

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

                    <div className="text-left shrink-0 max-w-[48%] space-y-1.5">
                      {chosenCategories.length > 0 ? (
                        chosenCategories.map((cat, cIdx) => (
                          <div key={cIdx} className="space-y-1">
                            {cat.categoryName && (
                              <span className="inline-block px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-extrabold uppercase tracking-wide">
                                {cat.categoryName}
                              </span>
                            )}
                            <div className="space-y-0.5">
                              {cat.items.map((meal, mIdx) => (
                                <p
                                  key={mIdx}
                                  className="text-[11px] sm:text-xs font-bold text-primary leading-snug"
                                >
                                  {meal}
                                </p>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs font-medium text-zinc-400">
                          No meals or drinks selected
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6">
                <ItemNotFound message="No meal or drink selections found" />
              </div>
            )}
          </div>

          {foodSelections.length > 5 && (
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
      )}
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
      <div className="h-3 w-24 bg-zinc-200 rounded ml-auto" />
      <div className="h-3 w-20 bg-zinc-100 rounded ml-auto" />
    </div>
  </div>
);
