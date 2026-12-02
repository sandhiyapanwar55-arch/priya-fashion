export default function AboutStorySection() {
  return (
    <section className="px-4 py-14 md:py-20">
      <div className="mx-auto max-w-[1640px]">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="bg-[#faf8f6] px-7 py-8">
            <img
              src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/dbfbc372-1550-40ef-a372-19566e1776b2-1671213170.jpg"
              alt="What we do"
              width={520}
              height={320}
              className="h-56 w-full object-cover"
            />
            <h3 className="mt-6 text-[24px] font-semibold text-[#171717]">
              What Do We Do?
            </h3>
            <p className="mt-4 text-[16px] leading-8 text-[#5c6773]">
              Mirum est notare quam littera gothica, quam nunc putamus parum
              claram, anteposuerit litterarum formas humanitatis.
            </p>
          </div>
          <div className="bg-[#faf8f6] px-7 py-8">
            <img
              src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/0eb1dffc-23c4-4a66-bb02-f5028e3658d3-1671213170.jpg"
              alt="Our mission"
              width={520}
              height={320}
              className="h-56 w-full object-cover"
            />
            <h3 className="mt-6 text-[24px] font-semibold text-[#171717]">
              Our Mission
            </h3>
            <p className="mt-4 text-[16px] leading-8 text-[#5c6773]">
              Mirum est notare quam littera gothica, quam nunc putamus parum
              claram, anteposuerit litterarum formas humanitatis.
            </p>
          </div>
          <div className="bg-[#faf8f6] px-7 py-8">
            <img
              src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/028a3c98-0fb9-4fc0-8e7c-0076d254de41-1671213170.jpg"
              alt="History of us"
              width={520}
              height={320}
              className="h-56 w-full object-cover"
            />
            <h3 className="mt-6 text-[24px] font-semibold text-[#171717]">
              History Of Us
            </h3>
            <p className="mt-4 text-[16px] leading-8 text-[#5c6773]">
              Mirum est notare quam littera gothica, quam nunc putamus parum
              claram, anteposuerit litterarum formas humanitatis.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
