"use client"
import axios from "axios";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
    let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
    let [loading, setLoading] = useState(false)

    let ForgotPasswordCheck= async (event)=>{
        setLoading(true)
        event.preventDefault()
        let email=event.target.email.value
        const { default: iziToast } = await import("izitoast")

        axios.post(`${apibaseUrl}auth/forgot-password`,{email})
        .then((res)=>res.data)
        .then((finalRes)=>{
            
            if(finalRes.status){
                iziToast.success({
                    title:"OK",
                    message:finalRes.message,
                    position:"topRight",
                })
                event.target.reset()
            }
            
            else{
                iziToast.error({
                    title:"Error",
                    message:finalRes.message,
                    position:"topRight",
                })

                
            }
            setLoading(false)
        })
        // .catch(() => {
        //     iziToast.error({
        //         title:"Error",
        //         message:"Something went wrong. Please try again.",
        //         position:"topRight",
        //     })
        // })
        // .finally(() => {
        //     setLoading(false)
        // })
        

    }
  return (
    <main className="min-h-screen bg-[#f8f5f2] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#ece7e2] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] lg:flex-row">
        <section className="flex-1 bg-[#242424] p-8 text-white sm:p-10 lg:p-12">
          <p className="text-sm uppercase tracking-[0.25em] text-[#d8c0a8]">Priya Fashion Saree Boutique</p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Forgot your password?</h1>
          <p className="mt-4 max-w-md text-base leading-7 text-gray-300">
            Enter your email address and weâ€™ll send you a secure link to reset your password.
          </p>
          <div className="mt-8 rounded-xl border border-white/15 bg-white/10 p-4">
            <p className="text-sm font-medium">Need help?</p>
            <p className="mt-2 text-sm text-gray-300">
              Contact our support team if youâ€™re unable to access your email.
            </p>
          </div>
        </section>

        <section className="flex-1 p-8 sm:p-10 lg:p-12">
          <div className="mb-6">
            <p className="text-sm text-[#686868]">
              <Link href="/" className="transition hover:text-[#c09578]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#242424]">Forgot Password</span>
            </p>
          </div>

          <form onSubmit={ForgotPasswordCheck} className="space-y-5">
            <div>
              <label htmlFor="email" className="text-sm font-semibold text-[#555]">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="mt-2 h-12 w-full border border-[#e2e2e2] px-4 outline-none transition focus:border-[#c09578] focus:ring-2 focus:ring-[#c09578]/20"
              />
            </div>

            <button
              type="submit"
              className="h-12 w-full bg-[#c09578] font-semibold uppercase tracking-wide text-white transition hover:bg-[#242424]"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-[#686868]">
            <Link href="/login-register" className="hover:text-[#c09578]">
              Back to Login
            </Link>
            <Link href="/" className="hover:text-[#c09578]">
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

