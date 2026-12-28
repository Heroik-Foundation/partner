import { useEffect, useRef, useState } from "react";
import { authenticatedInstance } from "@/lib/axios";
import { ErrorResponse, handleUserResponseToError } from "@/helpers/error";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import {
  EventFormState,
  useEventFormStore,
} from "@/features/app/global/hooks/logic";
import { convertDateTimeInputToISOString } from "@/helpers/time";
import { isDataUrl, dataUrlToFile } from "@/helpers/file";
import { mapRecurrenceStateToMutation } from "../options/pre-launch/helper/data";
import { frmz } from "@/lib/frmz";
import { useCurrencyStore } from "@/stores/currency";

export type EventDraft = {
  _id: string;
  id?: string;
  name?: string;
  description?: string;
  address?: string;
  meetingLink?: string;
  eventType?: "in-person" | "online" | "hybrid" | "waitlist";
  isWaitlist?: boolean;
  isOnlineEvent?: boolean;
  isRefundable?: boolean;
  absorbFees?: boolean;
  photo?: string;
  endTime?: string;
  eventEndDate?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  category?: { _id?: string; id?: string; name?: string; image?: string } | string;
  subCategory?: string;
  loc?: { coordinates?: number[] };
  longitude?: number;
  latitude?: number;
  ticketing?: any[];
  fundRaiser?: any;
  headliners?: any[];
  products?: any[];
  foodMenu?: any;
  recurrence?: any;
  promoCode?: string;
  updatedAt?: string;
  createdAt?: string;
};

export function useEventDraftsQuery() {
  return useQuery<EventDraft[]>({
    queryKey: ["event-drafts"],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/event-partners/event-drafts`,
      );
      const list = data?.data?.drafts || data?.data || data?.drafts || data;
      if (!Array.isArray(list)) return [];
      return list.map((d: any) =>
        d && typeof d.data === "object" ? { ...d, ...d.data, _id: d._id || d.id } : d,
      );
    },
  });
}

export function useEventDraftByIdQuery(draftId?: string) {
  return useQuery<EventDraft | null>({
    queryKey: ["event-draft", draftId],
    enabled: Boolean(draftId),
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/event-partners/event-drafts/${draftId}`,
      );
      const raw = data?.data?.draft || data?.data || data?.draft || data || null;
      if (!raw) return null;
      return raw.data && typeof raw.data === "object"
        ? { ...raw, ...raw.data, _id: raw._id || raw.id }
        : raw;
    },
  });
}

