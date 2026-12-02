import { NextResponse } from "next/server";
import { getReadyToShipProductsData } from "../../lib/readyToShip";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const data = await getReadyToShipProductsData(params);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Ready To Ship Route Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load ready to ship products",
        products: [],
        filters: {
          colors: [],
          materials: [],
          categories: [],
        },
      },
      { status: 500 }
    );
  }
}
