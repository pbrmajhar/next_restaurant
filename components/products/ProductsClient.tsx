"use client";

import { deleteProduct } from "@/actions/restaurant.actions";
import DeleteProductButton from "@/components/buttons/DeleteProductButton";
import ProductForm, {
  type ProductCategoryValue,
  type ProductValue,
} from "@/components/forms/ProductForm";
import { BarChart3, Edit } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type CategoryWithProducts = ProductCategoryValue & {
  items: ProductValue[];
};

type Props = {
  categories: CategoryWithProducts[];
  currencySymbol: string;
};

function money(symbol: string, value: string | number) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

export default function ProductsClient({ categories, currencySymbol }: Props) {
  const [editingProduct, setEditingProduct] = useState<ProductValue | null>(
    null,
  );
  const [activeCategoryId, setActiveCategoryId] = useState(
    categories[0]?.id ?? 0,
  );

  const activeCategory = useMemo(
    () =>
      categories.find((category) => category.id === activeCategoryId) ??
      categories[0],
    [activeCategoryId, categories],
  );

  return (
    <div className="grid w-full grid-cols-1 gap-4 p-3 lg:p-4 xl:grid-cols-[minmax(0,60%)_minmax(320px,40%)]">
      <div className="min-w-0 rounded-box bg-base-100 shadow-md">
        <div className="border-b border-base-content/10 p-3 md:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-bold">Products</h1>
              <p className="text-sm opacity-70">
                Manage menu items by category.
              </p>
            </div>
            <div className="tabs tabs-box w-full overflow-x-auto md:w-auto">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategoryId(category.id)}
                className={`tab ${
                  activeCategory?.id === category.id ? "tab-active" : ""
                }`}
              >
                {category.name}
              </button>
            ))}
            </div>
          </div>
        </div>

        <div className="hidden overflow-x-auto rounded-b-box md:block">
          <table className="table table-sm w-full text-sm md:table-md md:text-base lg:text-lg">
            <thead className="text-sm md:text-base lg:text-lg">
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Status</th>
                <th>Orders</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeCategory?.items.map((product) => {
                const deleteProductWithId = deleteProduct.bind(
                  null,
                  product.id,
                );

                return (
                  <tr key={product.id}>
                    <th>{product.id}</th>
                    <td>
                      <div className="avatar">
                        <div className="w-14 rounded">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              width={56}
                              height={56}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center bg-neutral text-neutral-content">
                              {product.name.charAt(0)}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="font-medium">{product.name}</div>
                      {product.description && (
                        <div className="max-w-48 truncate text-sm opacity-60">
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td>{money(currencySymbol, product.price)}</td>
                    <td>
                      <div
                        className={`badge badge-soft ${
                          product.isAvailable
                            ? "badge-success"
                            : "badge-error"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Hidden"}
                      </div>
                    </td>
                    <td>{product._count.orderItems}</td>
                    <td className="whitespace-nowrap">
                      <Link
                        href={`/products/${product.id}/report`}
                        className="btn btn-sm btn-info mr-1 md:mr-2"
                        aria-label={`View report for ${product.name}`}
                      >
                        <BarChart3 color="#fff" size="18" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="btn btn-sm btn-warning mr-1 md:mr-2"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Edit color="#fff" size="18" />
                      </button>
                      <form action={deleteProductWithId} className="inline">
                        <DeleteProductButton />
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 p-3 md:hidden">
          {activeCategory?.items.map((product) => {
            const deleteProductWithId = deleteProduct.bind(null, product.id);

            return (
              <div
                key={product.id}
                className="rounded-box border border-base-content/10 bg-base-100 p-3 shadow-sm"
              >
                <div className="flex gap-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-box bg-neutral text-neutral-content">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-2xl font-bold">
                        {product.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-semibold">
                          {product.name}
                        </h2>
                        {product.description && (
                          <p className="line-clamp-2 text-sm opacity-60">
                            {product.description}
                          </p>
                        )}
                      </div>
                      <div
                        className={`badge badge-soft shrink-0 ${
                          product.isAvailable
                            ? "badge-success"
                            : "badge-error"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Hidden"}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <p className="font-bold">
                          {money(currencySymbol, product.price)}
                        </p>
                        <p className="text-xs opacity-60">
                          {product._count.orderItems} orders
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Link
                          href={`/products/${product.id}/report`}
                          className="btn btn-info btn-sm"
                          aria-label={`View report for ${product.name}`}
                        >
                          <BarChart3 color="#fff" size="17" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          className="btn btn-warning btn-sm"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit color="#fff" size="17" />
                        </button>
                        <form action={deleteProductWithId}>
                          <DeleteProductButton />
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 rounded-box bg-base-100 shadow-md xl:sticky xl:top-3 xl:self-start">
        <div className="p-4 md:p-6">
          <h2 className="card-title mb-4">
            {editingProduct ? "Edit Product" : "Create Product"}
          </h2>
          <ProductForm
            key={editingProduct?.id ?? "create"}
            categories={categories}
            product={editingProduct}
            onCancel={() => setEditingProduct(null)}
            onSaved={() => setEditingProduct(null)}
          />
        </div>
      </div>
    </div>
  );
}
