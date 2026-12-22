import { Copy, Tag } from "lucide-react";
import { toast } from "sonner";
import { usePromoCodesQuery } from "../hooks/query";

export const PromoCodesSection = ({ eventId }: { eventId: string }) => {
  const { data: promoCodes = [], isPending } = usePromoCodesQuery(eventId);

  const eventPromoCodes = promoCodes.filter((item) => {
    const codeValue = (item?.code || item?.promoCode || "").trim();
    if (!codeValue) return false;
    const itemEventId =
      typeof item.event === "string"
        ? item.event
        : item.event?._id || item.event?.id || item.eventId;
    return !itemEventId || itemEventId === eventId;
  });

  if (isPending || eventPromoCodes.length === 0) return null;

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Copied promo code ${code}`);
    } catch {
      toast.error("Failed to copy promo code");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-3 w-full">
      <h5 className="text-sm px-2.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex w-fit">
        Promo Codes
      </h5>

      <div className="w-full space-y-2">
        {eventPromoCodes.map((promo, idx) => {
          const codeValue = (promo.code || promo.promoCode || "").trim();
          const discount =
            promo.discountPercentage ?? promo.discount ?? promo.percentage;
          return (
            <div
              key={promo._id || promo.id || `${codeValue}-${idx}`}
              className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Tag size={15} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-primary truncate">
                    {codeValue}
                  </p>
                  {discount !== undefined && (
                    <p className="text-xs font-medium text-zinc-500">
                      {discount}% discount
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(codeValue)}
                className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer shrink-0"
                title="Copy promo code"
              >
                <Copy size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
