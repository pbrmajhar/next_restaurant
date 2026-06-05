import UsersClient from "@/components/users/UsersClient";
import { getAllUsers } from "@/lib/db";

export default async function Users() {
  const users = await getAllUsers();

  return <UsersClient users={users} />;
}
