import { Header } from "@/features/app/global/header";
import {
  Form,
  FormContent,
  FormField,
  FormFooter,
} from "@/features/auth/global/form";

import { Input } from "@/modules/ui/input";

import { Label } from "@/modules/ui/label";
import { Switch } from "@/modules/ui/switch";
import { Fragment } from "react/jsx-runtime";

import infoIcon from "./assets/info.svg";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useUpdateEventTicketTypeForm } from "./hooks/logic";
import { calculateFees, formatter } from "./helper/fees";
import { Button } from "@/modules/ui/button";
import {
  useEditEventTicketMutation,
  useAddPromoCodeMutation,
  useRemovePromoCodeMutation,
} from "./hooks/mutation";
import { InputWithPrefix, InputWithPrefixSuffix } from "@/features/app/global/form";
import { convertDateTimeInputToISOString } from "@/helpers/time";
import { cn } from "@/lib/utils";
import { useCurrencyStore } from "@/stores/currency";
import { useCurrencyQuoteQuery } from "@/features/app/global/hooks/query";
import { convertGbpTo } from "@/helpers/text";
import { CurrencySelect } from "@/modules/units/form/currency";
import { useUpdateEventMutation } from "../hooks/mutation";
import { useEffect, useState } from "react";
import MarkdownEditor from "@/modules/ui/markdown-editor";
import { DatePicker, formatDateToISO } from "@/modules/ui/date-picker";
import { TicketQuantitySelect } from "@/modules/units/form/ticket-quantity";
import { TicketPriceSelect } from "@/modules/units/form/ticket-price";

