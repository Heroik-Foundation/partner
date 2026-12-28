import { useSearch } from "@tanstack/react-router";
import { Button } from "@/modules/ui/button";
import { ArrowRight } from "lucide-react";
import { useCreateEventMutation } from "../../../hooks/mutation";
import {
  buildDraftPayloadFromFormState,
  usePublishEventDraftMutation,
} from "../../../hooks/drafts";
import { useEventFormStore } from "@/features/app/global/hooks/logic";
import { convertDateTimeInputToISOString } from "@/helpers/time";
import { mapRecurrenceStateToMutation } from "../helper/data";
import { isDataUrl, dataUrlToFile } from "@/helpers/file";
import { useMemo } from "react";

export const Publish = () => {
  const { formState } = useEventFormStore();
  const {
    name,
    address,
    category,
    description,
    subCategory,
    endDate,
    endTime,
    startDate,
    startTime,
    photo,
    recurrence,
    ticketing,
    fundRaiser,
    longitude,
    latitude,
    meetingLink,
    eventType,
    isOnlineEvent,
    isRefundable,
    absorbFees,
    promoCode,
    headliners,
    products,
    foodMenu,
  } = formState;

  const resolvedPhoto = useMemo(() => {
    if (!photo) return undefined;
    if (isDataUrl(photo)) {
      try {
        return dataUrlToFile(photo, "event-photo.png");
      } catch (err) {
        console.error("Failed to convert data URL to file:", err);
        return photo;
      }
    }
    return photo;
  }, [photo]);

  const resolvedHeadliners = useMemo(() => {
    if (!headliners || headliners.length === 0) return undefined;
    const valid = headliners.filter((h) => h.name?.trim());
    if (valid.length === 0) return undefined;
    return valid.map((h, i) => {
      let img = h.image;
      if (img && typeof img === "string" && isDataUrl(img)) {
        try {
          img = dataUrlToFile(img, `headliner-${i}.png`);
        } catch (err) {
          console.error("Failed to convert headliner data URL to file:", err);
        }
      }
      return {
        name: h.name.trim(),
        ...(h.description?.trim() ? { description: h.description.trim() } : {}),
        ...(img ? { image: img } : {}),
      };
    });
  }, [headliners]);

  const resolvedProducts = useMemo(() => {
    if (!products || products.length === 0) return undefined;
    const valid = products.filter((p) => p.title?.trim() && Number(p.price) >= 0);
    if (valid.length === 0) return undefined;
    return valid.map((p, i) => {
      let img = p.image;
      if (img && typeof img === "string" && isDataUrl(img)) {
        try {
          img = dataUrlToFile(img, `product-${i}.png`);
        } catch (err) {
          console.error("Failed to convert product data URL to file:", err);
        }
      }
      return {
        title: p.title.trim(),
        price: Number(p.price),
        ...(p.description?.trim() ? { description: p.description.trim() } : {}),
        ...(img ? { image: img } : {}),
      };
    });
  }, [products]);

  const resolvedFoodMenu = useMemo(() => {
    if (!foodMenu?.enabled || !foodMenu.categories?.length) return undefined;
    const validCats = foodMenu.categories
      .filter((c) => c.title?.trim() && c.options?.length > 0)
      .map((c) => ({
        title: c.title.trim(),
        options: c.options
          .filter((o) => o.name?.trim())
          .map((o) => ({ name: o.name.trim() })),
      }))
      .filter((c) => c.options.length > 0);

    if (validCats.length === 0) return undefined;
    return {
      enabled: true,
      categories: validCats,
    };
  }, [foodMenu]);

  const resolvedEventType =
    eventType || (isOnlineEvent ? "online" : "in-person");

  const locationData =
    resolvedEventType === "hybrid"
      ? {
        address: address || "",
        latitude: latitude ?? 0,
        longitude: longitude ?? 0,
        meetingLink: meetingLink || "",
      }
      : resolvedEventType === "online"
        ? { meetingLink: meetingLink || "" }
        : {
          address: address || "",
          latitude: latitude ?? 0,
          longitude: longitude ?? 0,
        };

  const validCharities = (fundRaiser?.recipientCharities || []).filter(
    (org) => typeof org === "string" && org.trim().length > 0,
  );

  const resolvedPromoCodes = useMemo(() => {
    const rawList =
      formState.promoCodes && formState.promoCodes.length > 0
        ? formState.promoCodes
        : promoCode
          ? [promoCode]
          : [];

    const valid = rawList
      .filter(
        (p) =>
          typeof p.code === "string" &&
          p.code.trim().length > 0 &&
          Number(p.discount) > 0 &&
          Number(p.discount) <= 100,
      )
      .map((p) => ({
        code: p.code.trim(),
        discount: Number(p.discount),
      }));

    return valid;
  }, [formState.promoCodes, promoCode]);

  const eventPayload = {
    name,
    category: category.id,
    description,
    subcategory: subCategory?.id,
    privacy: "public" as const,
    isRefundable: Boolean(isRefundable),
    absorbFees: Boolean(absorbFees),
    eventType: (resolvedEventType === "waitlist" ? "in-person" : resolvedEventType) as any,
    ...(resolvedEventType === "waitlist" ? { isWaitlist: true } : {}),
    ...(resolvedPhoto ? { photo: resolvedPhoto as string | File } : {}),
    ...locationData,
    endTime: convertDateTimeInputToISOString(startDate, startTime),
    eventEndDate: convertDateTimeInputToISOString(endDate, endTime),
    ...(mapRecurrenceStateToMutation(recurrence) && {
      recurrence: mapRecurrenceStateToMutation(recurrence)!,
    }),
    ...(resolvedPromoCodes.length > 0 && {
      promoCodes: resolvedPromoCodes,
    }),
    ...(ticketing &&
      ticketing.length > 0 && {
      ticketing: ticketing
        .filter((t) => t.ticketType && t.salesStartDate && t.salesEndDate)
        .map((t) => ({
          ticketType: t.ticketType,
          ticketPrice: Math.abs(Number(t.ticketPrice) * 100),
          signUpLimit: t.signUpLimit,
          salesStartDate: t.salesStartDate!,
          salesEndDate: t.salesEndDate!,
          ...(t.ticketDetails && {
            ticketDetails: t.ticketDetails!,
          }),
        })),
    }),
    ...(validCharities.length > 0 && {
      fundRaiser: {
        recipientCharities: validCharities,
      },
    }),
    ...(resolvedHeadliners && resolvedHeadliners.length > 0 && {
      headliners: resolvedHeadliners,
    }),
    ...(resolvedProducts && resolvedProducts.length > 0 && {
      products: resolvedProducts,
    }),
    ...(resolvedFoodMenu && {
      foodMenu: resolvedFoodMenu,
    }),
  };

  const search = useSearch({ strict: false }) as { draftId?: string };
  const draftId = search?.draftId;

  const { mutate, isPending } = useCreateEventMutation(eventPayload);
  const { mutate: publishDraft, isPending: isPublishingDraft } =
    usePublishEventDraftMutation(draftId);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-sm flex items-center justify-center p-5">
      <Button
        onClick={() => {
          if (draftId) {
            publishDraft(buildDraftPayloadFromFormState(formState));
          } else {
            mutate();
          }
        }}
        isPending={isPending || isPublishingDraft}
        size={"lg"}
        className="rounded-full w-full sm:max-w-sm"
        variant={"accent"}
      >
        Launch Event <ArrowRight />
      </Button>
    </div>
  );
};
