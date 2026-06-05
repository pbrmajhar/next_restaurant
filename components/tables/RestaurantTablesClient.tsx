"use client";

import { deleteRestaurantTable } from "@/actions/restaurant.actions";
import DeleteTableButton from "@/components/buttons/DeleteTableButton";
import RestaurantTableForm, {
  type RestaurantTableValue,
} from "@/components/forms/RestaurantTableForm";
import { Edit } from "lucide-react";
import { useState } from "react";

type Props = {
  tables: RestaurantTableValue[];
};

const statusClassNames: Record<RestaurantTableValue["status"], string> = {
  AVAILABLE: "badge-success",
  OCCUPIED: "badge-error",
  RESERVED: "badge-warning",
  CLEANING: "badge-info",
};

export default function RestaurantTablesClient({ tables }: Props) {
  const [editingTable, setEditingTable] =
    useState<RestaurantTableValue | null>(null);

  return (
    <div className="grid w-full grid-cols-1 gap-4 p-3 lg:p-4 xl:grid-cols-[minmax(0,60%)_minmax(320px,40%)]">
      <div className="min-w-0 rounded-box bg-base-100 shadow-md">
        <div className="overflow-x-auto rounded-box border border-base-content/5">
          <table className="table table-sm w-full text-sm md:table-md md:text-base lg:text-lg">
            <thead className="text-sm md:text-base lg:text-lg">
              <tr>
                <th>#</th>
                <th>Table</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Orders</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tables.map((table) => {
                const deleteTableWithId = deleteRestaurantTable.bind(
                  null,
                  table.id,
                );

                return (
                  <tr key={table.id}>
                    <th>{table.id}</th>
                    <td>{table.name}</td>
                    <td>{table.seats ?? "-"}</td>
                    <td>
                      <div
                        className={`badge badge-soft ${
                          statusClassNames[table.status]
                        }`}
                      >
                        {table.status}
                      </div>
                    </td>
                    <td>{table._count.orders}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setEditingTable(table)}
                        className="btn btn-sm btn-warning mr-1 md:mr-2"
                        aria-label={`Edit ${table.name}`}
                      >
                        <Edit color="#fff" size="18" />
                      </button>
                      <form action={deleteTableWithId} className="inline">
                        <DeleteTableButton />
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="min-w-0 rounded-box bg-base-100 shadow-md">
        <div className="p-4 md:p-6">
          <h2 className="card-title mb-4">
            {editingTable ? "Edit Table" : "Create Table"}
          </h2>
          <RestaurantTableForm
            key={editingTable?.id ?? "create"}
            table={editingTable}
            onCancel={() => setEditingTable(null)}
            onSaved={() => setEditingTable(null)}
          />
        </div>
      </div>
    </div>
  );
}
