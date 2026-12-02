import { Headphones, Home, Palette } from "lucide-react";

export default function AboutWhyChooseSection() {
  return (
    <section className="bg-white px-4 py-14 md:py-20">
      <div className="mx-auto max-w-[1640px]">
        <h2 className="mb-10 text-center text-[34px] font-semibold text-[#171717] md:text-[42px]">
          Why Chose Us?
        </h2>

        <div className="grid gap-10 lg:grid-cols-[1.55fr_0.9fr] lg:gap-12">
          <div className="grid gap-10 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="text-[#cbb88a]">
                <Home className="h-20 w-20" strokeWidth={1.2} />
              </div>
              <h3 className="mt-6 text-[22px] font-semibold text-[#171717]">
                100% Money Back Guarantee
              </h3>
              <p className="mt-5 max-w-[520px] text-[17px] leading-8 text-[#5c6773]">
                Erat metus sodales eget dolor consectetuer, porta ut purus at
                et alias, nulla ornare velit amet enim
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="text-[#cbb88a]">
                <Headphones className="h-20 w-20" strokeWidth={1.2} />
              </div>
              <h3 className="mt-6 text-[22px] font-semibold text-[#171717]">
                Online Support 24/7
              </h3>
              <p className="mt-5 max-w-[520px] text-[17px] leading-8 text-[#5c6773]">
                Erat metus sodales eget dolor consectetuer, porta ut purus at
                et alias, nulla ornare velit amet enim
              </p>
            </div>

            
          </div>

          <div className="overflow-hidden rounded-[18px]">
            <img
              src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/why_choose_us/d86a55b7-bbd1-4565-86ad-b3463e728fdc-1760712425.jpg"
              alt="Creative design"
              width={530}
              height={600}
              className="h-[600px] min-h-[120px] w-[530px] object-cover"
            />
            <h3 className=" text-[17px] mr-5 font-semibold text-[#171717] text-center">
                Creative-Design

              </h3>
              <p className="  text-[17px] leading-8 text-[#5c6773] text-center">
                Erat metus sodales eget dolor consectetuer, porta ut purus at et alias, nulla ornare velit amet enim God has created everything like air,water,tree and metal


              </p>

          </div>
        </div>
      </div>
    </section>
  );
}
