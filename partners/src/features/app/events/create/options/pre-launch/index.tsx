import { useEventFormStore, HeadlinerState } from "@/features/app/global/hooks/logic";
import { convertDateTimeInputToISOString, formatISODate } from "@/helpers/time";
import { decimalFormatter } from "@/helpers/text";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useCallback, useState } from "react";
import { Publish } from "./modules/publish";
import { HeadlinerModal } from "./modules/headliner-modal";
import { CharityPartnerModal } from "./modules/charity-partner-modal";
import { toast } from "sonner";
import { useCurrencyStore } from "@/stores/currency";
import {
    MapPin,
    Calendar,
    Clock,
    Ticket,
    ChevronLeft,
    ChevronRight,
    Eye,
    Plus,
} from "lucide-react";

export const PreLaunch = () => {
    const { selectedCurrency } = useCurrencyStore();
    const { formState, updateForm } = useEventFormStore();

    const navigate = useNavigate();

    // State for viewing/editing a headliner in the modal
    const [selectedHeadlinerIndex, setSelectedHeadlinerIndex] = useState<number | null>(
        null,
    );
    const [isCharityModalOpen, setIsCharityModalOpen] = useState(false);

    const tickets = useMemo(
        () => formState.ticketing || [],
        [formState.ticketing],
    );

    const totalTickets = useMemo(
        () => tickets.reduce((sum, ticket) => sum + (ticket.signUpLimit || 0), 0),
        [tickets],
    );

    const thumbnailUrl = useMemo(() => {
        if (!formState.photo) return "";
        if (typeof formState.photo === "string") return formState.photo;
        if (
            typeof formState.photo === "object" &&
            formState.photo !== null &&
            formState.photo instanceof Blob
        ) {
            return URL.createObjectURL(formState.photo);
        }
        return "";
    }, [formState.photo]);

    const eventDate = useMemo(
        () =>
            convertDateTimeInputToISOString(
                formState.startDate,
                formState.startTime,
            ),
        [formState.startDate, formState.startTime],
    );

    const { date: relativeDate, time: relativeTime } = useMemo(
        () => formatISODate(eventDate),
        [eventDate],
    );

    const validatePreLaunchProps = useCallback(() => {
        const {
            endDate,
            startDate,
            name,
            description,
            eventType,
            isOnlineEvent,
            meetingLink,
            address,
            ticketing,
        } = formState;

        const resolvedType =
            eventType || (isOnlineEvent ? "online" : "in-person");

        const isMissingLocation =
            resolvedType === "online"
                ? !meetingLink?.trim()
                : resolvedType === "hybrid"
                  ? !address?.trim() || !meetingLink?.trim()
                  : !address?.trim();

        const hasMissingRequired =
            !name?.trim() ||
            !description?.trim() ||
            !startDate ||
            !endDate ||
            isMissingLocation;

        const validTickets = (ticketing || []).filter(
            (t) => t.ticketType && t.salesStartDate && t.salesEndDate,
        );

        const requiresTickets = resolvedType !== "waitlist";

        if (hasMissingRequired || (requiresTickets && validTickets.length === 0)) {
            toast.info("Please complete required event details before continuing.", {
                id: "pre-launch-invalid-details-info",
            });
            navigate({ to: "/app/events/create" });
        }
    }, [formState, navigate]);

    useEffect(() => {
        validatePreLaunchProps();
    }, [validatePreLaunchProps]);

    const handleSaveHeadliner = (index: number, updated: HeadlinerState) => {
        const list = [...(formState.headliners || [])];
        list[index] = updated;
        updateForm("headliners", list);
    };

    const handleDeleteHeadliner = (index: number) => {
        const list = (formState.headliners || []).filter((_, i) => i !== index);
        updateForm("headliners", list);
    };

    const handleSaveCharityPartners = (updatedPartners: string[]) => {
        if (updatedPartners.length === 0) {
            updateForm("fundRaiser", undefined);
        } else {
            updateForm("fundRaiser", {
                ...(formState.fundRaiser || {}),
                recipientCharities: updatedPartners,
            });
        }
    };

    const charityPartners = (formState.fundRaiser?.recipientCharities || []).filter(
        (org) => org.trim().length > 0,
    );

    return (
        <div className="min-h-screen pb-36 bg-zinc-50/50">
            {/* Top Banner Image with Floating Back Button (Matches Image 1) */}
            <div className="relative w-full h-80 sm:h-96 rounded-b-3xl overflow-hidden bg-zinc-900 shadow-sm">
                <img
                    src={thumbnailUrl || "/image/input-preview.jpg"}
                    alt={formState.name}
                    className="w-full h-full object-cover"
                />
                {/* Floating Back Button on top left */}
                <button
                    type="button"
                    onClick={() => {
                        if (formState.eventType === "waitlist") {
                            navigate({ to: "/app/events/create" });
                            return;
                        }
                        navigate({
                            to: "/app/events/create/options",
                            search: { step: 4 },
                        });
                    }}
                    className="absolute top-6 left-6 w-10 h-10 rounded-xl bg-white text-primary shadow-md flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all z-20 cursor-pointer"
                    title="Back"
                >
                    <ChevronLeft size={22} strokeWidth={2.5} />
                </button>
            </div>

            {/* Overlapping Floating Event Card (Matches Image 1) */}
            <div className="relative z-10 -mt-16 mx-auto w-[92%] max-w-lg bg-white rounded-3xl p-5 shadow-xl border border-zinc-100 space-y-3">
                <h2 className="text-base sm:text-lg font-extrabold text-primary leading-tight">
                    {formState.name}
                </h2>

                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                    <MapPin size={16} className="text-primary shrink-0" />
                    <span className="truncate">
                        {formState.eventType === "hybrid"
                            ? `${formState.address || "Location TBD"} • Online`
                            : formState.meetingLink
                              ? "Online Event"
                              : formState.address || "Location TBD"}
                    </span>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                    <div className="flex items-center gap-1.5">
                        <Calendar size={15} className="text-primary shrink-0" />
                        <span>{relativeDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Clock size={15} className="text-primary shrink-0" />
                        <span>{relativeTime}</span>
                    </div>
                </div>

                {formState.eventType !== "waitlist" && (
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-center gap-2 text-xs font-extrabold text-primary">
                        <Ticket size={16} className="text-primary shrink-0" />
                        <span>
                            {totalTickets > 0
                                ? `${totalTickets} Tickets Available`
                                : "Tickets Available"}
                        </span>
                    </div>
                )}
            </div>

            {/* Content Sections */}
            <div className="space-y-6 mt-6">
                {/* About Event Badge & Description (Matches Image 1) */}
                <div className="flex flex-col items-center text-center space-y-2 px-4">
                    <span className="px-3.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-extrabold inline-block">
                        About Event
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-primary leading-relaxed text-center px-4 max-w-md mx-auto whitespace-pre-line">
                        {formState.description}
                    </p>
                </div>

                {/* Charity Partners Badge & Button */}
                {formState.eventType !== "waitlist" && (
                    <div className="flex flex-col items-center text-center space-y-2.5 px-4">
                        <span className="px-3.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-extrabold inline-block">
                            Charity Partner (s)
                        </span>
                        {charityPartners.length > 0 ? (
                            <button
                                type="button"
                                onClick={() => setIsCharityModalOpen(true)}
                                className="bg-primary text-white rounded-full px-6 py-3.5 text-xs font-bold inline-flex items-center gap-2 shadow-xs hover:bg-primary/95 active:scale-98 transition-all cursor-pointer"
                            >
                                <span>View Charity Partners</span>
                                <Eye size={16} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsCharityModalOpen(true)}
                                className="bg-primary/10 text-primary rounded-full px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary/15 active:scale-98 transition-all cursor-pointer"
                            >
                                <Plus size={14} strokeWidth={2.5} />
                                <span>Add Charity Partner</span>
                            </button>
                        )}
                    </div>
                )}

                {/* Lineup Section (Matches Image 1) */}
                {formState.headliners && formState.headliners.length > 0 && (
                    <div className="w-[92%] max-w-lg mx-auto space-y-2.5">
                        <h3 className="text-base font-extrabold text-primary px-1">
                            Lineup
                        </h3>
                        <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100 shadow-xs overflow-hidden">
                            {formState.headliners.map((headliner, idx) => {
                                const hPhotoUrl =
                                    headliner.image instanceof Blob
                                        ? URL.createObjectURL(headliner.image)
                                        : typeof headliner.image === "string" && headliner.image
                                            ? headliner.image
                                            : "/image/input-preview.jpg";

                                return (
                                    <div
                                        key={idx}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => setSelectedHeadlinerIndex(idx)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                setSelectedHeadlinerIndex(idx);
                                            }
                                        }}
                                        className="p-3.5 flex items-center gap-3.5 hover:bg-zinc-50 active:bg-zinc-100 transition-colors cursor-pointer select-none"
                                    >
                                        <img
                                            src={hPhotoUrl}
                                            alt={headliner.name}
                                            className="w-12 h-12 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                                        />
                                        <span className="font-extrabold text-sm text-primary flex-1">
                                            {headliner.name}
                                        </span>
                                        <ChevronRight
                                            size={18}
                                            className="text-primary shrink-0 stroke-[2.5]"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Tickets Available Section (Matches Image 1) */}
                {tickets.length > 0 && (
                    <div className="w-[92%] max-w-lg mx-auto space-y-2">
                        <span className="px-3.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-extrabold inline-block">
                            Tickets Available
                        </span>
                        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-3 divide-y divide-zinc-100">
                            {tickets.map((ticket, idx) => (
                                <div key={idx} className={idx > 0 ? "pt-3 space-y-0.5" : "space-y-0.5"}>
                                    <h4 className="text-xs font-bold text-primary">
                                        {ticket.ticketType} Ticket
                                    </h4>
                                    <p className="text-base font-extrabold text-primary">
                                        {selectedCurrency.symbol}
                                        {decimalFormatter.format(ticket.ticketPrice)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Products section (if any) */}
                {formState.products && formState.products.length > 0 && (
                    <div className="w-[92%] max-w-lg mx-auto space-y-2">
                        <span className="px-3.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-extrabold inline-block">
                            Products
                        </span>
                        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-3 divide-y divide-zinc-100">
                            {formState.products.map((prod, idx) => (
                                <div key={idx} className={idx > 0 ? "pt-3 space-y-1" : "space-y-1"}>
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-bold text-zinc-900">
                                            {prod.title}
                                        </h4>
                                        <span className="text-sm font-extrabold text-primary">
                                            {selectedCurrency.symbol}
                                            {decimalFormatter.format(prod.price)}
                                        </span>
                                    </div>
                                    {prod.description && (
                                        <p className="text-xs text-zinc-500 line-clamp-2">
                                            {prod.description}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Food Menu section (if any) */}
                {formState.foodMenu?.enabled &&
                    formState.foodMenu.categories &&
                    formState.foodMenu.categories.length > 0 && (
                        <div className="w-[92%] max-w-lg mx-auto space-y-2">
                            <span className="px-3.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-extrabold inline-block">
                                Food Menu
                            </span>
                            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs space-y-3 divide-y divide-zinc-100">
                                {formState.foodMenu.categories.map((cat, idx) => (
                                    <div key={idx} className={idx > 0 ? "pt-3 space-y-1" : "space-y-1"}>
                                        <h4 className="text-sm font-bold text-primary">
                                            {cat.title}
                                        </h4>
                                        <ul className="list-disc list-inside text-xs text-zinc-600 space-y-0.5">
                                            {cat.options.map((opt, oIdx) => (
                                                <li key={oIdx}>{opt.name}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
            </div>

            {/* Headliner Detail & Edit Modal (Matches Image 2) */}
            <HeadlinerModal
                open={selectedHeadlinerIndex !== null}
                onClose={() => setSelectedHeadlinerIndex(null)}
                headlinerIndex={selectedHeadlinerIndex}
                headliner={
                    selectedHeadlinerIndex !== null
                        ? formState.headliners?.[selectedHeadlinerIndex] ?? null
                        : null
                }
                onSave={handleSaveHeadliner}
                onDelete={handleDeleteHeadliner}
            />

            {/* Charity Partner View & Edit Modal */}
            <CharityPartnerModal
                open={isCharityModalOpen}
                onClose={() => setIsCharityModalOpen(false)}
                partners={charityPartners}
                onSave={handleSaveCharityPartners}
            />

            {/* Launch Event floating button */}
            <Publish />
        </div>
    );
};
