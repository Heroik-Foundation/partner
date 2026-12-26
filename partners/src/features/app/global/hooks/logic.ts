import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type EventTypeOption = "in-person" | "online" | "hybrid" | "waitlist";

export type PromoCodeState = {
  code: string;
  discount: number;
};

type EventFormBase = {
  absorbFees: boolean;
  photo: File | string | undefined;
  name: string;
  description: string;
  category: {
    name: string;
    id: string;
    image: string;
  };
  promoCode?: PromoCodeState;
  promoCodes?: PromoCodeState[];
  subCategory?: {
    name: string;
    id: string;
    image: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  privacy: string;
  eventId: string;
  draftId?: string;

  recurrence?: EventFormRecurrenceState;
  ticketing?: TicketTierState[];
  fundRaiser?: FundraiserState;
  currentTicketIndex: number;
  isRefundable: boolean;

  eventType?: EventTypeOption;
  isOnlineEvent: boolean;
  meetingLink?: string;
  address?: string;
  latitude?: number;
  longitude?: number;

  headliners?: HeadlinerState[];
  products?: ProductState[];
  foodMenu?: FoodMenuState;
  optionsSelection?: OptionsSelectionState;
};

export type EventFormState = EventFormBase;

export type EventFormRecurrenceState = {
  interval: number;
  frequency: "WEEKLY" | "MONTHLY";
  daysOfWeek?: number[]; // 0=Sunday, 6=Saturday (for weekly recurrence)
  endType: "NEVER" | "UNTIL_DATE" | "AFTER_OCCURRENCES";
  endDate?: string; // ISO string (required if endType is 'UNTIL_DATE')
  occurrenceCount?: number; // Required if endType is 'AFTER_OCCURRENCES'
};

export type TicketTierState = {
  ticketType: string;
  ticketPrice: number;
  signUpLimit: number;
  salesStartDate: string | null;
  salesEndDate: string | null;
  ticketDetails?: string;
  priceType?: "free" | "paid";
  quantityType?: "unlimited" | "limited";
};

export type FundraiserState = {
  fundRaisingGoal?: number;
  recipientCharities?: string[];
};

export type HeadlinerState = {
  name: string;
  image?: File | string;
  description?: string;
};

export type ProductState = {
  title: string;
  image?: File | string;
  price: number;
  description?: string;
};

export type FoodMenuOptionState = {
  name: string;
};

export type FoodMenuCategoryState = {
  title: string;
  options: FoodMenuOptionState[];
};

export type FoodMenuState = {
  enabled: boolean;
  categories: FoodMenuCategoryState[];
};

export type OptionsSelectionState = {
  donation: boolean;
  foodMenu: boolean;
  product: boolean;
  headliner: boolean;
};

export const defaultValue: EventFormState = {
  absorbFees: false,
  photo: undefined,
  name: "",
  description: "",
  address: "",
  latitude: 0,
  longitude: 0,
  category: {
    name: "",
    id: "",
    image: "",
  },
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  privacy: "",
  eventId: "",
  draftId: undefined,
  currentTicketIndex: 0,
  ticketing: [],
  eventType: "in-person",
  isOnlineEvent: false,
  meetingLink: "",
  isRefundable: false,
  promoCodes: [],
  headliners: [],
  products: [],
  foodMenu: {
    enabled: false,
    categories: [],
  },
  optionsSelection: {
    donation: false,
    foodMenu: false,
    product: false,
    headliner: false,
  },
};

type StaticEventFormStore = {
  formState: EventFormState;
  setFormState: (state: EventFormState) => void;
  reset: () => void;
  updateForm: <K extends keyof EventFormState>(
    field: K,
    value: EventFormState[K],
  ) => void;
  deleteTicketTier: (index: number) => void;
  removeAllTickets: () => void;
  removeOrganization: (id: string) => void;
  pruneRedundantTickets: () => void;
  recalculateTicketIndex: () => void;
  reorderTickets: (fromIndex: number, toIndex: number) => void;
};

export const useEventFormStore = create<StaticEventFormStore>()(
  persist(
    (set) => ({
      formState: defaultValue,
      setFormState: (state) => set(() => ({ formState: state })),
      reset: () => {
        set(() => ({ formState: defaultValue }));
      },
      updateForm: (field, value) =>
        set((state) => ({
          formState: {
            ...state.formState,
            [field]: value,
          },
        })),
      deleteTicketTier: (index: number) =>
        set((state) => {
          if (!state.formState.ticketing) return state;

          const newTicketing = state.formState.ticketing.filter(
            (_, i) => i !== index,
          );
          const nextIndex =
            newTicketing.length > 0
              ? Math.min(
                  Math.max(0, state.formState.currentTicketIndex),
                  newTicketing.length - 1,
                )
              : 0;

          return {
            formState: {
              ...state.formState,
              ticketing: newTicketing,
              currentTicketIndex: nextIndex,
            },
          };
        }),
      reorderTickets: (fromIndex: number, toIndex: number) =>
        set((state) => {
          if (!state.formState.ticketing) return state;
          const tickets = [...state.formState.ticketing];
          const [moved] = tickets.splice(fromIndex, 1);
          tickets.splice(toIndex, 0, moved);
          return {
            formState: {
              ...state.formState,
              ticketing: tickets,
            },
          };
        }),
      removeAllTickets: () =>
        set((state) => ({
          formState: {
            ...state.formState,
            ticketing: [],
            currentTicketIndex: 0,
          },
        })),
      removeOrganization: (id) =>
        set((state) => {
          const organizations = state.formState.fundRaiser?.recipientCharities;
          if (!organizations) return state;

          return {
            formState: {
              ...state.formState,
              fundRaiser: {
                ...state.formState.fundRaiser,
                recipientCharities: organizations.filter((org) => org !== id),
              },
            },
          };
        }),
      pruneRedundantTickets: () =>
        set((state) => {
          if (!state.formState.ticketing) return state;

          const newTicketing = state.formState.ticketing.filter(
            (ticket) =>
              ticket.ticketType &&
              ticket.salesStartDate &&
              ticket.salesEndDate,
          );
          const nextIndex =
            newTicketing.length > 0
              ? Math.min(
                  Math.max(0, state.formState.currentTicketIndex),
                  newTicketing.length - 1,
                )
              : 0;

          return {
            formState: {
              ...state.formState,
              ticketing: newTicketing,
              currentTicketIndex: nextIndex,
            },
          };
        }),
      recalculateTicketIndex: () =>
        set((state) => ({
          formState: {
            ...state.formState,
            currentTicketIndex: state.formState.ticketing?.length || 0,
          },
        })),
    }),
    {
      name: "event-form-storage",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
