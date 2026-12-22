import { authenticatedInstance } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type GuestInvitation = {
  _id?: string;
  id?: string;
  invitationId?: string;
  eventId?: string;
  invitationLink?: string;
  inviteLink?: string;
  inviteUrl?: string;
  invitationUrl?: string;
  link?: string;
  url?: string;
  code?: string;
  token?: string;
  status?: string;
  createdAt?: string;
};

export type PromoCodeItem = {
  _id?: string;
  id?: string;
  code?: string;
  promoCode?: string;
  discount?: number;
  discountPercentage?: number;
  percentage?: number;
  eventId?: string;
  event?: string | { _id?: string; id?: string; name?: string };
  ticketType?: string;
  usageCount?: number;
  maxUses?: number;
  expiresAt?: string;
  isActive?: boolean;
};

export function useEventGuestInvitationsQuery(eventId?: string) {
  return useQuery<GuestInvitation[]>({
    queryKey: ["guest-invitations", eventId],
    enabled: Boolean(eventId),
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/event-partners/guest-invitations/${eventId}`,
      );
      const list =
        data?.data?.invitations ||
        data?.data?.guestInvitations ||
        data?.data?.results ||
        data?.data ||
        data?.invitations ||
        data?.guestInvitations ||
        data;
      return Array.isArray(list) ? list : [];
    },
  });
}

export function usePromoCodesQuery(eventId?: string) {
  return useQuery<PromoCodeItem[]>({
    queryKey: ["event-partners-promo-codes", eventId],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/event-partners/promo-codes`,
        {
          params: eventId ? { eventId } : undefined,
        },
      );
      const list =
        data?.data?.promoCodes ||
        data?.data?.items ||
        data?.data?.results ||
        data?.data ||
        data?.promoCodes ||
        data;
      if (!Array.isArray(list)) return [];

      return list.flatMap((entry: any) => {
        if (Array.isArray(entry?.promoCodes)) {
          return entry.promoCodes.map((p: any) => ({
            ...p,
            eventId: entry.eventId || p.eventId,
          }));
        }
        return [entry];
      });
    },
  });
}
