import { authenticatedInstance } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type EventTicketProps = {
  ticketType: string;
  ticketPrice: number;
  signUpLimit: number;
  salesStartDate: string | null;
  salesEndDate: string | null;
  eventId: string;
  ticketTypeId: string;
};

export function useEditEventTicketMutation(props: EventTicketProps) {
  const queryClient = useQueryClient();
  const { eventId, ticketTypeId, ...rest } = props;
  return useMutation({
    mutationFn: async () => {
      const { data } = await authenticatedInstance.patch(
        `/event-partners/update-event-ticket-type/${eventId}/${ticketTypeId}`,
        {
          ...rest,
        },
      );

      return data;
    },
    onSuccess: () => {
      toast.success("Ticket Update Successfully");
      queryClient.invalidateQueries({
        queryKey: ["event-details", eventId],
      });
    },
    onError: () => {
      toast.error("An error occured while editing your event");
    },
  });
}

export function useAddPromoCodeMutation(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { code: string; discount: number }) => {
      const { data } = await authenticatedInstance.put(
        `/event-partners/add-promo-code/${eventId}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event-details", eventId],
      });
    },
    onError: () => {
      toast.error("Failed to save promo code");
    },
  });
}

export function useRemovePromoCodeMutation(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await authenticatedInstance.delete(
        `/event-partners/remove-promo-code/${eventId}`,
        {
          data: { code },
        },
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event-details", eventId],
      });
    },
    onError: () => {
      toast.error("Failed to remove promo code");
    },
  });
}
