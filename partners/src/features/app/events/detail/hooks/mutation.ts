import { ErrorResponse, handleUserResponseToError } from "@/helpers/error";
import { authenticatedInstance } from "@/lib/axios";
import { frmz } from "@/lib/frmz";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

export function useEventTerminationByIDMutation({
  id,
  shouldRefund,
}: {
  id: string;
  shouldRefund: boolean;
}) {
  const { navigate } = useRouter();
  return useMutation({
    mutationFn: async () => {
      const { data } = await authenticatedInstance.post(
        `/event-partners/cancel-event/${id}`,
        {
          shouldRefund,
        },
      );

      return data;
    },
    onSuccess: () => {
      toast.success("Event deleted successfully");
      navigate({
        to: "/app/events",
      });
    },
    onError: (error) => {
      console.log("An error occured", error);
      toast.error("An error occured");
    },
  });
}

export type AddHeadlinerPayload = {
  name: string;
  description?: string;
  image?: File | string;
};

async function putHeadlinerRequest(
  eventId: string,
  payload: AddHeadlinerPayload,
) {
  if (payload.image instanceof Blob) {
    const formData = new FormData();
    formData.append("name", payload.name);
    if (payload.description) {
      formData.append("description", payload.description);
    }
    formData.append("image", payload.image);

    const { data } = await authenticatedInstance.put(
      `/event-partners/add-headliner/${eventId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return data;
  }

  const { data } = await authenticatedInstance.put(
    `/event-partners/add-headliner/${eventId}`,
    {
      name: payload.name,
      ...(payload.description ? { description: payload.description } : {}),
      ...(payload.image ? { image: payload.image } : {}),
    },
  );
  return data;
}

async function deleteHeadlinerRequest(eventId: string, headlinerId: string) {
  const { data } = await authenticatedInstance.delete(
    `/event-partners/remove-headliner/${eventId}`,
    {
      data: {
        headlinerId,
      },
    },
  );
  return data;
}

export function useAddHeadlinerMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddHeadlinerPayload) =>
      putHeadlinerRequest(eventId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey.includes("event-details") ||
          query.queryKey.includes("user-events"),
      });
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
      console.error("Failed to add headliner:", error);
    },
  });
}

export function useRemoveHeadlinerMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (headlinerId: string) =>
      deleteHeadlinerRequest(eventId, headlinerId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey.includes("event-details") ||
          query.queryKey.includes("user-events"),
      });
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
      console.error("Failed to remove headliner:", error);
    },
  });
}

export function useEditHeadlinerMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      headlinerId,
      payload,
    }: {
      headlinerId?: string;
      payload: AddHeadlinerPayload;
    }) => {
      // Add the updated headliner first so the existing one isn't lost if validation/upload fails
      await putHeadlinerRequest(eventId, payload);
      if (headlinerId) {
        await deleteHeadlinerRequest(eventId, headlinerId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey.includes("event-details") ||
          query.queryKey.includes("user-events"),
      });
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
      console.error("Failed to update headliner:", error);
    },
  });
}


export function useCreateGuestInvitationMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await authenticatedInstance.post(
        `/event-partners/guest-invitations/${eventId}`,
      );
      return data?.data || data;
    },
    onSuccess: () => {
      toast.success("Guest invitation link generated");
      queryClient.invalidateQueries({
        queryKey: ["guest-invitations", eventId],
      });
    },
    onError: (error) => {
      handleUserResponseToError(error as ErrorResponse);
    },
  });
}

export function useDeleteGuestInvitationMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invitationId: string) => {
      const { data } = await authenticatedInstance.delete(
        `/event-partners/guest-invitations/${invitationId}`,
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Guest invitation removed");
      queryClient.invalidateQueries({
        queryKey: ["guest-invitations", eventId],
      });
    },
    onError: (error) => {
      handleUserResponseToError(error as ErrorResponse);
    },
  });
}


export function useUpdateCharityPartnersMutation(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientCharities: string[]) => {
      const { getFormData } = frmz({
        fundRaiser: {
          recipientCharities,
        },
      });
      const { data } = await authenticatedInstance.patch(
        `/event-partners/update-event/${eventId}`,
        getFormData(),
      );
      return data;
    },
    onSuccess: async () => {
      toast.success("Charity partner added");
      await queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey.includes("event-details") ||
          query.queryKey.includes("user-events"),
      });
      await queryClient.refetchQueries({
        queryKey: ["event-details", eventId],
      });
    },
    onError: (error) => {
      handleUserResponseToError(error as ErrorResponse);
    },
  });
}
