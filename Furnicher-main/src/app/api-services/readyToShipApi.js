export const getReadyToShipProducts = async (params = {}) => {
  try {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, value);
      }
    });

    const url = `/api/ready-to-ship${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;

    const response = await fetch(url, {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        products: [],
        filters: {
          colors: [],
          materials: [],
          categories: [],
        },
        message: data?.message || "Unable to load ready to ship products",
      };
    }

    return data;

  } catch (error) {
    console.error(
      "Ready To Ship API Error:",
      error
    );

    return {
      success: false,
      products: [],
      filters: {
        colors: [],
        materials: [],
        categories: [],
      },
    };
  }
};
