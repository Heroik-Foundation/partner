import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useEventProductPurchasesQuery } from "../hooks/query";
import { formatCurrency } from "@/helpers/text";
import { CurrencyCode } from "@/stores/currency";
import { ItemNotFound } from "@/modules/units/card/not-found";
import { cn } from "@/lib/utils";

type CreatedProductItem = {
  _id?: string;
  title?: string;
  price?: number;
  description?: string;
  image?: string;
};

type TrackProductProps = {
  eventId: string;
  organizerId?: string;
  currency?: CurrencyCode;
  products?: CreatedProductItem[];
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

export const TrackProduct = ({
  eventId,
  organizerId,
  currency,
  products = [],
  onBack,
}: TrackProductProps) => {
  const [activeTab, setActiveTab] = useState<"purchases" | "created">("purchases");
  const [showAllProducts, setShowAllProducts] = useState(false);

  const { data: productPurchases = [], isPending: isLoadingProducts } =
    useEventProductPurchasesQuery({ organizerId, eventId });

  const visibleProducts = showAllProducts
    ? productPurchases
    : productPurchases.slice(0, 5);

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

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 border border-zinc-200/70">
        <button
          type="button"
          onClick={() => setActiveTab("purchases")}
          className={cn(
            "py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer",
            activeTab === "purchases"
              ? "bg-primary text-white shadow-xs"
              : "text-primary/70 hover:text-primary",
          )}
        >
          Purchased ({productPurchases.length})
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
          Created Products ({products.length})
        </button>
      </div>

      {activeTab === "created" ? (
        <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
          {products.length > 0 ? (
            products.map((prod, idx) => (
              <div
                key={prod._id || idx}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={prod.image || "/image/input-preview.jpg"}
                    alt={prod.title || "Product"}
                    className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <h4 className="font-extrabold text-sm text-primary truncate">
                      {prod.title || "Product"}
                    </h4>
                    {prod.description && (
                      <p className="text-[11px] sm:text-xs font-medium text-zinc-600 line-clamp-2">
                        {prod.description}
                      </p>
                    )}
                  </div>
                </div>
                <p className="font-extrabold text-sm sm:text-base text-primary shrink-0">
                  {formatCurrency((prod.price || 0) * 100, currency)}
                </p>
              </div>
            ))
          ) : (
            <div className="p-6">
              <ItemNotFound message="No Products Created" />
            </div>
          )}
        </div>
      ) : (
      /* Track Product List Card */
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
                item.user?.fullname || item.user?.username || "Attendee";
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
      <div className="h-2.5 w-10 bg-zinc-100 rounded ml-auto" />
      <div className="h-3.5 w-14 bg-zinc-200 rounded ml-auto" />
    </div>
  </div>
);
