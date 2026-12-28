import {
  Form,
  FormContent,
  FormField,
  FormFooter,
} from "@/features/auth/global/form";
import { Button } from "@/modules/ui/button";
import { Input } from "@/modules/ui/input";
import { Label } from "@/modules/ui/label";

import { ImageWithPreview } from "@/modules/units/form/image";
import { Fragment } from "react/jsx-runtime";
import { Header } from "../../global/header";
import {
  useAutoSaveEventDraft,
  useCreateEventDraftMutation,
  useEventDraftByIdQuery,
  useUpdateEventDraftMutation,
} from "./hooks/drafts";
import { useEventCategoriesQuery } from "./hooks/query";
import { DraftSaveIndicator } from "./modules/draft-save-indicator";
import { useRouteStore } from "@/hooks/router";
import { convertDateTimeInputToISOString } from "@/helpers/time";
import {
  safeExtractDate,
  safeGetTimeFromISO,
} from "@/features/app/events/edit/helpers/time";
import { getSafeCoordinate } from "@/features/app/events/edit/helpers/location";
import { useEffect } from "react";

import { ArrowRight, ChevronRight, Video } from "lucide-react";

import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  useEventFormStore,
  EventTypeOption,
  TicketTierState,
} from "../../global/hooks/logic";
import { dataUrlToFile, fileToDataUrl, isDataUrl } from "@/helpers/file";

import PlaceAutocomplete from "@/modules/units/form/address";
import { useMapStore } from "@/stores/maps";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ActionDialog } from "@/modules/units/page/action";
import { useState } from "react";
import { InputWithPrefix } from "../../global/form";
import { YesNoSwitch } from "@/modules/units/form/yes-no-switch";
import MarkdownEditor from "@/modules/ui/markdown-editor";
import { DatePicker, formatDateToISO } from "@/modules/ui/date-picker";
import { TimePicker } from "@/modules/ui/time-picker";
import { useMediaQuery } from "@/hooks/media-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/modules/ui/dialog";
import { EventCategory } from "./modules/category";

const EVENT_TYPE_TITLES: Record<EventTypeOption, string> = {
  "in-person": "Create New Event",
  online: "Create New Online Event",
  hybrid: "Create New Hybrid Event",
  waitlist: "Create Waitlist",
};

