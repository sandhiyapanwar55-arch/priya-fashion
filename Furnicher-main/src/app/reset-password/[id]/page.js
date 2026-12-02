"use client"
import axios from "axios";
import iziToast from "izitoast";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function ResetPassword() {
  let {id}=useParams()
  let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
  let [loading, setLoading] = useState(false)
  
  let resetPassword=(event)=>{
    event.preventDefault()
    let newPassword=event.target.newPassword.value;
    let confirmPassword=event.target.confirmPassword.value;
    let obj={
      newPassword,
      confirmPassword
    }
    if (newPassword !== confirmPassword) {
      alert("Password and confirmPassword should be same ")
      return
    }
    setLoading(true)

        axios.post(`${apibaseUrl}auth/reset-password/${id}`,obj)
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
  })}
  
  return (
    <main className="bg-white">
      <section className="border-b border-[#ededed] bg-[#f8f5f2] py-12">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <p className="text-sm text-[#686868]">Home / Reset Password</p>
          <h1 className="mt-4 text-4xl font-semibold text-[#242424]">
            Reset Password
          </h1>
        </div>
      </section>

      <section className="px-4 py-12 md:py-16">
        <div className="mx-auto max-w-[520px] border border-[#ededed] bg-white p-8 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          <h2 className="text-2xl font-semibold text-[#242424]">
            Create New Password
          </h2>
          <p className="mt-3 text-[15px] leading-7 text-[#686868]">
            Enter your new password below and confirm it to continue.
          </p>

          <form  onSubmit={resetPassword} className="mt-7 space-y-5">
            <label className="block text-sm font-semibold text-[#555]">
              New Password
              <input
                name="newPassword"
                type="password"
                placeholder="Enter new password"
                className="mt-2 h-12 w-full border border-[#e2e2e2] px-4 outline-none focus:border-[#c09578]"
              />
            </label>

            <label className="block text-sm font-semibold text-[#555]">
              Confirm Password
              <input
                name="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                className="mt-2 h-12 w-full border border-[#e2e2e2] px-4 outline-none focus:border-[#c09578]"
              />
            </label>

            <button
              type="submit"
              className="h-12 w-full bg-[#c09578] font-semibold uppercase tracking-wide text-white transition hover:bg-[#242424]"
             
            >
              {loading ? "Resetting..." : "Reset Password"}
              
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
