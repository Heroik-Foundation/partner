import {
  EventTicket,
  NestedPaginatedResponse,
} from "@/features/app/global/types";
import { timeInMinutes } from "@/helpers/time";
import { authenticatedInstance } from "@/lib/axios";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

type EventStatsQueryProps = {
  id?: string;
};

type EventStatsQueryResponse = {
  stats: {
    fundRaised: number;
    fundRaisingGoal: number;
    members: number;
    pledges: number;
    ticketValues: number | null;
    tickets: number | null;
    todayDonations: number;
  };
};

type EventMembersTicketPurchasesQuery = {
  eventId: string;
};

export type EventProductBuyer = {
  _id: string;
  user?: {
    _id?: string;
    fullname?: string;
    username?: string;
    photo?: string;
  };
  product?: {
    productId?: string;
    title?: string;
    image?: string;
    unitPrice?: number;
  };
  quantity: number;
  totalSpent: number;
  lastPurchasedAt?: string;
  createdAt?: string;
};

export type UserEventFoodSelection = {
  _id: string;
  user?: {
    _id?: string;
    fullname?: string;
    username?: string;
    photo?: string;
  };
  foodSelections?: Array<{
    categoryId?: string;
    categoryName?: string;
    options?: Array<{
      optionId?: string;
      name: string;
    }>;
  }>;
  foodAllergies?: {
    hasAllergies?: boolean;
    details?: string;
  };
  createdAt?: string;
  updatedAt?: string;
};

export function useEventStatsQuery({ id }: EventStatsQueryProps) {
  return useQuery({
    queryKey: ["event-stats", id],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get<EventStatsQueryResponse>(
        `/events/stats/${id}`,
      );

      return data.stats;
    },
    enabled: Boolean(id),
  });
}

export function useEventMembersTicketPurchasesQuery({
  eventId,
}: EventMembersTicketPurchasesQuery) {
  return useInfiniteQuery({
    queryKey: ["event-members-ticket-purchases", eventId],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await authenticatedInstance.get<
        NestedPaginatedResponse<EventTicket, "tickets">
      >(`/events/${eventId}/tickets`, {
        params: {
          page: pageParam,
        },
      });
      return data;
    },

    initialPageParam: 1,
    select: ({ pageParams, pages }) => ({
      pageParams,
      pages: pages.map((page) => page.tickets.data).flat(),
    }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.tickets;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: timeInMinutes(5),
  });
}

function extractArrayResponse<T>(data: any, keys: string[]): T[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const key of keys) {
    const val = data[key];
    if (Array.isArray(val)) return val;
    if (val && typeof val === "object" && Array.isArray(val.data)) {
      return val.data;
    }
  }
  return [];
}

export function useEventProductPurchasesQuery({
  organizerId,
  eventId,
  page = 1,
  pageSize = 50,
}: {
  organizerId?: string;
  eventId?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ["event-product-purchases", organizerId, eventId, page, pageSize],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/products/organizer/${organizerId}/events/${eventId}`,
        {
          params: { page, pageSize },
        },
      );
      return extractArrayResponse<EventProductBuyer>(data, [
        "data",
        "purchases",
        "products",
        "buyers",
        "items",
      ]);
    },
    enabled: Boolean(organizerId && eventId),
    staleTime: timeInMinutes(2),
  });
}

export function useEventFoodSelectionsQuery({
  organizerId,
  eventId,
  page = 1,
  pageSize = 50,
}: {
  organizerId?: string;
  eventId?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ["event-food-selections", organizerId, eventId, page, pageSize],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/food-selections/organizer/${organizerId}/events/${eventId}`,
        {
          params: { page, pageSize },
        },
      );
      return extractArrayResponse<UserEventFoodSelection>(data, [
        "data",
        "foodSelections",
        "selections",
        "items",
      ]);
    },
    enabled: Boolean(organizerId && eventId),
    staleTime: timeInMinutes(2),
  });
}


export type EventGuestItem = {
  _id?: string;
  id?: string;
  user?: {
    _id?: string;
    fullname?: string;
    username?: string;
    email?: string;
    photo?: string;
  };
  guest?: {
    _id?: string;
    fullname?: string;
    username?: string;
    email?: string;
    photo?: string;
  };
  fullname?: string;
  name?: string;
  username?: string;
  email?: string;
  photo?: string;
  avatar?: string;
  ticketCount?: number;
  tickets?: number;
  quantity?: number;
  claimedAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

export function useEventGuestListQuery({ eventId }: { eventId?: string }) {
  return useQuery({
    queryKey: ["event-guest-list", eventId],
    queryFn: async () => {
      const { data } = await authenticatedInstance.get(
        `/event-partners/guest-invitations/${eventId}/guests`,
      );
      return extractArrayResponse<EventGuestItem>(data, [
        "guests",
        "data",
        "invitations",
        "items",
        "results",
      ]);
    },
    enabled: Boolean(eventId),
    staleTime: timeInMinutes(2),
  });
}
