export default function AboutIntroSection() {
  return (
    <section className="px-4 py-14 md:py-20">
      <div className="mx-auto grid max-w-[1640px] gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative min-h-[320px] overflow-hidden rounded-sm">
          <img
            src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/983cc349-1718-4290-b7cd-c8eb20459536-1671213069.jpg"
            alt="Welcome to Monsta"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-[#c09578]">
            About Furniture
          </p>
          <h2 className="mt-4 text-[34px] font-semibold text-[#171717] md:text-[42px]">
            Welcome to Monsta!
          </h2>
          <p className="mt-6 text-[17px] leading-8 text-[#5c6773]">
            Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse
            molestie consequat, vel illum dolore eu feugiat nulla facilisis at
            vero eros et accumsan.
          </p>
          <p className="mt-4 text-[17px] leading-8 text-[#5c6773]">
            Nam liber tempor cum soluta nobis eleifend option congue nihil
            imperdiet doming id quod mazim placerat facer possim assum.
          </p>
        </div>
      </div>
    </section>
  );
}
