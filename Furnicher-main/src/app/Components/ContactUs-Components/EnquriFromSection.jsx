"use client";

import { shopContacts } from "../../utils/shopContacts";
import axios from "axios";
import { useState } from "react";
export default function EnquriFromSection() {
  let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
  let [loading, setLoading] = useState(false)
  let saveEnquiry=(event)=>{
    setLoading(true)
    event.preventDefault();
    let obj={
      name:event.target.name.value,
      email:event.target.email.value,
      phone:event.target.phone.value,
      message:event.target.message.value
    }
    axios.post(`${apibaseUrl}contact/enquiry-save`,obj)
    .then((res)=>res.data)
    .then((data)=>{
      setLoading(false)
      if(data.status){
        event.target.reset()
        alert("Enquiry Submitted Successfully")
      }
    })
    .catch((err)=>{
      setLoading(false)
      console.log(err)
    })
       
  
  
  }
  
  return (
    <div className="bg-white">
    
          <form onSubmit={saveEnquiry} className="px-4 py-14 md:py-20">
            <div className="mx-auto grid max-w-[1640px] gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-6">
                <div className="border border-[#eadfd7] bg-[#faf8f6] px-7 py-8">
                  <h2 className="text-[28px] font-semibold text-[#171717]">
                    Get in touch
                  </h2>
                  <p className="mt-4 text-[16px] leading-8 text-[#5c6773]">
                    We would love to help you with product details, orders, shipping,
                    or help choosing a saree.
                  </p>
                </div>
    
                <div className="border border-[#eadfd7] bg-white px-7 py-8">
                  <h3 className="text-[22px] font-semibold text-[#171717]">Address</h3>
                  <p className="mt-3 text-[16px] leading-8 text-[#5c6773]">
                    Claritas est etiam processus dynamicus, Furniture Market Road,
                    Jaipur, Rajasthan
                  </p>
                </div>
    
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div className="border border-[#eadfd7] bg-white px-7 py-8">
                    <h3 className="text-[22px] font-semibold text-[#171717]">Phone</h3>
                    <ul className="mt-3 space-y-2 text-[16px] text-[#5c6773]">
                      {shopContacts.map(({ name, phone }) => (
                        <li key={phone}><a href={`tel:+91${phone}`}>{name} ? +91 {phone}</a></li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-[#eadfd7] bg-white px-7 py-8">
                    <h3 className="text-[22px] font-semibold text-[#171717]">Email</h3>
                    <p className="mt-3 text-[16px] text-[#5c6773]">furniture@gmail.com</p>
                  </div>
                </div>
              </div>
    
              <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">
                <h2 className="text-[28px] font-semibold text-[#171717]">
                  Send a Message
                </h2>
                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]"
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]"
                  />
                  <input
                    type="text"
                    name="phone"
                    placeholder="mobile Number"
                    className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2"
                  />
                  <textarea
                    placeholder="Your Message"
                    name="message"
                    rows={7}
                    className="border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2"
                  />
                </div>
                <button disabled={loading} className="mt-7 inline-flex h-[52px] items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163] disabled:cursor-not-allowed disabled:opacity-70">
                  {
                   loading ? "Submitting..." : "Submit Message"
                  }
                </button>
              </div>
            </div>
          </form >
        </div>
  )
}
