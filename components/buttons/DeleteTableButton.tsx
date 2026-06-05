"use client";

import { Trash } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function DeleteTableButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-sm btn-error"
      aria-label="Delete table"
    >
      {pending ? (
        <span className="loading loading-spinner loading-xs" />
      ) : (
        <Trash color="#fff" size="18" />
      )}
    </button>
  );
}
