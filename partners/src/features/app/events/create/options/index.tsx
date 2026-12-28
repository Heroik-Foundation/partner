import {
    Fragment,
    useState,
    useCallback,
    useMemo,
    useEffect,
    useRef,
} from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowRightCircle } from "lucide-react";
import { toast } from "sonner";

import { Form, FormFooter } from "@/features/auth/global/form";
import { Header } from "@/features/app/global/header";
import { Button } from "@/modules/ui/button";
import {
    EventFormState,
    useEventFormStore,
} from "@/features/app/global/hooks/logic";
import { RecurringEventDetails } from "./modules/recurring-details";
import { TicketEventDetails } from "./modules/ticket-details";
import { FundraisingEventDetails } from "./modules/fundraising-details";
import { TicketsOverview } from "./modules/tickets-overview";
import { CreateEventActionDrawer } from "./modules/action-drawer";
import { EventOptionsModal } from "./modules/event-options";
import { FoodMenuDetails } from "./modules/food-menu-details";
import { ProductDetails } from "./modules/product-details";
import { HeadlinerDetails } from "./modules/headliner-details";
import { useMultistep } from "./hooks/multistep";
import {
    buildDraftPayloadFromFormState,
    useAutoSaveEventDraft,
    useUpdateEventDraftMutation,
} from "../hooks/drafts";
import { DraftSaveIndicator } from "../modules/draft-save-indicator";

interface StepConfig {
    id:
    | "recurrence"
    | "ticket"
    | "preview"
    | "options"
    | "donation"
    | "foodMenu"
    | "product"
    | "headliner";
    title: string;
    description: string;
    component: JSX.Element;
    cta?: string;
    position: "stacked" | "inline";
    isCustomHeader?: boolean;
}

