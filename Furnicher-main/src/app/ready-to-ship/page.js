import ReadyToShipListing from "../Components/ReadyToShip/ReadyToShipListing";
import { getReadyToShipProductsData } from "../lib/readyToShip";

export const dynamic = "force-dynamic";

export default async function ReadyToShipPage() {
  let readyToShipData;

  try {
    readyToShipData = await getReadyToShipProductsData();
  } catch (error) {
    console.error("Ready To Ship Page Error:", error);
    readyToShipData = {
      success: false,
      products: [],
      filters: {
        colors: [],
        materials: [],
        categories: [],
      },
    };
  }

  return (
    <ReadyToShipListing
      initialData={readyToShipData}
    />
  );
}
