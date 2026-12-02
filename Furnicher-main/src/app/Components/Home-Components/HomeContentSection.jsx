const categoryGroups = [
  {
    title: "Living Room",
    text: "Sofas, lounge chairs, TV units, coffee tables, bookshelves, consoles and smart storage pieces made for everyday comfort and hosting.",
  },
  {
    title: "Bedroom",
    text: "Beds, bedside tables, wardrobes, dressing tables and study corners that bring calm, warmth and practical storage into your room.",
  },
  {
    title: "Dining & Bar",
    text: "Dining sets, bar cabinets, stools, trolleys and serving units designed for family meals, celebrations and relaxed evenings.",
  },
  {
    title: "Outdoor & Office",
    text: "Durable outdoor seating, work desks, chairs and utility furniture that keep style and function balanced through the day.",
  },
];

const benefits = [
  "Premium wooden and modern furniture",
  "Custom sizes, finishes and fabrics available",
  "Ready to ship options for faster delivery",
  "Free shipping support across India",
  "Bulk furniture solutions for homes, hotels and cafes",
  "Easy assistance from selection to after-sales care",
];

const buyingGuide = [
  "Measure your room before choosing large furniture.",
  "Pick materials and finishes that match your daily use.",
  "Invest first in comfort pieces like beds, sofas and dining chairs.",
  "Keep enough walking space around tables, storage and seating.",
];

export default function HomeContentSection() {
  return (
    <section className="site-section bg-[#fffaf3] pb-20">
      <div className="site-container">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="reveal-up">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#8a552c]">
              Crafted For Indian Homes
            </span>
            <h2 className="mt-3 text-3xl font-black leading-tight text-[#24160f] md:text-4xl">
              Premium furniture that makes every room feel finished.
            </h2>
            <div className="mt-5 space-y-4 text-base leading-8 text-[#6f6258]">
              <p>
                Discover thoughtfully made furniture for modern homes, warm
                heritage interiors and practical family spaces. From solid wood
                classics to clean contemporary designs, every piece is selected
                to bring comfort, durability and a refined look into your home.
              </p>
              <p>
                Whether you are styling a new apartment, refreshing one room or
                planning furniture for a full property, our collections help you
                choose with confidence. Explore ready to ship products for quick
                delivery, or customise details like size, polish, fabric and
                finish for a more personal result.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:pt-8">
            {benefits.map((item) => (
              <div
                key={item}
                className="rounded-lg border border-[#ead8c5] bg-white px-4 py-4 text-sm font-semibold text-[#3b2a20] shadow-[0_12px_30px_rgba(90,58,33,0.08)]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {categoryGroups.map((group) => (
            <article
              key={group.title}
              className="product-card-lift rounded-lg border border-[#ead8c5] bg-white p-5"
            >
              <h3 className="text-lg font-black text-[#24160f]">
                {group.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#6f6258]">
                {group.text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-lg bg-[#3f250f] p-6 text-white md:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#e3bf8f]">
                Buying Guide
              </span>
              <h3 className="mt-3 text-2xl font-black md:text-3xl">
                Choose furniture that looks good and lives well.
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {buyingGuide.map((item, index) => (
                <div
                  key={item}
                  className="rounded-lg border border-white/15 bg-white/8 p-4"
                >
                  <span className="text-sm font-black text-[#e3bf8f]">
                    0{index + 1}
                  </span>
                  <p className="mt-2 text-sm leading-7 text-[#fff7ed]">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
