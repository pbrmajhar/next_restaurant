"use client";

import { deleteUser } from "@/actions/auth.actions";
import DeleteUserButton from "@/components/buttons/DeleteUserButton";
import CreateUserForm, {
  type UserFormValue,
} from "@/components/forms/CreateUserForm";
import { Edit } from "lucide-react";
import { useState } from "react";

type Props = {
  users: UserFormValue[];
};

export default function UsersClient({ users }: Props) {
  const [editingUser, setEditingUser] = useState<UserFormValue | null>(null);

  return (
    <div className="grid w-full grid-cols-1 gap-4 p-3 lg:p-4 xl:grid-cols-[minmax(0,60%)_minmax(320px,40%)]">
      <div className="min-w-0 rounded-box bg-base-100 shadow-md">
        <div className="overflow-x-auto rounded-box border border-base-content/5">
          <table className="table table-sm w-full text-sm md:table-md md:text-base lg:text-lg">
            <thead className="text-sm md:text-base lg:text-lg">
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const deleteUserWithId = deleteUser.bind(null, user.id);

                return (
                  <tr key={user.id}>
                    <th>{user.id}</th>
                    <td>
                      <div className="avatar">
                        <div className="w-15 rounded">
                          <img
                            src={
                              user.image ||
                              "https://img.daisyui.com/images/profile/demo/batperson@192.webp"
                            }
                            alt={user.name || "User avatar"}
                          />
                        </div>
                      </div>
                    </td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <div className="badge badge-soft badge-primary">
                        {user.role}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setEditingUser(user)}
                        className="btn btn-sm btn-warning mr-1 md:mr-2"
                        aria-label={`Edit ${user.name || user.email}`}
                      >
                        <Edit color="#fff" size="18" />
                      </button>
                      <form action={deleteUserWithId} className="inline">
                        <DeleteUserButton />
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
            {editingUser ? "Edit User" : "Create User"}
          </h2>
          <CreateUserForm
            key={editingUser?.id ?? "create"}
            user={editingUser}
            onCancel={() => setEditingUser(null)}
            onSaved={() => setEditingUser(null)}
          />
        </div>
      </div>
    </div>
  );
}
