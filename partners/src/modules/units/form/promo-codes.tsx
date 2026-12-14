import React from "react";
import { PlusCircle, Trash2 } from "lucide-react";
import { InputWithPrefixSuffix } from "@/features/app/global/form";
import type { PromoCodeState } from "@/features/app/global/hooks/logic";

interface PromoCodesFieldProps {
  value?: PromoCodeState[];
  onChange: (promoCodes: PromoCodeState[]) => void;
}

export const PromoCodesField: React.FC<PromoCodesFieldProps> = ({
  value,
  onChange,
}) => {
  const rows: PromoCodeState[] =
    value && value.length > 0 ? value : [{ code: "", discount: 0 }];

  const handleUpdate = (
    index: number,
    patch: Partial<PromoCodeState>,
  ) => {
    const next = rows.map((row, idx) =>
      idx === index ? { ...row, ...patch } : row,
    );
    onChange(next);
  };

  const handleAddRow = () => {
    onChange([...rows, { code: "", discount: 0 }]);
  };

  const handleRemoveRow = (index: number) => {
    const next = rows.filter((_, idx) => idx !== index);
    onChange(next.length > 0 ? next : [{ code: "", discount: 0 }]);
  };

  console.log(rows);


  return (
    <div className="space-y-2.5 w-full">
      {rows.map((row, index) => (
        <div
          key={index}
          className="flex lg:flex-row flex-col items-center gap-1.5 sm:gap-2.5 w-full"
        >
          {/* Promo Code */}
          <div className="flex-1 w-full min-w-0">
            <InputWithPrefixSuffix
              required={
                row.discount !== undefined &&
                String(row.discount) !== "" &&
                String(row.discount) !== "0"
              }
              className="text-xs sm:text-sm"
              prefixItemClassName="left-1.5 sm:left-2.5"
              prefixItem={
                <div className="bg-primary py-1.5 px-2 sm:px-2.5 rounded-md">
                  <span className="text-white text-[10px] sm:text-xs font-extrabold whitespace-nowrap">
                    Enter Promo code
                  </span>
                </div>
              }
              value={row.code || ""}
              onChange={({ target }) => {
                handleUpdate(index, { code: target.value });
              }}
              placeholder="HSIK3XXX"
            />
          </div>

          {/* Promo Discount */}
          <div className="flex-1 w-full lg:mt-0 mt-2 min-w-0">
            <InputWithPrefixSuffix
              required={row.code !== undefined && row.code.trim() !== ""}
              className="text-xs sm:text-sm"
              prefixItemClassName="left-1.5 sm:left-2.5"
              suffixItemClassName="right-2.5"
              prefixItem={
                <div className="bg-primary py-1.5 px-2 sm:px-2.5 rounded-md">
                  <span className="text-white text-[10px] sm:text-xs font-extrabold whitespace-nowrap">
                    Promo Discount
                  </span>
                </div>
              }
              suffixItem={
                <span className="font-bold text-xs sm:text-sm text-primary/50">
                  %
                </span>
              }
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={3}
              value={row.discount ? String(row.discount) : ""}
              onChange={({ target }) => {
                if (target.value === "") {
                  handleUpdate(index, { discount: 0 });
                  return;
                }
                const numericValue = target.value.replace(/[^0-9]/g, "");
                let num = Number(numericValue);
                if (num > 100) {
                  num = 100;
                }
                handleUpdate(index, { discount: num });
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "e" ||
                  e.key === "E" ||
                  e.key === "-" ||
                  e.key === "+" ||
                  e.key === "."
                ) {
                  e.preventDefault();
                }
              }}
            />
          </div>

          {/* Add (+) on first row, Delete (Trash) on subsequent rows */}
          {index === 0 ? (
            <button
              type="button"
              onClick={handleAddRow}
              className="shrink-0 p-1 text-primary hover:opacity-80 active:scale-95 transition-all cursor-pointer"
              title="Add another promo code"
              aria-label="Add another promo code"
            >
              <PlusCircle size={20} strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleRemoveRow(index)}
              className="shrink-0 p-1 text-rose-500 hover:opacity-80 active:scale-95 transition-all cursor-pointer"
              title="Remove promo code"
              aria-label="Remove promo code"
            >
              <Trash2 size={19} strokeWidth={2} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
