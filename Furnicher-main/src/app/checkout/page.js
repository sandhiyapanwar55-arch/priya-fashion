"use client";

import { redirect, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import { useSelector } from "react-redux";
import axios from "axios";
import { fetchCartById } from "../slice/cartSLise";
import { useDispatch } from "react-redux";
import { useRazorpay, RazorpayOrderOptions } from "react-razorpay";
import { saveOrder } from "../utils/store";



export default function CheckoutPage() {
  const { error, isLoading, Razorpay } = useRazorpay();
  let cart = useSelector((myStore) => myStore.cartStore.cart);
  let token = useSelector((myStore) => myStore.userStore.token);
  const router = useRouter();
  const [payment, setPayment] = useState("cod");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    city: "",
    postal: "",
    address: "",
  });


  const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }
  let dispatch = useDispatch();
  let apibaseUrl = process.env.NEXT_PUBLIC_API_URL;
  async function placeOrder() {
    const { default: izitoast } = await import("izitoast");

    if (!cart.length) {
      setMessage("Cart empty hai. Pehle product add karo.");
      return;
    }
    let orderObject = {
      items: cart.map((item) => ({ name: item.name, image: item.image, price: item.price, qty: item.qty })),
      totalAmount: subtotal,
      shippingAddress: form,
      paymentMethod: payment,
    }

    axios.post(`${apibaseUrl}order/save-order`, orderObject, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        console.log(response);

        if (payment == "cod") {
          if (response.data.status) {
            saveOrder({
              ...orderObject,
              id: response.data.id || response.data.data?._id || response.data.order?._id,
              createdAt: new Date().toISOString(),
              status: "Confirmed",
              paymentStatus: "Pending",
            });
            izitoast.success({
              title: "Success",
              message: response.data.message,
              position: "topRight"
            });
            dispatch(fetchCartById());
            router.push("/thank-you");
          }
        }
        else {
          if (response.data.status) {
            
            console.log(response.data);

            const options = {
              key: "rzp_test_TO8v2KO3H8d2bV",
              amount: response.data.order.amount, // Amount in paise
              currency: "INR",
              name: "furniture",
              description: "Test Transaction",
              order_id: response.data.order.id, // Generate order_id on server
              handler: (paymentRes) => {
                console.log(paymentRes);
                

                let obj = {
                  orderId: response.data.id,
                  paymentId: paymentRes.razorpay_payment_id
                }
                axios.post(`${apibaseUrl}order/verify-order`, paymentRes, {
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }).then((finalRes)=>{
                    if (finalRes.data.status) {
                  saveOrder({
                    ...orderObject,
                    id: response.data.id || response.data.data?._id || response.data.order?._id,
                    createdAt: new Date().toISOString(),
                    status: "Confirmed",
                    paymentStatus: "Paid",
                    paymentId: paymentRes.razorpay_payment_id,
                  });
                  izitoast.success({
                    title: "Success",
                    message: finalRes.data.message,
                    position: "topRight"
                  });
                  dispatch(fetchCartById());
                  router.push("/thank-you");
                }
                })
                
                //alert("Payment Successful!");
              },
              prefill: {
                name: form.firstName,
                email: form.email,
                contact: form.phone,
              },
              theme: {
                color: "#F37254",
              },
            };
            const razorpayInstance = new Razorpay(options);
            razorpayInstance.open();

          }
        }

        //Console.log("Order placed successfully:", response.data);

        // router.push(payment === "cod" ? "/my-dashboard" : "/payment-processing");
      })
      .catch((error) => {
        // console.error("Error placing order:", error);
        // setMessage("Error Placing order. Please try again.");
        // paymentMethod: payment,
      })
      .then((response) => {
        //Console.log("Order placed successfully:", response.data);

        // router.push(payment === "cod" ? "/my-dashboard" : "/payment-processing");
      })
      .catch((error) => {
        // console.error("Error placing order:", error);
        // setMessage("Error Placing order. Please try again.");
      });

    // if (!form.firstName || !form.email || !form.phone || !form.address) {
    //   setMessage("Please billing details complete karo.");
    //   return;
    // }

    // const order = {
    //   id: `FR${String(subtotal).padStart(6, "0").slice(-6)}`,
    //   date: "11 Jun 2026",
    //   status: payment === "cod" ? "Processing" : "Payment Processing",
    //   payment,
    //   items: cart,
    //   total: subtotal,
    //   billing: form,
    // };

    // saveOrder(order);
    // router.push(payment === "cod" ? "/my-dashboard" : "/payment-processing");
  }

  return (
    <div className="bg-white">
      <InnerPageHero title="Checkout" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1500px] gap-8 xl:grid-cols-[1fr_390px]">
          <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">
            <h2 className="text-[28px] font-semibold text-[#171717]">Billing Details</h2>
            {message && <p className="mt-4 border border-[#eadfd7] bg-[#faf8f6] px-4 py-3 font-semibold text-[#c09578]">{message}</p>}

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <input name="firstName" value={form.firstName} onChange={updateField} type="text" placeholder="First Name" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]" />
              <input name="lastName" value={form.lastName} onChange={updateField} type="text" placeholder="Last Name" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]" />
              <input name="email" value={form.email} onChange={updateField} type="email" placeholder="Email Address" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2" />
              <input name="phone" value={form.phone} onChange={updateField} type="text" placeholder="Phone Number" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2" />
              <input name="city" value={form.city} onChange={updateField} type="text" placeholder="City" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]" />
              <input name="postal" value={form.postal} onChange={updateField} type="text" placeholder="Postal Code" className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]" />
              <textarea name="address" value={form.address} onChange={updateField} rows={6} placeholder="Address" className="border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2" />
            </div>
          </div>

          <aside className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-8">
            <h2 className="text-[26px] font-semibold text-[#171717]">Your Order</h2>
            <div className="mt-6 space-y-4 text-[16px] text-[#5c6773]">
              {cart.length ? (
                cart.map((item) => (
                  <div key={item._id} className="flex items-center justify-between gap-4">
                    <span>{item.name} x {item.qty}</span>
                    <span>{item.price * item.qty}</span>
                  </div>
                ))
              ) : (
                <p>No products in cart.</p>
              )}
              <div className="flex items-center justify-between border-t border-[#e6dacf] pt-4">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#e6dacf] pt-4 text-[18px] font-semibold text-[#171717]">
                <span>Total</span>
                <span>{subtotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {[
                ["cod", "Cash on Delivery"],
                ["online", "Online Payment"],
              ].map(([value, label]) => (
                <label key={value} className="flex items-start gap-3 text-[15px] text-[#5c6773]">
                  <input type="radio" name="payment" checked={payment === value} onChange={() => setPayment(value)} className="mt-1" />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <button onClick={placeOrder} className="mt-8 inline-flex h-[52px] w-full items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163]">
              {payment === "cod" ? "Place Order" : "Continue To Payment"}
            </button>
          </aside>
        </div>
      </section>
    </div>
  );
}