const CreateEventOptions = () => {
    const {
        formState,
        setFormState,
        updateForm,
        deleteTicketTier,
        pruneRedundantTickets,
        recalculateTicketIndex,
    } = useEventFormStore();
    const navigate = useNavigate();
    const search = useSearch({ strict: false }) as { draftId?: string };
    const draftId = search?.draftId;
    const updateDraftMutation = useUpdateEventDraftMutation(draftId, {
        silent: true,
    });
    const { status: autoSaveStatus } = useAutoSaveEventDraft();

    const syncDraftIfActive = useCallback(() => {
        if (!draftId) return;
        const latestState = useEventFormStore.getState().formState;
        updateDraftMutation.mutate(buildDraftPayloadFromFormState(latestState));
    }, [draftId, updateDraftMutation]);

    const [isCancellationDrawerOpen, setIsCancellationDrawerOpen] =
        useState(false);
    const [isActionDrawerOpen, setIsActionDrawerOpen] = useState(false);
    const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
    const [ticketStateContext, setTicketStateContext] = useState<
        "adding" | "creating"
    >("creating");

    const isNavigatingRef = useRef(false);
    const handlePreviousStepRef = useRef<() => void>(() => {});
    const handleNextStepRef = useRef<() => void>(() => {});

    const { recurrence, ticketing, currentTicketIndex } = formState;
    const isAddingTicket = currentTicketIndex > 0;

    function addAdditionalTickets() {
        setTicketStateContext("adding");
        pruneRedundantTickets();
        recalculateTicketIndex();
        setCurrentStepIndex(2);
    }

    const optionsSelection = useMemo(
        () =>
            formState.optionsSelection || {
                donation: Boolean(formState.fundRaiser?.recipientCharities?.length),
                foodMenu: Boolean(formState.foodMenu?.enabled),
                product: Boolean(formState.products?.length),
                headliner: Boolean(formState.headliners?.length),
            },
        [formState.optionsSelection, formState.fundRaiser, formState.foodMenu, formState.products, formState.headliners],
    );

    const steps: StepConfig[] = useMemo(() => {
        const base: StepConfig[] = [
            {
                id: "recurrence",
                title: "Event Recurrence",
                description: "Set how often your event should recur.",
                component: <RecurringEventDetails />,
                cta: "Is This A Recurring Event?",
                position: "stacked",
            },
            {
                id: "ticket",
                title: "Ticket Details",
                description: "Enter the required ticket information.",
                component: (
                    <TicketEventDetails
                        ticketStateContext={ticketStateContext}
                    />
                ),
                cta: "Is This A Paid Ticketed Event?",
                position: "stacked",
            },
            {
                id: "preview",
                title: "Ticket Details Preview",
                description:
                    "Drag & Drop ticket types to arrange in your preferred order",
                component: (
                    <TicketsOverview previousStep={addAdditionalTickets} />
                ),
                cta: "Would you like to review your tickets?",
                position: "stacked",
            },
        ];

        if (optionsSelection.donation) {
            base.push({
                id: "donation",
                title: "Fundraising Details",
                description: "Enter the required fundraising information.",
                component: <FundraisingEventDetails />,
                cta: "Would You Like To Add Donation To This Event?",
                position: "stacked",
            });
        }

        if (optionsSelection.foodMenu) {
            base.push({
                id: "foodMenu",
                title: "Add Food Menu",
                description: "",
                component: (
                    <FoodMenuDetails
                        onBack={() => handlePreviousStepRef.current()}
                        onSubmit={() => handleNextStepRef.current()}
                    />
                ),
                position: "stacked",
                isCustomHeader: true,
            });
        }

        if (optionsSelection.product) {
            base.push({
                id: "product",
                title: "Product",
                description: "",
                component: (
                    <ProductDetails
                        onBack={() => handlePreviousStepRef.current()}
                        onSubmit={() => handleNextStepRef.current()}
                    />
                ),
                position: "stacked",
                isCustomHeader: true,
            });
        }

        if (optionsSelection.headliner) {
            base.push({
                id: "headliner",
                title: "Add headliner",
                description: "",
                component: (
                    <HeadlinerDetails
                        onBack={() => handlePreviousStepRef.current()}
                        onSubmit={() => handleNextStepRef.current()}
                    />
                ),
                position: "stacked",
                isCustomHeader: true,
            });
        }

        return base;
    }, [
        addAdditionalTickets,
        ticketStateContext,
        optionsSelection,
    ]);

    const {
        currentIndex: stepIndex,
        currentStep: stepComponent,
        next,
        previous,
        isLastStep,
        setCurrentIndex: setCurrentStepIndex,
        isFirstStep,
    } = useMultistep(steps.map((step) => step.component));

    useEffect(() => {
        if (stepIndex > steps.length) {
            if (steps.length <= 3) {
                setCurrentStepIndex(3);
                setIsOptionsModalOpen(true);
            } else {
                setCurrentStepIndex(steps.length);
            }
        }
    }, [stepIndex, steps.length, setCurrentStepIndex]);

    const handleOptionsContinue = useCallback(
        (sel: { donation: boolean; foodMenu: boolean; product: boolean; headliner: boolean }) => {
            setIsOptionsModalOpen(false);
            updateForm("optionsSelection", sel);
            if (!sel.donation) {
                updateForm("fundRaiser", undefined);
            }
            if (!sel.foodMenu) {
                updateForm("foodMenu", { enabled: false, categories: [] });
            }
            if (!sel.product) {
                updateForm("products", []);
            }
            if (!sel.headliner) {
                updateForm("headliners", []);
            }

            const hasAny = sel.donation || sel.foodMenu || sel.product || sel.headliner;
            syncDraftIfActive();
            if (!hasAny) {
                navigate({
                    to: "/app/events/create/pre-launch",
                    ...(draftId ? { search: { draftId } as any } : {}),
                });
            } else {
                setCurrentStepIndex(4);
            }
        },
        [updateForm, navigate, draftId, setCurrentStepIndex, syncDraftIfActive],
    );

    const currentStepConfig = useMemo(() => {
        const baseConfig = steps[stepIndex - 1];
        if (!baseConfig) return baseConfig;

        if (
            stepIndex === 2 &&
            isAddingTicket &&
            ticketStateContext === "adding"
        ) {
            return {
                ...baseConfig,
                title: "Add Ticket Type" as const,
                position: "inline" as const,
            };
        }

        return baseConfig;
    }, [stepIndex, steps, isAddingTicket, ticketStateContext]);

    useEffect(() => {
        if (currentStepConfig?.title === "Ticket Details") {
            setTicketStateContext("creating");
        } else if (currentStepConfig?.title === "Add Ticket Type") {
            setTicketStateContext("adding");
        }
    }, [currentStepConfig?.title]);

    useEffect(() => {
        if (stepIndex === 1) {
            setIsActionDrawerOpen(true);
        }
    }, [stepIndex]);

    // Validate the current step
    const validateCurrentStep = useCallback(() => {
        const activeConfig = steps[stepIndex - 1];
        if (!activeConfig) return true;

        if (activeConfig.id === "recurrence") {
            if (!recurrence) return true;
            if (!recurrence.frequency) return false;
            if (
                recurrence.frequency === "WEEKLY" &&
                (!recurrence.daysOfWeek || recurrence.daysOfWeek.length === 0)
            ) {
                toast.error("Please select at least one day for weekly recurrence.");
                return false;
            }
            if (recurrence.endType === "UNTIL_DATE" && !recurrence.endDate) {
                toast.error("Please select an end date for recurrence.");
                return false;
            }
            if (
                recurrence.endType === "AFTER_OCCURRENCES" &&
                (!recurrence.occurrenceCount || recurrence.occurrenceCount <= 0)
            ) {
                toast.error("Please specify occurrence count.");
                return false;
            }
            return true;
        }

        if (activeConfig.id === "ticket") {
            const activeTicket =
                ticketing?.[currentTicketIndex] || ticketing?.[0];

            if (!activeTicket) return false;

            // Validate price: if paid ticket, price must be greater than 0
            const isPaidMode =
                activeTicket.priceType === "paid" ||
                (activeTicket.priceType !== "free" &&
                    (Number(ticketing?.[0]?.ticketPrice || 0) > 0 ||
                        ticketing?.[0]?.priceType === "paid"));

            if (isPaidMode && Number(activeTicket.ticketPrice || 0) <= 0) {
                toast.error(
                    "Ticket price must be greater than 0 for a paid ticket. Please enter a valid price or select Free.",
                );
                const priceInput = document.getElementById("ticket-price-input");
                if (priceInput) {
                    priceInput.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                    });
                    (priceInput as HTMLElement).focus();
                }
                return false;
            }

            if (!activeTicket.ticketType?.trim()) {
                toast.error("Please enter a ticket type name.");
                return false;
            }

            // Validate quantity: if limited/set number, quantity must be greater than 0
            if (
                activeTicket.quantityType === "limited" &&
                Number(activeTicket.signUpLimit || 0) <= 0
            ) {
                toast.error(
                    "Ticket quantity must be greater than 0 for a set number. Please enter a valid quantity or select Unlimited.",
                );
                const quantityInput = document.getElementById(
                    "ticket-quantity-input",
                );
                if (quantityInput) {
                    quantityInput.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                    });
                    (quantityInput as HTMLElement).focus();
                }
                return false;
            }

            if (!activeTicket.salesStartDate || !activeTicket.salesEndDate) {
                toast.error("Please enter both ticket sales start and end dates.");
                return false;
            }

            if (activeTicket.salesEndDate < activeTicket.salesStartDate) {
                toast.error("Sales end date cannot be before sales start date.");
                return false;
            }

            return true;
        }

        if (activeConfig.id === "preview") {
            const validTickets = (ticketing || []).filter(
                (t) => t.ticketType && t.salesStartDate && t.salesEndDate,
            );
            if (validTickets.length === 0) {
                toast.error("Please add at least one ticket.");
                return false;
            }
            return true;
        }

        return true;
    }, [stepIndex, steps, recurrence, ticketing, currentTicketIndex]);

    const handlePreviousStep = useCallback(() => {
        if (isFirstStep) {
            navigate({
                to: "/app/events/create",
                ...(draftId ? { search: { draftId } as any } : {}),
            });
            return;
        }

        if (currentStepConfig?.title === "Add Ticket Type") {
            setCurrentStepIndex(3);
            deleteTicketTier(currentTicketIndex);
            setTicketStateContext("creating");
        } else if (stepIndex === 4) {
            setCurrentStepIndex(3);
            setIsOptionsModalOpen(true);
        } else {
            previous();
        }
    }, [
        currentStepConfig?.title,
        stepIndex,
        setCurrentStepIndex,
        deleteTicketTier,
        currentTicketIndex,
        previous,
        isFirstStep,
        navigate,
        draftId,
    ]);

    const handleNextStep = useCallback(() => {
        if (isNavigatingRef.current) return;

        if (!validateCurrentStep()) return;

        pruneRedundantTickets();

        if (currentStepConfig?.id === "preview") {
            setIsOptionsModalOpen(true);
            return;
        }

        if (isLastStep) {
            const validTickets = (formState.ticketing || []).filter(
                (t) => t.ticketType && t.salesStartDate && t.salesEndDate,
            );
            if (validTickets.length === 0) {
                toast.info("Please add a ticket to continue.");
                setCurrentStepIndex(2);
                return;
            }
            syncDraftIfActive();
            navigate({
                to: "/app/events/create/pre-launch",
                ...(draftId ? { search: { draftId } as any } : {}),
            });
            return;
        }

        syncDraftIfActive();
        isNavigatingRef.current = true;
        if (currentStepConfig?.id === "ticket") {
            setCurrentStepIndex(3);
            setTicketStateContext("creating");
        } else {
            next();
        }

        setTimeout(() => {
            isNavigatingRef.current = false;
        }, 0);

        if (!currentStepConfig?.isCustomHeader) {
            setIsActionDrawerOpen(true);
        }
    }, [
        validateCurrentStep,
        isLastStep,
        navigate,
        next,
        pruneRedundantTickets,
        formState.ticketing,
        setCurrentStepIndex,
        currentStepConfig?.id,
        currentStepConfig?.isCustomHeader,
        syncDraftIfActive,
    ]);

    useEffect(() => {
        handlePreviousStepRef.current = handlePreviousStep;
    }, [handlePreviousStep]);

    useEffect(() => {
        handleNextStepRef.current = handleNextStep;
    }, [handleNextStep]);

    const handleFormSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            handleNextStep();
        },
        [handleNextStep],
    );

    const handleOptionCancellation = useCallback(() => {
        if (!currentStepConfig?.title) return;

        const updates: Partial<EventFormState> =
            {
                "Event Recurrence": { recurrence: undefined },
                "Ticket Details": {
                    currentTicketIndex: 0,
                    ticketing: undefined,
                },
                "Add Ticket Type": {
                    currentTicketIndex: 0,
                    ticketing: undefined,
                },
                "Fundraising Details": { fundRaiser: undefined },
                "Add Food Menu": { foodMenu: undefined },
                "Product": { products: [] },
                "Add headliner": { headliners: [] },
                "Ticket Details Preview": {},
                "Additional Options": {},
            }[currentStepConfig.title] ?? {};

        if (Object.keys(updates).length === 0) return;

        const newState = {
            ...formState,
            ...updates,

            isOnlineEvent: formState.isOnlineEvent,
        } as EventFormState;

        setFormState(newState);
    }, [currentStepConfig?.title, formState, setFormState]);

    const buttons = useMemo(
        () => ({
            submit: (
                <>
                    {stepIndex !== 2 && (
                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                        >
                            <span>Save & Continue</span>
                            <ArrowRightCircle
                                className="fill-white stroke-primary"
                                size={24}
                            />
                        </Button>
                    )}
                </>
            ),
            cancel: (
                <Button
                    onClick={() => setIsCancellationDrawerOpen(true)}
                    type="button"
                    size="lg"
                    className="w-full"
                    color="primary"
                    variant="secondary"
                >
                    Cancel
                </Button>
            ),
        }),
        [stepIndex],
    );

    const isTicketStep = currentStepConfig?.title?.includes("Ticket");
    const isCustomStep = Boolean(currentStepConfig?.isCustomHeader);
    const shouldShowDrawer =
        !isTicketStep &&
        !isCustomStep &&
        currentStepConfig?.id !== "donation" &&
        isActionDrawerOpen;

    if (currentStepConfig?.isCustomHeader) {
        return (
            <div className="w-full min-h-[calc(100vh-100px)] py-4">
                <DraftSaveIndicator
                    status={autoSaveStatus}
                    isSaving={updateDraftMutation.isPending}
                />
                {stepComponent}
                <EventOptionsModal
                    open={isOptionsModalOpen}
                    onOpenChange={setIsOptionsModalOpen}
                    onContinue={handleOptionsContinue}
                />
            </div>
        );
    }

    return (
        <Fragment>
            <DraftSaveIndicator
                status={autoSaveStatus}
                isSaving={updateDraftMutation.isPending}
            />
            <EventOptionsModal
                open={isOptionsModalOpen}
                onOpenChange={setIsOptionsModalOpen}
                onContinue={handleOptionsContinue}
            />
            <Header
                header={{
                    position: currentStepConfig?.position || "stacked",
                    title: currentStepConfig?.title || "",
                    subtitle: currentStepConfig?.description || "",
                }}
                previousRouteCallback={handlePreviousStep}
                addOns={{
                    content: currentStepConfig?.title ===
                        "Ticket Details Preview" && (
                            <div className="absolute top-[96px] left-[calc(100%-12px)] xs:left-[430px]">
                                <svg
                                    width="11"
                                    height="14"
                                    viewBox="0 0 11 14"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <rect
                                        x="3.32275"
                                        width="1.66146"
                                        height="13.2917"
                                        rx="0.830729"
                                        fill="#37137F"
                                    />
                                    <rect
                                        width="4.85657"
                                        height="1.52698"
                                        rx="0.763491"
                                        transform="matrix(0.68421 -0.729285 0.942293 0.33479 0 3.54199)"
                                        fill="#37137F"
                                    />
                                    <rect
                                        x="7.67725"
                                        y="13.2915"
                                        width="1.66146"
                                        height="13.2917"
                                        rx="0.830729"
                                        transform="rotate(-180 7.67725 13.2915)"
                                        fill="#37137F"
                                    />
                                    <rect
                                        width="4.85657"
                                        height="1.52698"
                                        rx="0.763491"
                                        transform="matrix(-0.684211 0.729285 -0.942293 -0.33479 11 9.74951)"
                                        fill="#37137F"
                                    />
                                </svg>
                            </div>
                        ),
                }}
            />
            <Form onSubmit={handleFormSubmit}>
                {stepComponent}
                <FormFooter>
                    <div className="flex items-center justify-between space-x-2.5">
                        {!isTicketStep && (
                            <CreateEventActionDrawer
                                trigger={buttons.cancel}
                                callback={{
                                    primary: () => {
                                        handleOptionCancellation();
                                        setIsCancellationDrawerOpen(false);
                                        handleNextStep();
                                    },
                                    secondary: () =>
                                        setIsCancellationDrawerOpen(false),
                                }}
                                open={isCancellationDrawerOpen}
                                setOpen={setIsCancellationDrawerOpen}
                                title="Are you sure you want to cancel?"
                            />
                        )}
                        <CreateEventActionDrawer
                            trigger={buttons.submit}
                            callback={{
                                primary: () => setIsActionDrawerOpen(false),
                                secondary: handleNextStep,
                            }}
                            open={shouldShowDrawer}
                            setOpen={setIsActionDrawerOpen}
                            title={currentStepConfig?.cta || ""}
                        />
                        {stepIndex === 2 && (
                            <Button
                                type="submit"
                                className="w-full"
                                size="lg"
                            >
                                <span>Save & Continue</span>
                                <ArrowRightCircle
                                    className="fill-white stroke-primary"
                                    size={24}
                                />
                            </Button>
                        )}
                    </div>
                </FormFooter>
            </Form>
        </Fragment>
    );
};

export default CreateEventOptions;
