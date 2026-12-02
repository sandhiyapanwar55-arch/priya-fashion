"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FaRegUser } from "react-icons/fa";

import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../Components/Common/AccountMenu";
import { getUser } from "../utils/store";
import { LogOut } from "../slice/loginSLice";

export default function MyDashboardPage() {

  // =========================
  // REDUX
  // =========================

  const dispatch = useDispatch();

  const router = useRouter();

  const token = useSelector(
    (myStore) => myStore.userStore.token
  );

  // =========================
  // STATES
  // =========================

  const [loading, setLoading] = useState(false);

  const [data, setdata] = useState(null);

  const [imagePath, setimagePath] = useState("");

  const [previewImage, setPreviewImage] = useState("");

  const [mounted, setMounted] = useState(false);

  const [user, setUser] = useState(null);

  // =========================
  // API URL
  // =========================

  const apibaseUrl =
    process.env.NEXT_PUBLIC_API_URL;

  // =========================
  // MOUNT
  // =========================

  useEffect(() => {

    const timer = window.setTimeout(() => {

      setMounted(true);

      setUser(getUser());

    }, 0);

    return () => {
      window.clearTimeout(timer);
    };

  }, []);

  // =========================
  // PROFILE FALLBACK
  // =========================

  const profileName =
    user?.name || "Customer Name";

  const profileEmail =
    user?.email || "customer@example.com";

  const profilePhone =
    user?.phone || "+91 98765 43210";

  const profileAddress =
    user?.address ||
    "Add your complete delivery address";

  const defaultProfileImage =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=320&q=80";

  const backendProfileImage =
    data?.image
      ? `${imagePath}${data.image}`
      : "";

  const profileImage =
    previewImage ||
    backendProfileImage ||
    defaultProfileImage;

  // =========================
  // GET PROFILE
  // =========================

  const getProfile = useCallback(() => {

    if (!token) {
      return;
    }

    axios
      .get(
        `${apibaseUrl}auth/get-profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((res) => res.data)

      .then((finalRes) => {

        if (finalRes.status) {

          console.log(finalRes);

          setimagePath(
            finalRes.imagePath
          );

          setdata(
            finalRes.data
          );
        }

      })

      .catch((error) => {

        console.log(error);

      });

  }, [apibaseUrl, token]);

  // =========================
  // GET PROFILE WHEN TOKEN EXISTS
  // =========================

  useEffect(() => {

    if (mounted && token) {

      getProfile();

    }

  }, [getProfile, mounted, token]);

  // =========================
  // CHANGE PROFILE IMAGE
  // =========================

  const changeProfileImage = (event) => {

    const file =
      event.target.files?.[0];

    if (file) {

      setPreviewImage(
        URL.createObjectURL(file)
      );

    }

  };

  // =========================
  // UPDATE PROFILE
  // =========================

  const UpdateProfile = (event) => {

    event.preventDefault();

    const formData =
      new FormData(event.target);

    setLoading(true);

    import("izitoast").then(({ default: iziToast }) => {

    axios
      .post(
        `${apibaseUrl}auth/update-profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      .then((res) => res.data)

      .then((finalRes) => {

        if (finalRes.status) {

          iziToast.success({
            title: "OK",
            message: finalRes.message,
            position: "topRight",
          });

          getProfile();

          setPreviewImage("");

        } else {

          iziToast.error({
            title: "Error",
            message: finalRes.message,
            position: "topRight",
          });

        }

      })

      .catch((error) => {

        console.log(error);

        iziToast.error({
          title: "Error",
          message: "Something went wrong",
          position: "topRight",
        });

      })

      .finally(() => {

        setLoading(false);

      });

    });

  };

  // =========================
  // LOGOUT
  // =========================

  const userLogout = () => {

    // Redux token clear
    dispatch(LogOut());

    // Login page
    router.push("/login-register");

  };

  // =========================
  // RETURN
  // =========================

  return (

    <div className="bg-white">

      {/* HERO */}

      <InnerPageHero
        title="My Profile"
      />

      <section className="px-4 py-14 md:py-20">

        <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[300px_1fr]">

          {/* =========================
              LEFT MENU
          ========================= */}

          <AccountMenu />

          {/* =========================
              RIGHT SIDE
          ========================= */}

          <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">

            <div className="mb-8">

              <p className="text-sm uppercase tracking-[0.18em] text-[#c09578]">
                Account Details
              </p>

              <h3 className="mt-3 text-[28px] font-semibold text-[#171717] md:text-[34px]">
                My Profile
              </h3>

            </div>

            <div className="grid gap-8 xl:grid-cols-[300px_1fr]">

              {/* =========================
                  PROFILE CARD
              ========================= */}

              <div className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-8 text-center">

                <img
                  src={profileImage}
                  alt="Profile"
                  className="mx-auto h-[160px] w-[160px] rounded-full border-4 border-white object-cover shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
                />

                <h2 className="mt-5 text-[24px] font-semibold text-[#171717]">

                  {
                    data?.name ||
                    profileName
                  }

                </h2>

                <p className="mt-2 break-all text-[15px] text-[#5c6773]">

                  {
                    data?.email ||
                    profileEmail
                  }

                </p>

              </div>

              {/* =========================
                  FORM
              ========================= */}

              <form
                onSubmit={UpdateProfile}
                className="space-y-5"
                autoComplete="off"
              >

                {/* IMAGE */}

                <div>

                  <label
                    htmlFor="profileImage"
                    className="mb-2 block text-[15px] font-semibold text-[#171717]"
                  >
                    Image
                  </label>

                  <input
                    id="profileImage"
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={changeProfileImage}
                    className="w-full border border-[#ececec] bg-white px-4 py-3 text-[15px] text-[#5c6773] outline-none transition file:mr-4 file:border-0 file:bg-[#c09578] file:px-5 file:py-2 file:font-semibold file:text-white focus:border-[#c09578]"
                  />

                </div>

                {/* NAME */}

                <div>

                  <label
                    htmlFor="name"
                    className="mb-2 block text-[15px] font-semibold text-[#171717]"
                  >
                    Name*
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    defaultValue={
                      data?.name || ""
                    }
                    className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                  />

                </div>

                {/* EMAIL */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-[15px] font-semibold text-[#171717]"
                  >
                    Email*
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={
                      data?.email || ""
                    }
                    readOnly
                    className="h-[52px] w-full border border-[#ececec] bg-[#faf8f6] px-4 py-3 text-[#5c6773] outline-none transition focus:border-[#c09578]"
                  />

                </div>

                {/* PHONE */}

                <div>

                  <label
                    htmlFor="mobileNumber"
                    className="mb-2 block text-[15px] font-semibold text-[#171717]"
                  >
                    Mobile Number*
                  </label>

                  <input
                    id="mobileNumber"
                    name="phone"
                    type="tel"
                    maxLength={15}
                    defaultValue={
                      data?.phone || ""
                    }
                    className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                  />

                </div>

                {/* ADDRESS */}

                <div>

                  <label
                    htmlFor="address"
                    className="mb-2 block text-[15px] font-semibold text-[#171717]"
                  >
                    Address*
                  </label>

                  <input
                    id="address"
                    name="address"
                    type="text"
                    defaultValue={
                      data?.address || ""
                    }
                    className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
                  />

                </div>

                {/* UPDATE BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-[52px] items-center justify-center bg-[#c09578] px-9 text-[15px] font-semibold uppercase tracking-wide text-white transition hover:bg-[#171717] disabled:opacity-50"
                >

                  {
                    loading
                      ? "Updating..."
                      : "Update"
                  }

                </button>

              </form>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
}
