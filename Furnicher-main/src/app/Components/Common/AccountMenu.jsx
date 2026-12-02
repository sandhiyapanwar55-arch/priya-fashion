"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { FaRegUser } from "react-icons/fa";
import { LogOut } from "../../slice/loginSLice";
export default function AccountMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  
  const token = useSelector((myStore) => myStore.userStore.token);
  const menuItems = [
    { href: "/my-dashboard", label: "My Profile" },
    { href: "/change-password", label: "Change Password" },
    { href: "/wishlist", label: "Wishlist" },
    { href: "/cart", label: "Cart" },
    { href: "/checkout", label: "Checkout" },
    { href: "/order", label: "Order" },
  ];

  const isActive = (href) => {
    return pathname === href;
  };

  const userLogout = () => {
    dispatch(LogOut());
    router.push("/login-register");
  };

  return (
    <aside className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-8 rounded-lg h-fit sticky top-20">
      <h2 className="text-[24px] font-semibold text-[#171717]">
        Account Menu
      </h2>

      <div className="mt-6 space-y-3 text-[16px]">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block transition ${
              isActive(item.href)
                ? "text-[#c09578] font-semibold"
                : "text-[#5c6773] hover:text-[#c09578]"
            }`}
          >
            {item.label}
          </Link>
        ))}

        {/* LOGOUT */}
        {token && token !== "" && token !== null && token !== undefined ? (
          <button
            onClick={userLogout}
            className="block w-full text-left font-medium text-[#242424] transition hover:text-[#c09578]"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/login-register"
            className="inline-flex items-center gap-2 font-medium text-[#242424] transition hover:text-[#c09578]"
          >
            <FaRegUser className="text-xs" />
            Login / Register
          </Link>
        )}
      </div>
    </aside>
  );
}
