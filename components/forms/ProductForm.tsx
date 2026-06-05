"use client";

import {
  createProduct,
  type ProductState,
  updateProduct,
} from "@/actions/restaurant.actions";
import ImageUpload from "@/components/forms/ImageUpload";
import { useActionState, useEffect, useRef, useState } from "react";

const initialState: ProductState = {
  errors: {},
  values: {
    id: null,
    name: null,
    description: null,
    price: null,
    categoryId: null,
    isAvailable: null,
    photo: null,
  },
  message: "",
};

export type ProductCategoryValue = {
  id: number;
  name: string;
};

export type ProductValue = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  isAvailable: boolean;
  categoryId: number;
  _count: {
    orderItems: number;
  };
};

type Props = {
  categories: ProductCategoryValue[];
  product?: ProductValue | null;
  onCancel?: () => void;
  onSaved?: () => void;
};

export default function ProductForm({
  categories,
  product,
  onCancel,
  onSaved,
}: Props) {
  const isEditing = Boolean(product);
  const action = isEditing ? updateProduct : createProduct;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [preview, setPreview] = useState(product?.image ?? "");
  const [uploadResetKey, setUploadResetKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      queueMicrotask(() => {
        setPreview("");
        setUploadResetKey((key) => key + 1);
        onSaved?.();
      });
    }
  }, [onSaved, state]);

  return (
    <form ref={formRef} action={formAction} className="text-base md:text-xl">
      {product && <input type="hidden" name="id" value={product.id} />}

      {state?.message && (
        <div className="alert alert-error alert-soft mb-3">{state.message}</div>
      )}

      <fieldset className="fieldset mb-3">
        <ImageUpload
          key={uploadResetKey}
          preview={preview}
          setPreview={setPreview}
          error={state?.errors?.image?.[0]}
        />
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Product name</legend>
        <input
          name="name"
          type="text"
          defaultValue={(state?.values?.name as string) ?? product?.name ?? ""}
          className={`input w-full ${state?.errors?.name ? "input-error" : ""}`}
          placeholder="Chicken burger"
        />
        {state?.errors?.name?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.name[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Category</legend>
        <select
          name="categoryId"
          defaultValue={
            (state?.values?.categoryId as string) ??
            product?.categoryId.toString() ??
            categories[0]?.id.toString()
          }
          className={`select w-full ${
            state?.errors?.categoryId ? "input-error" : ""
          }`}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {state?.errors?.categoryId?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.categoryId[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Price</legend>
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={(state?.values?.price as string) ?? product?.price ?? ""}
          className={`input w-full ${state?.errors?.price ? "input-error" : ""}`}
          placeholder="9.99"
        />
        {state?.errors?.price?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.price[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Description</legend>
        <textarea
          name="description"
          defaultValue={
            (state?.values?.description as string) ??
            product?.description ??
            ""
          }
          className="textarea w-full"
          placeholder="Short description"
        />
      </fieldset>

      <label className="label mb-4 justify-start gap-3">
        <input
          name="isAvailable"
          type="checkbox"
          defaultChecked={
            state?.values?.isAvailable
              ? state.values.isAvailable === "on"
              : product?.isAvailable ?? true
          }
          className="checkbox checkbox-primary"
        />
        Available
      </label>

      <div className="flex gap-2">
        {isEditing && (
          <button type="button" onClick={onCancel} className="btn flex-1">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary flex-1"
        >
          {pending && <span className="loading loading-spinner loading-sm" />}
          {pending
            ? isEditing
              ? "Updating"
              : "Creating"
            : isEditing
              ? "Update"
              : "Create"}
        </button>
      </div>
    </form>
  );
}