const EditTicketType = () => {
  const { id, ticketTypeId } = useParams({ strict: false });
  const navigate = useNavigate();

  const { currency } = useSearch({
    from: "/app/events/$id/edit/$ticketTypeId/",
  });

  const { getSymbolByValue, getStripeFee, selectedCurrency } =
    useCurrencyStore();
  const { data: currencyQuotes } = useCurrencyQuoteQuery();

  const currencySymbol = getSymbolByValue(currency) || "£";
  const equivalentHiroekFee = convertGbpTo(
    1.0,
    currency,
    currencyQuotes?.quotes,
  );

  const {
    formState,
    updateFormField,
    absorbFees,
    event,
  } = useUpdateEventTicketTypeForm({ id, ticketTypeId });

  const existingPromo = event?.promoCodes?.[0];
  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState<number>(0);

  useEffect(() => {
    if (existingPromo) {
      setPromoCode(existingPromo.code || "");
      setPromoDiscount(Number(existingPromo.discount || 0));
    }
  }, [existingPromo?.code, existingPromo?.discount]);

  const addPromoMutation = useAddPromoCodeMutation(String(id || ""));
  const removePromoMutation = useRemovePromoCodeMutation(String(id || ""));

  const handleSignUpLimitChange = (value: number) => {

    // When limited, ticket can't be zero
    const limitedValue = Math.max(1, value);
    updateFormField("signUpLimit", limitedValue);
  };

  const handleToggleUnlimited = (unlimited: boolean) => {
    if (unlimited) {
      updateFormField("signUpLimit", 0);
    } else {
      const newLimit =
        formState.signUpLimit && formState.signUpLimit > 0
          ? formState.signUpLimit
          : 1;
      updateFormField("signUpLimit", newLimit);
    }
  };

  const ticketPrice = Number(formState.ticketPrice);
  const feeBreakdown = calculateFees(
    ticketPrice,
    absorbFees,
    Number(equivalentHiroekFee),
  );

  const { mutate, isPending } = useEditEventTicketMutation({
    eventId: id || "",
    ticketTypeId: ticketTypeId || "",
    ...formState,
    ticketPrice: Math.abs(ticketPrice * 100),
    ticketType: formState.ticketType.toLowerCase(),
    ...(formState.salesEndDate !== null &&
      formState.salesStartDate !== null && {
      salesEndDate: convertDateTimeInputToISOString(
        String(formState.salesEndDate),
      ),
      salesStartDate: convertDateTimeInputToISOString(
        String(formState.salesStartDate),
      ),
    }),
  });

  const {
    mutate: updateEvent,
    isPending: isUpdatingEvent,
    isSuccess,
  } = useUpdateEventMutation({
    mode: "direct",
    eventId: String(id),
    updatedFields: { currency: selectedCurrency.value },
  });

  const hasCurrencyChanged = currency !== selectedCurrency.value;
  const isUpdatingFields =
    (hasCurrencyChanged ? isPending || isUpdatingEvent : isPending) ||
    addPromoMutation.isPending ||
    removePromoMutation.isPending;

  useEffect(() => {
    if (isSuccess)
      navigate({ to: "/app/events/$id", params: { id: String(id) } });
  }, [isSuccess]);

  return (
    <Fragment>
      <Header
        header={{
          position: "inline",
          title: "Edit Ticket Type",
        }}
      />

      <Form>
        <FormContent>
          <FormField>
            <Label>Update Currency</Label>
            <CurrencySelect
              classNames={{
                trigger: "w-full h-12 border-primary/50",
              }}
              initialCurrency={currency}
            />
          </FormField>

          <FormField>
            <TicketPriceSelect
              value={formState.ticketPrice}
              currencySymbol={currencySymbol}
              returnType="string"
              onChange={(value) => {
                updateFormField("ticketPrice", String(value));
              }}
            />
          </FormField>

          {ticketPrice > 0 && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 w-full">
                <FormField>
                  <Label>Enter Promo Code</Label>
                  <InputWithPrefixSuffix
                    value={promoCode}
                    onChange={({ target }) => setPromoCode(target.value)}
                    placeholder="HSIK3XXX"
                  />
                </FormField>
                <FormField>
                  <Label>Promo Discount</Label>
                  <InputWithPrefix
                    suffixItem={
                      <span className="font-bold text-primary/50">%</span>
                    }
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={promoDiscount ? String(promoDiscount) : ""}
                    onChange={({ target }) => {
                      if (target.value === "") {
                        setPromoDiscount(0);
                        return;
                      }
                      const numericValue = target.value.replace(/[^0-9]/g, "");
                      let num = Number(numericValue);
                      if (num > 100) num = 100;
                      setPromoDiscount(num);
                    }}
                  />
                </FormField>
              </div>

              <div className="w-full px-3 py-4 bg-primary/10 rounded-xl text-primary space-y-4">
              <div className="flex items-end justify-end w-full">
                <img src={infoIcon} alt="" className="w-fit" />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">Ticket Price</span>
                <span className="font-black text-primary">
                  {currencySymbol}
                  {formatter.format(ticketPrice)}
                </span>
              </div>
              <hr className="w-full border-primary/30" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Hiroek Fee:</span>
                <span className="font-black text-primary">
                  {Math.abs(ticketPrice || 0) > 0
                    ? `${currencySymbol}${Number(equivalentHiroekFee || 0).toFixed(2)}`
                    : `${currencySymbol}0`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  Payment Processing Fee:
                </span>
                <span className="font-black text-primary">
                  {ticketPrice > 0
                    ? getStripeFee(currency)
                    : `${currencySymbol}0`}
                </span>
              </div>
              <hr className="w-full border-primary/30" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Buyers Pay:</span>
                <span className="font-black text-primary">
                  {currencySymbol}
                  {formatter.format(feeBreakdown.buyersPay)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">You Receive:</span>
                <span className="font-black text-primary">
                  {currencySymbol}
                  {formatter.format(feeBreakdown.youReceive)}
                </span>
              </div>
              <hr className="w-full border-primary/30" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  Do you want to absorb all the fees?
                </span>
                <Switch checked={absorbFees} disabled />
              </div>
            </div>
            </>
          )}

          <FormField>
            <Label>Ticket Type Name</Label>

            <Input
              value={formState.ticketType}
              onChange={({ target }) => {
                updateFormField("ticketType", String(target.value));
              }}
            />

            <ul className="flex items-center justify-between">
              {["Standard", "Silver", "Gold", "Platinum"].map(
                (option, index) => {
                  return (
                    <li
                      className={cn(
                        "px-4 py-2 text-xs font-bold bg-primary text-white rounded-full cursor-pointer transition-all",
                        formState.ticketType === option &&
                        "text-primary bg-primary/10 border border-primary",
                      )}
                      key={index}
                      onClick={() => {
                        updateFormField("ticketType", option);
                      }}
                    >
                      {option}
                    </li>
                  );
                },
              )}
            </ul>
          </FormField>

          <FormField>
            <Label>Ticket Details</Label>
            <MarkdownEditor
              value={formState.ticketDetails || ""}
              onChange={(markdownContent: string) => {
                updateFormField("ticketDetails", markdownContent);
              }}
            />
          </FormField>

          <FormField>
            <TicketQuantitySelect
              value={formState.signUpLimit ?? 1}
              onChange={(newLimit) => {
                if (newLimit === 0) {
                  handleToggleUnlimited(true);
                } else {
                  handleSignUpLimitChange(newLimit);
                }
              }}
            />
          </FormField>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField>
              <Label>Sale Starts</Label>
              <DatePicker
                required
                value={formState.salesStartDate || ""}
                onChange={(date) => {
                  updateFormField("salesStartDate", date);
                  if (
                    !formState.salesEndDate ||
                    formState.salesEndDate < date
                  ) {
                    updateFormField("salesEndDate", date);
                  }
                }}
                minDate={formatDateToISO(new Date())}
                placeholder="Select sale start date"
              />
            </FormField>

            <FormField>
              <Label>Sale Ends</Label>
              <DatePicker
                required
                value={formState.salesEndDate || ""}
                onChange={(date) => {
                  updateFormField("salesEndDate", date);
                }}
                minDate={
                  formState.salesStartDate
                    ? String(formState.salesStartDate)
                    : formatDateToISO(new Date())
                }
                placeholder="Select sale end date"
              />
            </FormField>
          </div>
        </FormContent>
        <FormFooter>
          <Button
            onClick={async () => {
              mutate();

              if (currency !== selectedCurrency.value) {
                updateEvent();
              }

              const trimmedCode = promoCode.trim();
              const prevCode = existingPromo?.code?.trim() || "";
              const prevDiscount = Number(existingPromo?.discount || 0);

              if (trimmedCode && promoDiscount > 0) {
                if (trimmedCode !== prevCode || promoDiscount !== prevDiscount) {
                  if (prevCode && prevCode !== trimmedCode) {
                    await removePromoMutation.mutateAsync(prevCode);
                  }
                  await addPromoMutation.mutateAsync({
                    code: trimmedCode,
                    discount: promoDiscount,
                  });
                }
              } else if (!trimmedCode && prevCode) {
                await removePromoMutation.mutateAsync(prevCode);
              }
            }}
            isPending={isUpdatingFields}
            className="w-full"
            disabled={
              formState.salesStartDate === null ||
              formState.salesEndDate === null
            }
            size={"lg"}
            type="button"
          >
            Update Ticket
          </Button>
        </FormFooter>
      </Form>
    </Fragment>
  );
};

export default EditTicketType;
