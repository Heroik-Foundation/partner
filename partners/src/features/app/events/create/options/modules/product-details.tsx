import React, { useState } from "react";
import { ChevronLeft, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  useEventFormStore,
  ProductState,
} from "@/features/app/global/hooks/logic";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";
import { useCurrencyStore } from "@/stores/currency";
import { sanitizeNumericInput } from "@/helpers/input";

interface ProductDetailsProps {
  onBack: () => void;
  onSubmit: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  onBack,
  onSubmit,
}) => {
  const { formState, updateForm } = useEventFormStore();
  const { selectedCurrency } = useCurrencyStore();

  const [products, setProducts] = useState<ProductState[]>(() => {
    return formState.products && formState.products.length > 0
      ? formState.products
      : [];
  });

  // Current product form state
  const [photo, setPhoto] = useState<File | string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const saveCurrentProduct = (showToast = true): ProductState[] => {
    const validTitle = title.trim();
    const numPrice = Number(price);

    if (!validTitle && !price && !description.trim() && !photo) {
      return products;
    }

    if (!validTitle) {
      if (showToast) toast.error("Please enter a product title");
      return products;
    }

    if (!price || numPrice <= 0) {
      if (showToast) toast.error("Please enter a valid price for the product");
      return products;
    }

    const newProduct: ProductState = {
      title: validTitle,
      price: numPrice,
      description: description.trim(),
      ...(photo ? { image: photo } : {}),
    };

    const updated = [...products, newProduct];
    setProducts(updated);
    updateForm("products", updated);

    return updated;
  };

  const handleAddNewProduct = () => {
    const updated = saveCurrentProduct(true);
    if (updated.length > products.length) {
      setTitle("");
      setPrice("");
      setDescription("");
      setPhoto(undefined);
      toast.success("Product saved. You can add another one!");
    }
  };

  const handleDeleteProduct = (index: number) => {
    const updated = products.filter((_, i) => i !== index);
    setProducts(updated);
    updateForm("products", updated);
    toast.info("Product removed");
  };

  const handlePriceChange = (val: string) => {
    const cleaned = sanitizeNumericInput(val);
    setPrice(cleaned);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalProducts = products;
    if (title.trim() || price || description.trim() || photo) {
      finalProducts = saveCurrentProduct(false);
    }

    if (finalProducts.length === 0) {
      toast.error("Please enter product details");
      return;
    }

    updateForm("products", finalProducts);
    onSubmit();
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col justify-between min-h-[580px] pb-6">
      <div className="space-y-6">
        {/* Custom Header matching Image 4 */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
            title="Back"
          >
            <ChevronLeft size={22} />
          </button>

          <h1 className="text-2xl font-extrabold text-primary tracking-tight">
            Product
          </h1>

          <button
            type="button"
            onClick={handleAddNewProduct}
            className="h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-bold flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>Add new product</span>
          </button>
        </div>

        {/* Existing added products badges */}
        {products.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {products.map((prod, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-primary/5 text-primary border-primary/20 text-xs font-bold"
              >
                <span>
                  {prod.title} ({selectedCurrency.symbol}
                  {prod.price})
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(i)}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Form Content matching Image 4 */}
        <div className="space-y-5">
          {/* Upload Photo */}
          <UploadPhotoBox value={photo} onChange={setPhoto} />

          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-primary block">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Official T-Shirt"
              className="w-full h-12 px-4 rounded-xl border border-zinc-200 bg-white text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
            />
          </div>

          {/* Price */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-primary block">
              Price
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-bold text-primary text-base select-none pointer-events-none">
                {selectedCurrency.symbol}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={price}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="50.00"
                className="w-full h-12 pl-10 pr-4 rounded-xl border border-zinc-200 bg-white text-base font-bold text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-primary block">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter product description"
              className="w-full p-4 rounded-2xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs resize-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom Submit Button matching Image 4 */}
      <div className="pt-8">
        <button
          type="button"
          onClick={handleFormSubmit}
          className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-base hover:bg-primary/95 active:scale-[0.99] transition-all cursor-pointer shadow-md"
        >
          Submit
        </button>
      </div>
    </div>
  );
};
