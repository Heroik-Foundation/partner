import { useEventFormStore, HeadlinerState } from "@/features/app/global/hooks/logic";
import { convertDateTimeInputToISOString, formatISODate } from "@/helpers/time";
import { decimalFormatter } from "@/helpers/text";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useCallback, useState } from "react";
import { Publish } from "./modules/publish";
import { useAutoSaveEventDraft } from "../../hooks/drafts";
import { DraftSaveIndicator } from "../../modules/draft-save-indicator";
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
    Globe,
    Edit3,
    Video,
} from "lucide-react";
import { ActionDialog } from "@/modules/units/page/action";
import { Button } from "@/modules/ui/button";
import { extractMeetingLink } from "@/helpers/text";
import { cn } from "@/lib/utils";
import { MarkdownPreview } from "@/modules/ui/markdown-preview";

export const PreLaunch = () => {
    const { selectedCurrency } = useCurrencyStore();
    const { formState, updateForm } = useEventFormStore();
    const { status: autoSaveStatus } = useAutoSaveEventDraft();
    const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>({});

    const navigate = useNavigate();
    const search = useSearch({ strict: false }) as { draftId?: string };
    const draftId = search?.draftId;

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
        () => tickets.reduce((sum, ticket) => sum + (Number(ticket.signUpLimit) || 0), 0),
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

    const hasValidatedRef = useState(() => ({ done: false }))[0];

    useEffect(() => {
        if (hasValidatedRef.done) return;
        hasValidatedRef.done = true;
        validatePreLaunchProps();
    }, [validatePreLaunchProps, hasValidatedRef]);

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

    const isHybrid = Boolean(formState.address && formState.meetingLink);

    return (
        <div className="min-h-screen pb-36 bg-zinc-50/40">
            <DraftSaveIndicator status={autoSaveStatus} />
            {/* Hero Image Card + Event Details Card (Matches Event Detail Page) */}
            <div className="w-[92%] max-w-lg mx-auto pt-4 space-y-4">
                {/* Rounded Event Image Card with Floating Controls */}
                <div className="relative w-full h-56 sm:h-68 md:h-72 rounded-2xl overflow-hidden bg-zinc-900 shadow-sm">
                    <img
                        src={thumbnailUrl || "/image/input-preview.jpg"}
                        alt={formState.name}
                        className="w-full h-full object-cover"
                    />

                    {/* Floating Top Bar: Back Button & Edit Button */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-20">
                        <button
                            type="button"
                            onClick={() => {
                                if (formState.eventType === "waitlist") {
                                    navigate({
                                        to: "/app/events/create",
                                        ...(draftId ? { search: { draftId } as any } : {}),
                                    });
                                    return;
                                }
                                navigate({
                                    to: "/app/events/create/options",
                                    search: {
                                        step: 99,
                                        ...(draftId ? { draftId } : {}),
                                    } as any,
                                });
                            }}
                            className="w-9 h-9 rounded-xl bg-white text-primary shadow-md flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
                            title="Back"
                        >
                            <ChevronLeft size={20} strokeWidth={2.5} />
                        </button>

                        <Link
                            to="/app/events/create"
                            {...(draftId ? { search: { draftId } as any } : {})}
                            className="h-9 px-3.5 rounded-xl bg-white text-primary font-extrabold text-xs sm:text-sm shadow-md inline-flex items-center gap-1.5 hover:bg-white/95 active:scale-95 transition-all"
                            title="Edit event details"
                        >
                            <Edit3 size={14} strokeWidth={2.25} />
                            <span>Edit Details</span>
                        </Link>
                    </div>
                </div>

                {/* Event Details Card below the image */}
                <div className="w-full bg-white text-primary rounded-2xl p-5 shadow-sm border border-zinc-100 space-y-3">
                    <h1 className="font-extrabold text-base sm:text-lg first-letter:uppercase leading-tight">
                        {formState.name}
                    </h1>

                    {isHybrid ? (
                        <div className="space-y-2">
                            <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-primary">
                                <MapPin
                                    size={16}
                                    className="fill-primary stroke-white shrink-0 mt-0.5"
                                />
                                <span className="leading-snug">{formState.address}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary">
                                    <Globe size={16} className="stroke-primary shrink-0" />
                                    <span>Online</span>
                                </div>
                                <ActionDialog
                                    title="Meeting Details"
                                    description={`${formState.meetingLink}`}
                                    trigger={
                                        <Button size="sm" variant="accent" className="w-fit shrink-0">
                                            <Video size={14} /> View Details
                                        </Button>
                                    }
                                    callback={{
                                        fn: () => {
                                            const safeUrl = extractMeetingLink(formState.meetingLink || "");
                                            window.open(safeUrl, "_blank", "noopener,noreferrer");
                                        },
                                        title: "Open Link",
                                    }}
                                />
                            </div>
                        </div>
                    ) : (
                        <div
                            className={cn(
                                formState.meetingLink && "flex items-center justify-between gap-2",
                            )}
                        >
                            <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-primary">
                                <MapPin
                                    size={16}
                                    className="fill-primary stroke-white shrink-0 mt-0.5"
                                />
                                <span className="leading-snug">
                                    {formState.meetingLink
                                        ? "Online"
                                        : formState.address
                                            ? formState.address
                                            : "Location TBD"}
                                </span>
                            </div>

                            {formState.meetingLink && (
                                <ActionDialog
                                    title="Meeting Details"
                                    description={`${formState.meetingLink}`}
                                    trigger={
                                        <Button size="sm" variant="accent" className="w-fit shrink-0">
                                            <Video size={14} /> View Details
                                        </Button>
                                    }
                                    callback={{
                                        fn: () => {
                                            const safeUrl = extractMeetingLink(formState.meetingLink || "");
                                            window.open(safeUrl, "_blank", "noopener,noreferrer");
                                        },
                                        title: "Open Link",
                                    }}
                                />
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-primary">
                        <div className="flex items-center gap-1.5">
                            <Calendar
                                size={16}
                                className="fill-primary stroke-white shrink-0"
                            />
                            <span>{relativeDate || "TBD"}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock size={16} className="fill-primary stroke-white shrink-0" />
                            <span>{relativeTime || "TBD"}</span>
                        </div>
                    </div>

                    {formState.eventType !== "waitlist" && (
                        <div className="pt-1 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold text-primary">
                            <Ticket size={16} className="fill-primary stroke-white shrink-0" />
                            <span>
                                {Number(totalTickets) > 0
                                    ? `${Number(totalTickets)} Tickets Available`
                                    : "Tickets Available"}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Content Sections */}
            <div className="w-[92%] max-w-lg mx-auto space-y-6 mt-6">
                {/* About Event Badge & Description (Matches Event Detail Page) */}
                <div className="space-y-2.5 text-center px-2">
                    <div className="flex items-center justify-center">
                        <h5 className="text-xs px-3.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex">
                            About Event
                        </h5>
                    </div>
                    <MarkdownPreview
                        content={formState.description || ""}
                        className="text-center text-xs sm:text-sm font-semibold text-primary leading-relaxed max-w-md mx-auto"
                    />
                </div>

                {/* Charity Partners Badge & Button (Untouched design + modal edit) */}
                {(formState.eventType !== "waitlist" && charityPartners.length > 0) && (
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

                {/* Lineup Section (Matches Event Detail Page, clickable to view/edit) */}
                {formState.headliners && formState.headliners.length > 0 && (
                    <div className="space-y-2.5 w-full">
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
                                                e.preventDefault();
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
                                        <span className="font-extrabold text-sm text-primary flex-1 truncate">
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

                {/* Tickets Available Section (Matches Event Detail Page + Edit link) */}
                {tickets.length > 0 && (
                    <div className="flex flex-col items-center justify-center space-y-5 w-full">
                        <h5 className="text-sm px-2.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex w-fit">
                            Tickets Available
                        </h5>

                        <ul className="w-full space-y-3">
                            {tickets.map((ticket, idx) => {


                                const isExpanded = Boolean(expandedMap[idx]);
                                const trimmedDetails = ticket?.ticketDetails?.trim() || "";
                                const isLongDetails = trimmedDetails.length > 100;
                                return (
                                    <li
                                        key={idx}
                                        className="text-primary bg-white flex flex-col space-y-3 w-full p-4 shadow rounded-lg"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-2">
                                                <h5 className="first-letter:uppercase text-xs font-semibold">
                                                    {ticket.ticketType} Tickets
                                                </h5>
                                                <h2 className="font-extrabold text-base">
                                                    {selectedCurrency.symbol}
                                                    {decimalFormatter.format(ticket.ticketPrice)}{" "}
                                                    <span className="text-xs font-semibold">
                                                        {ticket.signUpLimit > 0
                                                            ? `${ticket.signUpLimit} Tickets Available`
                                                            : "Per Ticket"}
                                                    </span>
                                                </h2>
                                                {ticket.salesEndDate && (
                                                    <span className="text-xs font-semibold block">
                                                        Sales End On{" "}
                                                        {formatISODate(ticket.salesEndDate).date}
                                                    </span>
                                                )}
                                            </div>

                                            <Link
                                                to="/app/events/create/options"
                                                className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors shrink-0"
                                                title="Edit tickets"
                                            >
                                                <Edit3 size={18} />
                                            </Link>
                                        </div>

                                        {/* {ticket.ticketDetails && (
                                            <div className="text-xs sm:text-sm font-medium">
                                                <MarkdownPreview content={ticket.ticketDetails} />
                                            </div>
                                        )} */}

                                        {trimmedDetails && (
                                            <div className="text-xs sm:text-sm font-medium text-zinc-700 leading-relaxed border-t border-zinc-100">
                                                <div className={isLongDetails && !isExpanded ? "line-clamp-3" : ""}>
                                                    <MarkdownPreview content={trimmedDetails} />
                                                </div>
                                                {isLongDetails && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedMap((prev) => ({
                                                                ...prev,
                                                                [idx]: !prev[idx],
                                                            }))
                                                        }
                                                        className="mt-1 text-xs font-bold text-accent hover:underline cursor-pointer"
                                                    >
                                                        {isExpanded ? "View less" : "View more"}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                )}

                {/* Products section (Untouched design) */}
                {formState.products && formState.products.length > 0 && (
                    <div className="w-full space-y-2">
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

                {/* Food Menu section (Untouched design) */}
                {formState.foodMenu?.enabled &&
                    formState.foodMenu.categories &&
                    formState.foodMenu.categories.length > 0 && (
                        <div className="w-full space-y-2">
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

            {/* Headliner Detail & Edit Modal */}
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