const CreateEvent = () => {
  const { formState, updateForm, setFormState, reset } = useEventFormStore();
  const { resetStore } = useMapStore();
  const navigate = useNavigate();

  const [openClosingDialog, setOpenClosingDialogState] =
    useState<boolean>(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const hasUserInput = Boolean(
    formState.name ||
    formState.description ||
    formState.photo ||
    formState.address ||
    formState.meetingLink ||
    formState.category.id ||
    formState.startDate ||
    formState.endDate ||
    formState.startTime ||
    formState.endTime,
  );

  const handleStartDateChange = (date: string) => {
    updateForm("startDate", date);
  };

  const handleEndDateChange = (date: string) => {
    updateForm("endDate", date);
  };

  const handleStartTimeChange = (time: string) => {
    updateForm("startTime", time);
  };

  const resolvedEventType: EventTypeOption =
    formState.eventType || (formState.isOnlineEvent ? "online" : "in-person");
  const showVenueField =
    resolvedEventType === "in-person" ||
    resolvedEventType === "hybrid" ||
    resolvedEventType === "waitlist";
  const showUrlField =
    resolvedEventType === "online" || resolvedEventType === "hybrid";

  const handleSubmit = () => {
    if (!formState.name?.trim()) {
      toast.info("Please enter an event name");
      return;
    }

    if (showVenueField && !formState.address?.trim()) {
      toast.info("Please enter an event venue");
      return;
    }

    if (showUrlField) {
      const rawUrl = (formState.meetingLink || "").trim();
      if (!rawUrl) {
        toast.info("Please enter an event URL");
        return;
      }

      const normalizedUrl = /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`;

      try {
        const parsed = new URL(normalizedUrl);
        if (!parsed.hostname.includes(".")) {
          toast.error("Please enter a valid event URL");
          return;
        }
      } catch {
        toast.error("Please enter a valid event URL");
        return;
      }

      if (normalizedUrl !== formState.meetingLink) {
        updateForm("meetingLink", normalizedUrl);
      }
    }

    if (!formState.category.id && !formState.category.name) {
      toast.info("Please select a category");
      return;
    }

    if (!formState.startDate) {
      toast.info("Please select a start date");
      return;
    }

    if (!formState.endDate) {
      toast.info("Please select an end date");
      return;
    }

    if (formState.endDate < formState.startDate) {
      toast.error("End date cannot be earlier than start date");
      return;
    }

    if (!formState.startTime) {
      toast.info("Please select a start time");
      return;
    }

    if (!formState.endTime) {
      toast.info("Please select an end time");
      return;
    }

    if (
      formState.startDate === formState.endDate &&
      formState.endTime <= formState.startTime
    ) {
      toast.error("End time must be after start time");
      return;
    }

    void handleSaveDraftAndContinue();
  };

  const { status: autoSaveStatus } = useAutoSaveEventDraft();

  const search = useSearch({ strict: false }) as {
    draftId?: string;
    duplicate?: string;
  };
  const draftIdParam = search?.draftId;
  const isDuplicate = Boolean(search?.duplicate);
  const { previousPath } = useRouteStore();
  const activeDraftId = draftIdParam;

  useEffect(() => {
    sessionStorage.removeItem("event-form-storage");
    if (
      !draftIdParam &&
      !isDuplicate &&
      !previousPath?.startsWith("/app/events/create")
    ) {
      const current = useEventFormStore.getState().formState;
      const preservedEventType = current.eventType;
      const preservedOnline = current.isOnlineEvent;
      reset();
      resetStore();
      if (preservedEventType) {
        updateForm("eventType", preservedEventType);
      }
      if (preservedOnline !== undefined) {
        updateForm("isOnlineEvent", preservedOnline);
      }
    }
  }, [draftIdParam, isDuplicate, previousPath, reset, resetStore, updateForm]);
  const { data: draftData } = useEventDraftByIdQuery(draftIdParam);
  const { data: categoriesData } = useEventCategoriesQuery();
  const [initialDraftId] = useState(() => draftIdParam);
  const [hydratedDraftId, setHydratedDraftId] = useState<string | null>(null);

  useEffect(() => {
    if (!draftData || !draftIdParam || !initialDraftId) return;
    const isInitialHydration = hydratedDraftId !== draftIdParam;

    try {
      const safeTime = (val?: string) => {
        if (!val || isNaN(Date.parse(val))) return "";
        try {
          return safeGetTimeFromISO(val);
        } catch {
          return "";
        }
      };
      const safeDate = (val?: string) => {
        if (!val || isNaN(Date.parse(val))) return "";
        try {
          return safeExtractDate(val);
        } catch {
          return "";
        }
      };
      const safeCoord = (coords: unknown, idx: number) => {
        try {
          return Array.isArray(coords)
            ? getSafeCoordinate(coords, idx)
            : undefined;
        } catch {
          return undefined;
        }
      };

      const categoryList = categoriesData?.pages || [];
      const matchedCategory =
        typeof draftData.category === "string"
          ? categoryList.find(
            (c: any) =>
              c?._id === draftData.category || c?.id === draftData.category,
          )
          : undefined;

      const currentFormState = useEventFormStore.getState().formState;

      if (!isInitialHydration) {
        if (
          matchedCategory &&
          currentFormState.category?.id === draftData.category &&
          !currentFormState.category?.name
        ) {
          updateForm("category", {
            id:
              matchedCategory._id ||
              (typeof draftData.category === "string" ? draftData.category : ""),
            name: matchedCategory.name || "",
            image: matchedCategory.image || "",
          });
        }
        return;
      }

      const startTime = draftData.startTime || safeTime(draftData.endTime);
      const endTime = safeTime(draftData.eventEndDate || draftData.endTime);
      const startDate = draftData.startDate || safeDate(draftData.endTime);
      const endDate =
        draftData.endDate ||
        safeDate(draftData.eventEndDate || draftData.endTime);
      const longitude =
        draftData.longitude ?? safeCoord(draftData.loc?.coordinates, 0);
      const latitude =
        draftData.latitude ?? safeCoord(draftData.loc?.coordinates, 1);

      const categoryObj =
        draftData.category && typeof draftData.category === "object"
          ? {
            id: draftData.category._id || draftData.category.id || "",
            name: draftData.category.name || "",
            image: draftData.category.image || "",
          }
          : typeof draftData.category === "string"
            ? {
              id: draftData.category,
              name: matchedCategory?.name || "",
              image: matchedCategory?.image || "",
            }
            : currentFormState.category || { id: "", name: "", image: "" };

      const resolvedDraftEventType = draftData.isWaitlist
        ? "waitlist"
        : draftData.eventType ||
        (draftData.meetingLink && draftData.address
          ? "hybrid"
          : draftData.meetingLink
            ? "online"
            : "in-person");

      if (!draftData.address) {
        resetStore();
      }

      setFormState({
        ...currentFormState,
        name: draftData?.name || "",
        description: draftData?.description || "",
        eventType: resolvedDraftEventType,
        isOnlineEvent: Boolean(draftData.isOnlineEvent ?? draftData.meetingLink),
        isRefundable: Boolean(draftData.isRefundable),
        absorbFees: Boolean(draftData.absorbFees),
        category: categoryObj,
        address: draftData.address || "",
        ...(draftData.meetingLink ? { meetingLink: draftData.meetingLink } : {}),
        longitude: longitude ?? 0,
        latitude: latitude ?? 0,
        ...(draftData.photo ? { photo: draftData.photo } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        ...(startTime ? { startTime } : {}),
        ...(endTime ? { endTime } : {}),
        ...(Array.isArray(draftData.ticketing) && draftData.ticketing.length > 0
          ? {
            ticketing: draftData.ticketing.map((t: any) => ({
              ...t,
              ticketPrice: Math.abs(Number(t.ticketPrice || 0)) / 100,
            })),
          }
          : {}),
        ...(draftData.fundRaiser ? { fundRaiser: draftData.fundRaiser } : {}),
        ...(Array.isArray(draftData.headliners)
          ? {
            headliners: draftData.headliners.map((h: any) => ({
              ...h,
              ...(h.image || h.photo ? { image: h.image || h.photo } : {}),
            })),
          }
          : {}),
        ...(Array.isArray(draftData.products)
          ? {
            products: draftData.products.map((p: any) => ({
              ...p,
              price: Math.abs(Number(p.price || 0)) / 100,
              ...(p.image || p.photo ? { image: p.image || p.photo } : {}),
            })),
          }
          : {}),
        ...(draftData.foodMenu ? { foodMenu: draftData.foodMenu } : {}),
        ...(draftData.recurrence ? { recurrence: draftData.recurrence } : {}),
        ...(draftData.promoCode && typeof draftData.promoCode === "object"
          ? { promoCode: draftData.promoCode }
          : {}),
      });
      setHydratedDraftId(draftIdParam);
    } catch (err) {
      console.error("Failed to hydrate draft:", err);
      setHydratedDraftId(draftIdParam);
    }
  }, [
    draftData,
    draftIdParam,
    hydratedDraftId,
    categoriesData,
    setFormState,
    updateForm,
  ]);

  const createDraftMutation = useCreateEventDraftMutation({ silent: true });
  const updateDraftMutation = useUpdateEventDraftMutation(activeDraftId, {
    silent: true,
  });
  const isSavingDraft =
    createDraftMutation.isPending || updateDraftMutation.isPending;

  const buildWaitlistTicket = (): TicketTierState => {
    const todayIso = formatDateToISO(new Date());
    const salesStartDate =
      formState.startDate && formState.startDate < todayIso
        ? formState.startDate
        : todayIso;
    const rawEndDate = formState.endDate || formState.startDate || todayIso;
    const salesEndDate =
      rawEndDate < salesStartDate ? salesStartDate : rawEndDate;

    return {
      ticketType: "Waitlist",
      ticketPrice: 0,
      priceType: "free",
      signUpLimit: 0,
      quantityType: "unlimited",
      salesStartDate,
      salesEndDate,
      ticketDetails: "",
    };
  };

  const proceedToNextStep = (resolvedDraftId?: string) => {
    if (resolvedEventType === "waitlist") {
      updateForm("isRefundable", false);
      updateForm("ticketing", [buildWaitlistTicket()]);
      updateForm("currentTicketIndex", 0);
    }

    const nextDraftId = resolvedDraftId || activeDraftId;
    navigate({
      to:
        resolvedEventType === "waitlist"
          ? "/app/events/create/pre-launch"
          : "/app/events/create/options",
      ...(nextDraftId ? { search: { draftId: nextDraftId } as any } : {}),
    });
  };

  const handleSaveDraftAndContinue = async () => {
    let resolvedPhoto: File | string | undefined = formState.photo;
    if (resolvedPhoto && isDataUrl(resolvedPhoto)) {
      try {
        resolvedPhoto = dataUrlToFile(resolvedPhoto, "event-photo.png");
      } catch (err) {
        console.error("Failed to convert draft photo data URL to file:", err);
      }
    }

    const waitlistTicket =
      resolvedEventType === "waitlist" ? buildWaitlistTicket() : null;
    if (waitlistTicket) {
      updateForm("isRefundable", false);
      updateForm("ticketing", [waitlistTicket]);
      updateForm("currentTicketIndex", 0);
    }

    const payload: Record<string, any> = {
      name: formState.name,
      description: formState.description,
      eventType:
        resolvedEventType === "waitlist" ? "in-person" : resolvedEventType,
      ...(resolvedEventType === "waitlist" ? { isWaitlist: true } : {}),
      isRefundable: Boolean(formState.isRefundable),
      absorbFees: Boolean(formState.absorbFees),
      ...(waitlistTicket
        ? {
          ticketing: [
            {
              ticketType: waitlistTicket.ticketType,
              ticketPrice: 0,
              signUpLimit: 0,
              salesStartDate: waitlistTicket.salesStartDate!,
              salesEndDate: waitlistTicket.salesEndDate!,
            },
          ],
        }
        : {}),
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
    };

    try {
      let nextDraftId = activeDraftId;
      if (activeDraftId) {
        await updateDraftMutation.mutateAsync(payload);
      } else {
        const created = await createDraftMutation.mutateAsync(payload);
        const newDraftId = created?._id || created?.id;
        if (newDraftId) {
          nextDraftId = newDraftId;
        }
      }
      proceedToNextStep(nextDraftId);
    } catch {
      proceedToNextStep(activeDraftId);
    }
  };

  const handleUnresolvedUserInput = () => {
    reset();
    resetStore();
    navigate({
      to: "/app",
    });
  };

  return (
    <Fragment>
      <DraftSaveIndicator status={autoSaveStatus} isSaving={isSavingDraft} />
      <Header
        header={{
          position: "stacked",
          title: EVENT_TYPE_TITLES[resolvedEventType],
          subtitle: "Enter The Required Information Below.",
        }}
        previousRouteCallback={() => {
          if (hasUserInput) {
            setOpenClosingDialogState(true);
          } else {
            reset();
            resetStore();
            navigate({
              to: "/app",
            });
          }
        }}
      />

      <Form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <FormContent key={hydratedDraftId || "new"} className="space-y-8">
          <ImageWithPreview
            state={formState.photo}
            handleState={async (file) => {
              const dataUrl = await fileToDataUrl(file);
              updateForm("photo", dataUrl);
            }}
          />

          <FormField>
            <Label>Event Name</Label>
            <Input
              required
              value={formState?.name}
              onChange={({ target }) => {
                updateForm("name", target.value);
              }}
              placeholder="Type Event Name here..."
            />
          </FormField>
          <FormField>
            <Label>Event Description</Label>
            <MarkdownEditor
              value={formState.description}
              onChange={(markdownContent) => {
                updateForm("description", markdownContent);
              }}
            />
          </FormField>

          {showVenueField && (
            <FormField>
              <Label>Event Venue</Label>
              <PlaceAutocomplete
                required
                placeholder="Event Venue"
                initialValue={
                  formState.address
                    ? {
                      address: formState.address,
                      lat: formState.latitude || 0,
                      lng: formState.longitude || 0,
                    }
                    : undefined
                }
                callback={(value) => {
                  updateForm("address", String(value.address));
                  updateForm("longitude", value.lng);
                  updateForm("latitude", value.lat);
                }}
              />
            </FormField>
          )}

          {showUrlField && (
            <FormField>
              <Label>
                {resolvedEventType === "hybrid"
                  ? "Event URL"
                  : "Event Meeting Link"}
              </Label>
              <InputWithPrefix
                required
                placeholder="Event URL (e.g. zoom.us/j/...)"
                title="Enter a valid event URL (with or without https://)"
                value={formState.meetingLink || ""}
                onChange={({ target }) => {
                  updateForm("meetingLink", String(target.value));
                }}
                prefixItem={<Video className="stroke-primary/50" />}
              />
            </FormField>
          )}

          <FormField>
            <Label>Event Category</Label>
            {isDesktop ? (
              <Link
                to="/app/events/create/category"
                className=" text-primary h-14 rounded-xl font-bold ring-primary flex items-center justify-between p-2.5 border-2 border-pirmary/15"
              >
                <div className="flex items-center space-x-2.5 w-6 h-6">
                  {formState.category?.image && (
                    <img src={formState.category.image} className="" />
                  )}
                  <span
                    className={cn(
                      "font-bold whitespace-nowrap text-primary/50",
                      (formState?.subCategory?.name || formState?.category?.name) &&
                      "text-primary",
                    )}
                  >
                    {formState?.subCategory?.name ||
                      formState?.category?.name ||
                      "Select Event Category"}
                  </span>
                </div>
                <ChevronRight size={14} className="stroke-2 stroke-primary" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="w-full text-primary h-14 rounded-xl font-bold ring-primary flex items-center justify-between p-2.5 border-2 border-pirmary/15 bg-transparent cursor-pointer"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  {formState.category?.image && (
                    <img
                      src={formState.category.image}
                      alt=""
                      className="w-6 h-6 shrink-0"
                    />
                  )}
                  <span
                    className={cn(
                      "font-bold truncate text-primary/50",
                      (formState?.subCategory?.name || formState?.category?.name) &&
                      "text-primary",
                    )}
                  >
                    {formState?.subCategory?.name ||
                      formState?.category?.name ||
                      "Select Event Category"}
                  </span>
                </div>
                <ChevronRight size={14} className="stroke-2 stroke-primary shrink-0" />
              </button>
            )}
          </FormField>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField>
              <Label>Start Date</Label>
              <DatePicker
                required
                value={formState.startDate}
                onChange={handleStartDateChange}
                minDate={formatDateToISO(new Date())}
                placeholder="Select start date"
              />
            </FormField>
            <FormField>
              <Label>End Date</Label>
              <DatePicker
                required
                value={formState.endDate}
                onChange={handleEndDateChange}
                minDate={formState.startDate || formatDateToISO(new Date())}
                placeholder="Select end date"
              />
            </FormField >
          </div >
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField>
              <Label>Start Time</Label>
              <TimePicker
                required
                value={formState.startTime}
                onChange={handleStartTimeChange}
                placeholder="Select start time"
              />
            </FormField>
            <FormField>
              <Label>End Time</Label>
              <TimePicker
                required
                value={formState.endTime}
                onChange={(time) => updateForm("endTime", time)}
                minTime={
                  formState.startDate &&
                    formState.endDate &&
                    formState.startDate === formState.endDate
                    ? formState.startTime
                    : undefined
                }
                placeholder="Select end time"
              />
            </FormField >
          </div >
          {resolvedEventType !== "waitlist" && (
            <div className="w-full flex items-center justify-end gap-3 pt-1">
              <span className="font-bold text-xs sm:text-sm text-primary">
                Is Refund Available?
              </span>
              <YesNoSwitch
                checked={formState.isRefundable}
                onCheckedChange={(value) => {
                  updateForm("isRefundable", Boolean(value));
                }}
              />
            </div>
          )}
        </FormContent >
        <FormFooter>
          <Button
            isPending={isSavingDraft}
            className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-base flex items-center justify-center gap-3 shadow-md"
            size="lg"
          >
            <span>Continue</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-primary shrink-0">
              <ArrowRight size={15} strokeWidth={2.75} />
            </span>
          </Button>
        </FormFooter>
      </Form >

      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[85vh] flex flex-col bg-white p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-extrabold text-primary text-left">
              Select Event Category
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 pr-1">
            {(categoriesData?.pages || []).map((category, index) => (
              <EventCategory
                formState={formState}
                updateForm={updateForm}
                {...category}
                key={category._id || index}
              />
            ))}
          </div>
          <Button
            type="button"
            className="w-full mt-2"
            size="lg"
            onClick={() => setIsCategoryModalOpen(false)}
          >
            Done
          </Button>
        </DialogContent>
      </Dialog>

      {hasUserInput && openClosingDialog && (
        <ActionDialog
          isOpen={openClosingDialog}
          setIsOpen={setOpenClosingDialogState}
          title="Discard this event"
          description="Clicking on Accept would clear out all previously inputed details"
          callback={{
            fn: handleUnresolvedUserInput,
          }}
        />
      )}
    </Fragment >
  );
};

export default CreateEvent;
