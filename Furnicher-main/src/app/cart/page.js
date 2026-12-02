"use client";

import Link from "next/link";
import { useEffect } from "react";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../Components/Common/AccountMenu";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { fetchCartById } from "../slice/cartSLise";

export default function CartPage() {
  const apibaseUrl = process.env.NEXT_PUBLIC_API_URL;

  const token = useSelector(
    (myAllstore) => myAllstore.userStore.token
  );

  const { cart } = useSelector(
    (myAllstore) => myAllstore.cartStore
  );

  const dispatch = useDispatch();

  useEffect(() => {
    if (token) {
      dispatch(fetchCartById());
    }
  }, [token, dispatch]);

  const deleteCartItem = async (id) => {
    try {
      const { default: iziToast } = await import("izitoast");

      const res = await axios.delete(
        `${apibaseUrl}cart/remove-cart/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const finalRes = res.data;

      if (finalRes.status) {
        iziToast.success({
          message: finalRes.message,
          position: "topRight",
          title: "Success",
        });

        dispatch(fetchCartById());
      }
    } catch (error) {
      console.log("Delete Cart Error:", error);
    }
  };

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.qty || 0),
    0
  );

  return (
    <div className="bg-white">
      <InnerPageHero title="Cart" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1500px] gap-8 lg:grid-cols-[300px_1fr]">

          {/* Account Menu */}
          <AccountMenu />

          {/* Main */}
          <div className="grid gap-8 xl:grid-cols-[1fr_360px]">

            {/* Cart Items */}
            <div className="overflow-hidden border border-[#eadfd7] bg-white">

              {cart.length > 0 ? (
                <div className="overflow-x-auto">

                  <table className="min-w-full border-collapse">

                    <thead>
                      <tr className="bg-[#faf8f6] text-left text-[#171717]">
                        <th className="px-6 py-4 font-semibold">
                          Product
                        </th>

                        <th className="px-6 py-4 font-semibold">
                          Price
                        </th>

                        <th className="px-6 py-4 font-semibold">
                          Qty
                        </th>

                        <th className="px-6 py-4 font-semibold">
                          Total
                        </th>

                        <th className="px-6 py-4 font-semibold">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {cart.map((item) => (
                        <CartItemRow
                          key={item._id}
                          item={item}
                          deleteCartItem={deleteCartItem}
                        />
                      ))}
                    </tbody>

                  </table>

                </div>
              ) : (
                <div className="px-6 py-16 text-center">

                  <h2 className="text-2xl font-semibold text-[#171717]">
                    Your cart is empty
                  </h2>

                  <Link
                    href="/"
                    className="mt-5 inline-flex h-12 items-center justify-center bg-[#c09578] px-8 font-semibold text-white hover:bg-[#ab8163]"
                  >
                    Continue Shopping
                  </Link>

                </div>
              )}

            </div>

            {/* Cart Totals */}
            <aside className="sticky top-20 h-fit border border-[#eadfd7] bg-[#faf8f6] px-6 py-8">

              <h2 className="text-[26px] font-semibold text-[#171717]">
                Cart Totals
              </h2>

              <div className="mt-6 space-y-4 text-[16px] text-[#5c6773]">

                <div className="flex items-center justify-between">
                  <span>Subtotal</span>

                  <span>
                    ₹{cartTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Shipping</span>

                  <span>Free</span>
                </div>

                <div className="flex items-center justify-between border-t border-[#e6dacf] pt-4 text-[18px] font-semibold text-[#171717]">

                  <span>Total</span>

                  <span>
                    ₹{cartTotal.toFixed(2)}
                  </span>

                </div>

              </div>

              <Link
                href={cart.length ? "/checkout" : "/"}
                className="mt-8 inline-flex h-[52px] w-full items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163]"
              >
                {cart.length
                  ? "Proceed To Checkout"
                  : "Shop Products"}
              </Link>

            </aside>

          </div>
        </div>
      </section>
    </div>
  );
}


function CartItemRow({ item, deleteCartItem }) {

  const dispatch = useDispatch();

  const ChangeQty = async (type) => {

    try {

      const { default: iziToast } = await import("izitoast");

      const apibaseUrl = process.env.NEXT_PUBLIC_API_URL;

      const id = item._id;

      let FinalQty = item.qty;

      if (type === "+" && item.qty < 10) {
        FinalQty = item.qty + 1;
      }

      if (type === "-" && item.qty > 1) {
        FinalQty = item.qty - 1;
      }

      if (FinalQty === item.qty) {
        return;
      }

      const res = await axios.put(
        `${apibaseUrl}cart/change-qty/${id}`,
        {
          qty: FinalQty,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const finalRes = res.data;

      if (finalRes.status) {

        iziToast.success({
          message: finalRes.message,
          position: "topRight",
          title: "Success",
        });

        dispatch(fetchCartById());
      }

    } catch (error) {

      console.log("Change Quantity Error:", error);

    }
  };


  return (
    <tr className="border-t border-[#efefef]">

      {/* Product */}
      <td className="px-6 py-5">

        <div className="flex items-center gap-4">

          <img
            src={item.image}
            alt={item.name || "Product"}
            width={80}
            height={80}
            className="h-20 w-20 object-cover"
          />

          <div>

            <Link
              href={`/product-details/${item.slug}`}
              className="text-[18px] font-semibold text-[#171717] transition hover:text-[#c09578]"
            >
              {item.name}
            </Link>

            <p className="mt-1 text-sm text-[#5c6773]">
              {item.category}
            </p>

          </div>

        </div>

      </td>


      {/* Price */}
      <td className="px-6 py-5 text-[#5c6773]">
        ₹{item.price}
      </td>


      {/* Quantity */}
      <td className="px-6 py-5 text-[#5c6773]">

        <div className="flex h-10 w-28 border border-[#eadfd7]">

          <button
            className="w-9 hover:text-[#c09578]"
            onClick={() => ChangeQty("-")}
            type="button"
          >
            -
          </button>

          <span className="grid flex-1 place-items-center">
            {item.qty}
          </span>

          <button
            className="w-9 hover:text-[#c09578]"
            onClick={() => ChangeQty("+")}
            type="button"
          >
            +
          </button>

        </div>

      </td>


      {/* Total */}
      <td className="px-6 py-5 font-semibold text-[#171717]">
        ₹{(
          Number(item.price || 0) *
          Number(item.qty || 0)
        ).toFixed(2)}
      </td>


      {/* Remove */}
      <td className="px-6 py-5">

        <button
          type="button"
          onClick={() => deleteCartItem(item._id)}
          className="text-sm font-semibold text-[#c09578] hover:text-[#171717]"
        >
          Remove
        </button>

      </td>

    </tr>
  );
}