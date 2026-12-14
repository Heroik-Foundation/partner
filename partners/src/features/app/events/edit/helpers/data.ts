import { Event } from "@/features/app/global/types";
import { safeExtractDate, safeGetTimeFromISO } from "./time";
import { getSafeCoordinate } from "./location";

export const getInitialEventState = (eventData: Event | null | undefined) => {
  if (!eventData) {
    return {
      absorbFees: false,
      name: "",
      description: "",
      address: "",
      longitude: 0,
      latitude: 0,
      category: { name: "", id: "", image: "" },
      subCategory: { name: "", id: "", image: "" },
      startDate: "",
      endDate: "",
      startTime: "",
      endTime: "",
      privacy: "",
      photo: undefined,
      eventId: "",
    };
  }

  const startTime = safeGetTimeFromISO(eventData?.endTime);
  const endTime = safeGetTimeFromISO(eventData?.eventEndDate);

  const startDate = safeExtractDate(eventData?.endTime);
  const endDate = safeExtractDate(eventData?.eventEndDate);

  const longitude = getSafeCoordinate(eventData?.loc?.coordinates, 0);
  const latitude = getSafeCoordinate(eventData?.loc?.coordinates, 1);

  const category = {
    name: eventData?.category?.name || "",
    id: eventData?.category?._id || "",
    image: eventData?.category?.image || "",
  };

  const subCategory = {
    name:
      eventData?.subcategory?.name ||
      eventData?.subCategory?.name ||
      "",
    id:
      eventData?.subcategory?._id ||
      eventData?.subCategory?._id ||
      "",
    image:
      eventData?.subcategory?.image ||
      eventData?.subCategory?.image ||
      "",
  };

  const isHybrid = Boolean(eventData.meetingLink && eventData.address);
  const isOnlineEvent = Boolean(eventData.meetingLink && !eventData.address);
  const eventType =
    eventData.eventType ||
    (isHybrid ? "hybrid" : isOnlineEvent ? "online" : "in-person");

  const locationData = {
    ...(eventData.meetingLink ? { meetingLink: eventData.meetingLink } : {}),
    ...(eventData.address
      ? {
          address: eventData.address,
          longitude,
          latitude,
        }
      : {}),
  };

  return {
    absorbFees: Boolean(eventData?.absorbFees),
    name: eventData?.name || "",
    description: eventData?.description || "",
    ...locationData,
    eventType,
    isOnlineEvent,

    category,
    subCategory,
    startDate,
    endDate,
    startTime,
    endTime,
    privacy: eventData?.privacy || "",
    photo: eventData?.photo || undefined,
    eventId: eventData?._id || "",
    isRefundable: eventData?.isRefundable || false,
  };
};
