"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { getToken } from "../slice/loginSLice";

function getFieldError(error, field) {
  return (
    error?.errors?.[field]?.message ||
    error?.[field]?.message ||
    error?.[field] ||
    null
  );
}

function FieldError({ children }) {
  if (!children) {
    return null;
  }

  return <p className="mt-2 text-sm font-semibold text-red-600">{children}</p>;
}

function TextInput({ label, name, type = "text", error, autoComplete }) {
  return (
    <label className="block text-sm font-bold uppercase tracking-[0.08em] text-[#5f544d]">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        className="mt-2 h-12 w-full rounded-[4px] border border-[#dccfc2] bg-white px-4 text-base font-medium text-[#221915] outline-none transition focus:border-[#8b572f] focus:ring-2 focus:ring-[#8b572f]/15"
      />
      <FieldError>{error}</FieldError>
    </label>
  );
}

export default function LoginRegisterPage() {
  const apibaseUrl = process.env.NEXT_PUBLIC_API_URL;
  const router = useRouter();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState("");
  const [error, setError] = useState(null);

  const login = async (event) => {
    event.preventDefault();
    setLoading("login");
    setError(null);

    const formData = new FormData(event.currentTarget);

    try {
      const res = await axios.post(`${apibaseUrl}auth/login`, {
        email: formData.get("email"),
        password: formData.get("password"),
      });

      const finalRes = res.data;

      if (finalRes.status) {
        toast.success(finalRes.message);
        dispatch(getToken({ token: finalRes.token }));
        router.push("/my-dashboard");
      } else {
        toast.error(finalRes.message);
      }
    } catch (err) {
      const data = err?.response?.data;
      toast.error(data?.message || "Unable to login");
      setError(data?.errors || data?.error || null);
    } finally {
      setLoading("");
    }
  };

  const createUser = async (event) => {
    event.preventDefault();
    setLoading("register");
    setError(null);

    const formData = new FormData(event.currentTarget);

    try {
      const res = await axios.post(`${apibaseUrl}auth/register`, {
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      });

      const finalRes = res.data;

      if (finalRes.status) {
        toast.success(finalRes.message);
        event.currentTarget.reset();
      } else {
        toast.error(finalRes.message);
        setError(finalRes.errors || finalRes.error || null);
      }
    } catch (err) {
      const data = err?.response?.data;
      toast.error(data?.message || "Validation error");
      setError(data?.errors || data?.error || null);
    } finally {
      setLoading("");
    }
  };

  return (
    <main className="bg-[#f6f3ee]">
      <ToastContainer position="top-right" />

      <section className="border-b border-[#eadfd4] bg-[#221915] px-4 py-12 text-white md:py-16">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-sm text-[#d8c9c0]">
            <Link href="/" className="transition hover:text-[#c09578]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span>Login / Register</span>
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
            My Account
          </h1>
        </div>
      </section>

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
          <form
            onSubmit={login}
            className="rounded-[8px] border border-[#dccfc2] bg-white p-6 shadow-[0_18px_45px_rgba(73,44,24,0.08)] md:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8b572f]">
              Returning Customer
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#221915]">Login</h2>

            <div className="mt-8 space-y-5">
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                autoComplete="email"
                error={getFieldError(error, "email")}
              />
              <TextInput
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                error={getFieldError(error, "password")}
              />
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                disabled={loading === "login"}
                className="inline-flex h-12 items-center justify-center rounded-[4px] bg-[#8b572f] px-8 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#221915] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading === "login" ? "Logging in..." : "Login"}
              </button>
              <Link
                href="/forgot-password"
                className="text-sm font-bold text-[#8b572f] transition hover:text-[#221915]"
              >
                Forgot Password?
              </Link>
            </div>
          </form>

          <form
            onSubmit={createUser}
            className="rounded-[8px] border border-[#dccfc2] bg-[#fffaf4] p-6 shadow-[0_18px_45px_rgba(73,44,24,0.08)] md:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8b572f]">
              New Customer
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#221915]">Register</h2>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <TextInput
                  label="Full Name"
                  name="name"
                  autoComplete="name"
                  error={getFieldError(error, "name")}
                />
              </div>
              <div className="md:col-span-2">
                <TextInput
                  label="Email Address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  error={getFieldError(error, "email")}
                />
              </div>
              <div className="md:col-span-2">
                <TextInput
                  label="Password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  error={getFieldError(error, "password")}
                />
              </div>
            </div>

            <button
              disabled={loading === "register"}
              className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-[4px] bg-[#221915] px-8 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#8b572f] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
            >
              {loading === "register" ? "Registering..." : "Register"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