export function buildDraftPayloadFromFormState(
  formState: EventFormState,
): Record<string, any> {
  const resolvedEventType =
    formState.eventType ||
    (formState.meetingLink && formState.address
      ? "hybrid"
      : formState.meetingLink || formState.isOnlineEvent
        ? "online"
        : "in-person");

  let resolvedPhoto: File | string | undefined = formState.photo;
  if (resolvedPhoto && isDataUrl(resolvedPhoto)) {
    try {
      resolvedPhoto = dataUrlToFile(resolvedPhoto, "event-photo.png");
    } catch {
      // keep original if conversion fails
    }
  }

  const validTickets = (formState.ticketing || [])
    .filter((t) => t.ticketType && t.salesStartDate && t.salesEndDate)
    .map((t) => ({
      ticketType: t.ticketType,
      ticketPrice: Math.abs(Number(t.ticketPrice || 0) * 100),
      signUpLimit: t.signUpLimit,
      salesStartDate: t.salesStartDate!,
      salesEndDate: t.salesEndDate!,
      ...(t.ticketDetails ? { ticketDetails: t.ticketDetails } : {}),
    }));

  const validCharities = (formState.fundRaiser?.recipientCharities || []).filter(
    (c) => c.trim().length > 0,
  );

  const validHeadliners = (formState.headliners || [])
    .filter((h) => h.name?.trim())
    .map((h, i) => {
      let img: any = h.image;
      if (img && typeof img === "string" && isDataUrl(img)) {
        try {
          img = dataUrlToFile(img, `headliner-${i}.png`);
        } catch {
          // keep original if conversion fails
        }
      }
      return {
        name: h.name.trim(),
        ...(h.description?.trim() ? { description: h.description.trim() } : {}),
        ...(img ? { image: img } : {}),
      };
    });

  const validProducts = (formState.products || [])
    .filter((p) => p.title?.trim() && Number(p.price) >= 0)
    .map((p, i) => {
      let img: any = p.image;
      if (img && typeof img === "string" && isDataUrl(img)) {
        try {
          img = dataUrlToFile(img, `product-${i}.png`);
        } catch {
          // keep original if conversion fails
        }
      }
      return {
        title: p.title.trim(),
        price: Math.abs(Number(p.price) * 100),
        ...(p.description?.trim() ? { description: p.description.trim() } : {}),
        ...(img ? { image: img } : {}),
      };
    });

  const resolvedFoodMenu =
    formState.foodMenu?.enabled &&
      (formState.foodMenu.categories?.length || 0) > 0
      ? {
        enabled: true,
        categories: formState.foodMenu.categories
          .filter((c) => c.title.trim() && c.options.length > 0)
          .map((c) => ({
            title: c.title.trim(),
            options: c.options
              .filter((o) => o.name.trim())
              .map((o) => ({ name: o.name.trim() })),
          })),
      }
      : undefined;

  const promoCodesList =
    (formState.promoCodes && formState.promoCodes.length > 0
      ? formState.promoCodes
      : formState.promoCode?.code
        ? [formState.promoCode]
        : []
    )
      .filter((p) => p.code?.trim() && Number(p.discount) > 0)
      .map((p) => ({
        code: p.code.trim(),
        discount: Number(p.discount),
      }));

  const mappedRecurrence = formState.recurrence
    ? mapRecurrenceStateToMutation(formState.recurrence)
    : undefined;

  return {
    name: formState.name,
    description: formState.description,
    currency: useCurrencyStore.getState().selectedCurrency.value,
    eventType: resolvedEventType === "waitlist" ? "in-person" : resolvedEventType,
    ...(resolvedEventType === "waitlist" ? { isWaitlist: true } : {}),
    isRefundable: Boolean(formState.isRefundable),
    absorbFees: Boolean(formState.absorbFees),
    ...(resolvedPhoto ? { photo: resolvedPhoto } : {}),
    ...(formState.category?.id ? { category: formState.category.id } : {}),
    ...(formState.subCategory?.id
      ? { subcategory: formState.subCategory.id }
      : {}),
    ...(formState.address ? { address: formState.address } : {}),
    ...(formState.meetingLink ? { meetingLink: formState.meetingLink } : {}),
    ...(formState.longitude !== undefined
      ? { longitude: formState.longitude }
      : {}),
    ...(formState.latitude !== undefined
      ? { latitude: formState.latitude }
      : {}),
    ...(formState.startDate && formState.startTime
      ? {
        endTime: convertDateTimeInputToISOString(
          formState.startDate,
          formState.startTime,
        ),
      }
      : {}),
    ...(formState.endDate && formState.endTime
      ? {
        eventEndDate: convertDateTimeInputToISOString(
          formState.endDate,
          formState.endTime,
        ),
      }
      : {}),
    ...(mappedRecurrence ? { recurrence: mappedRecurrence } : {}),
    ...(validTickets.length > 0 ? { ticketing: validTickets } : {}),
    ...(promoCodesList.length > 0 ? { promoCodes: promoCodesList } : {}),
    ...(validCharities.length > 0
      ? { fundRaiser: { recipientCharities: validCharities } }
      : {}),
    ...(validHeadliners.length > 0 ? { headliners: validHeadliners } : {}),
    ...(validProducts.length > 0 ? { products: validProducts } : {}),
    ...(resolvedFoodMenu ? { foodMenu: resolvedFoodMenu } : {}),
  };
}

function toDraftRequest(payload: Record<string, any>) {
  const { getFormData } = frmz(payload);

  return {
    body: getFormData(),
    headers: { "Content-Type": "multipart/form-data" },
  };
}

export function useCreateEventDraftMutation(options?: {
  silent?: boolean;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Record<string, any>) => {
      const { body, headers } = toDraftRequest(payload);
      const { data } = await authenticatedInstance.post(
        `/event-partners/event-drafts`,
        body,
        headers ? { headers } : undefined,
      );
      return data?.data?.draft || data?.data || data?.draft || data;
    },
    onSuccess: () => {
      if (!options?.silent) {
        toast.success("Event saved to drafts");
      }
      queryClient.invalidateQueries({ queryKey: ["event-drafts"] });
    },
    onError: (error) => {
      if (!options?.silent) {
        handleUserResponseToError(error as ErrorResponse);
      }
    },
  });
}

