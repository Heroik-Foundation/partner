import { ErrorResponse, handleUserResponseToError } from "@/helpers/error";
import { authenticatedInstance } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { frmz } from "@/lib/frmz";
import { useCurrencyStore } from "@/stores/currency";

type Ticket = {
  ticketType: string;
  ticketPrice: number;
  signUpLimit: number;
  salesStartDate: string;
  salesEndDate: string;
};

export type HeadlinerMutation = {
  name: string;
  image?: string | File;
  description?: string;
};

export type ProductMutation = {
  title: string;
  image?: string | File;
  price: number;
  description?: string;
};

export type FoodMenuMutation = {
  enabled: boolean;
  categories: Array<{
    title: string;
    options: Array<{
      name: string;
    }>;
  }>;
};

type CreateEventBase = {
  name: string;
  description: string;
  eventType?: "in-person" | "online" | "hybrid" | "waitlist";
  fundRaiser?: {
    fundRaisingGoal?: number;
    recipientCharities: string[]; // array of organization IDs
  };
  recurrence?: {
    interval: number;
    frequency: "WEEKLY" | "MONTHLY";
    daysOfWeek: number[]; // 0 = Sunday, 6 = Saturday
    endType: "NEVER" | "UNTIL_DATE" | "AFTER_OCCURRENCES";
    endDate?: string;
    occurrenceCount?: number;
  };
  promoCode?: {
    discount: number;
    code: string;
  };
  promoCodes?: Array<{
    discount: number;
    code: string;
  }>;
  ticketing?: Ticket[];
  category: string;
  subcategory?: string;
  privacy: string;
  eventEndDate: string;
  endTime: string;
  communityId?: string;
  photo?: string | File;
  isRefundable: boolean;
  absorbFees?: boolean;
  headliners?: HeadlinerMutation[];
  products?: ProductMutation[];
  foodMenu?: FoodMenuMutation;
};

export type CreateEventMutation = CreateEventBase &
  (
    | {
      address: string;
      latitude: number;
      longitude: number;
      meetingLink?: never;
    }
    | {
      meetingLink: string;
      address?: never;
      latitude?: never;
      longitude?: never;
    }
    | {
      address: string;
      latitude: number;
      longitude: number;
      meetingLink: string;
    }
  );

export function useCreateEventMutation(props: CreateEventMutation) {
  const { selectedCurrency } = useCurrencyStore();
  const { subcategory, promoCode, ...rest } = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const eventType =
    props.eventType ||
    (rest.meetingLink && (rest as any).address
      ? "hybrid"
      : rest.meetingLink
        ? "online"
        : "in-person");

  const URL = "/event-partners/create-event";

  return useMutation({
    mutationFn: async () => {
      const { getFormData } = frmz({
        ...(subcategory !== undefined && { subcategory: subcategory }),
        currency: selectedCurrency.value.toLowerCase(),
        eventType,
        ...(promoCode &&
          promoCode.code?.trim() &&
          Number(promoCode.discount) > 0 && {
            promoCodes: [
              {
                code: promoCode.code.trim(),
                discount: Number(promoCode.discount),
              },
            ],
          }),
        ...rest,
      });
      const formData = getFormData();

      const { data } = await authenticatedInstance.post(URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return data;
    },
    onSuccess: (data: any) => {
      toast.success("Event created successfully");
      queryClient.invalidateQueries({
        predicate: (query) =>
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
          to: "/app/events/$id/success",
          params: {
            id: String(eventId),
          },
        });
      } else {
        navigate({
          to: "/app",
        });
      }
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
      console.error("Mutation error:", error);
    },
  });
}
