import { auth } from "@/auth";
import LoginForm from "@/components/forms/LoginForm";
import { redirect } from "next/navigation";

export default async function Login() {
  const session = await auth();
  if (session) return redirect("/");

  return (
    <div className="card w-full max-w-md bg-base-100 shadow-2xl">
      <div className="card-body">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-base-content/70 mt-2">Sign in to your account</p>
        </div>

        <LoginForm />

        <p className="text-center text-sm mt-4">
          Don&apos;t have an account?{" "}
          <a href="/register" className="link link-primary">
            Sign Up
          </a>
        </p>
      </div>
    </div>
  );
}