export function useUpdateEventDraftMutation(
  draftId?: string,
  options?: { silent?: boolean },
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Record<string, any>) => {
      const { body, headers } = toDraftRequest(payload);
      const { data } = await authenticatedInstance.put(
        `/event-partners/event-drafts/${draftId}`,
        body,
        headers ? { headers } : undefined,
      );
      return data?.data?.draft || data?.data || data?.draft || data;
    },
    onSuccess: () => {
      if (!options?.silent) {
        toast.success("Draft updated");
      }
      queryClient.invalidateQueries({ queryKey: ["event-drafts"] });
      if (draftId) {
        queryClient.invalidateQueries({ queryKey: ["event-draft", draftId] });
      }
    },
    onError: (error) => {
      if (!options?.silent) {
        handleUserResponseToError(error as ErrorResponse);
      }
    },
  });
}

export type DraftAutoSaveStatus = "idle" | "saving" | "saved" | "error";

export function useAutoSaveEventDraft(enabled = true) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { draftId?: string };
  const draftIdRef = useRef<string | undefined>(search?.draftId);
  draftIdRef.current = search?.draftId;

  const lastSavedSnapshotRef = useRef<string>("");
  const isSavingRef = useRef(false);
  const [status, setStatus] = useState<DraftAutoSaveStatus>("idle");

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(async () => {
      if (isSavingRef.current) return;
      const currentState = useEventFormStore.getState().formState;

      const hasContent = Boolean(
        currentState.name?.trim() ||
        currentState.description?.trim() ||
        currentState.address?.trim() ||
        currentState.meetingLink?.trim(),
      );
      if (!hasContent) return;

      const snapshot = JSON.stringify(currentState);
      if (snapshot === lastSavedSnapshotRef.current) return;

      isSavingRef.current = true;
      setStatus("saving");
      try {
        const payload = buildDraftPayloadFromFormState(currentState);
        const { body, headers } = toDraftRequest(payload);
        const activeDraftId = draftIdRef.current;

        if (activeDraftId) {
          await authenticatedInstance.put(
            `/event-partners/event-drafts/${activeDraftId}`,
            body,
            headers ? { headers } : undefined,
          );
        } else {
          const { data } = await authenticatedInstance.post(
            `/event-partners/event-drafts`,
            body,
            headers ? { headers } : undefined,
          );
          const created = data?.data?.draft || data?.data || data?.draft || data;
          const newId = created?._id || created?.id;
          if (newId) {
            draftIdRef.current = newId;
            navigate({
              to: ".",
              search: ((prev: Record<string, any>) => ({
                ...prev,
                draftId: newId,
              })) as any,
              replace: true,
            });
          }
        }

        lastSavedSnapshotRef.current = snapshot;
        setStatus("saved");
        queryClient.invalidateQueries({ queryKey: ["event-drafts"] });
      } catch (err) {
        console.warn("Auto-save draft failed:", err);
        setStatus("error");
      } finally {
        isSavingRef.current = false;
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [enabled, navigate, queryClient]);

  return { status };
}

export function usePublishEventDraftMutation(draftId?: string) {
  const queryClient = useQueryClient();
  const { navigate } = useRouter();

  return useMutation({
    mutationFn: async (payload?: Record<string, any>) => {
      if (payload && draftId) {
        const { body, headers } = toDraftRequest(payload);
        await authenticatedInstance.put(
          `/event-partners/event-drafts/${draftId}`,
          body,
          headers ? { headers } : undefined,
        );
      }
      const { data } = await authenticatedInstance.post(
        `/event-partners/event-drafts/${draftId}/publish`,
      );
      return data;
    },
    onSuccess: (data: any) => {
      toast.success("Event published from draft");
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey.includes("event-drafts") ||
          query.queryKey.includes("user-events") ||
          query.queryKey.includes("event-details"),
      });

      const eventId =
        data?.event?._id ||
        data?.event?.id ||
        data?.data?.event?._id ||
        data?.data?.event?.id ||
        data?.data?._id ||
        data?._id ||
        data?.id;

      if (eventId) {
        navigate({
          to: "/app/events/$id",
          params: { id: String(eventId) },
        });
      } else {
        navigate({ to: "/app/events" });
      }
      setTimeout(() => {
        useEventFormStore.getState().reset();
      }, 0);
    },
    onError: (error) => {
      handleUserResponseToError(error as ErrorResponse);
    },
  });
}
