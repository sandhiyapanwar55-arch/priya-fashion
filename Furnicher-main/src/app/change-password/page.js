"use client"
import Link from "next/link";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../Components/Common/AccountMenu";
import { useSelector } from "react-redux";
import axios from "axios";
import { useState } from "react";

export default function ChangePassword() {
    let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
    let [loading, setLoading] = useState(false)
    let token = useSelector((myStore) => myStore.userStore.token)


    let changeMyPassword = async (event) => {
        event.preventDefault()
        let obj = {
            oldPassword: event.target.oldPassword.value,
            newPassword: event.target.newPassword.value,
            confirmPassword: event.target.confirmPassword.value

        }

        const { default: iziToast } = await import("izitoast")

        axios.post(`${apibaseUrl}auth/change-password`, obj, { headers: { Authorization: `Bearer ${token}` } })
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
        })


    }

    return (
        <div className="bg-white">
            <InnerPageHero title="Change Password" />

            <section className="px-4 py-14 md:py-20">
                <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[300px_1fr]">
                    <AccountMenu />

                    <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">
                        <div className="max-w-[720px]">
                            <p className="text-sm uppercase tracking-[0.18em] text-[#c09578]">
                                Account Security
                            </p>
                            <h2 className="mt-3 text-[28px] font-semibold text-[#171717] md:text-[34px]">
                                Change Password
                            </h2>
                            <p className="mt-4 text-[16px] leading-8 text-[#5c6773]">
                                Update your account password by entering your old password and
                                confirming the new one.
                            </p>

                            <form onSubmit={changeMyPassword} className="mt-8 space-y-5">
                                <div>
                                    <label
                                        htmlFor="oldPassword"
                                        className="mb-2 block text-[15px] font-semibold text-[#171717]"
                                    >
                                        Old Password
                                    </label>
                                    <input
                                        id="oldPassword"
                                        name="oldPassword"
                                        type="password"
                                        required
                                        placeholder="Enter old password"
                                        className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="newPassword"
                                        className="mb-2 block text-[15px] font-semibold text-[#171717]"
                                    >
                                        New Password
                                    </label>
                                    <input
                                        id="newPassword"
                                        name="newPassword"
                                        type="password"
                                        required
                                        placeholder="Enter new password"
                                        className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="confirmPassword"
                                        className="mb-2 block text-[15px] font-semibold text-[#171717]"
                                    >
                                        Confirm Password
                                    </label>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        required
                                        placeholder="Confirm new password"
                                        className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="inline-flex h-[52px] items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163]"
                                >
                                    Update Password
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
