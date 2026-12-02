import { BadgeCheck, Clock3, Globe } from "lucide-react";

export default function ShippingSection() {
  const items = [
    {
      icon: Globe,
      title: "Free Shipping",
      text: "Free shipping on eligible furniture orders.",
    },
    {
      icon: BadgeCheck,
      title: "Assured Quality",
      text: "Carefully checked pieces with dependable finishing.",
    },
    {
      icon: Clock3,
      title: "Online Support",
      text: "Friendly help before and after your purchase.",
    },
  ];

  return (
    <section className="site-section bg-[#fbf7f1]">
      <div className="site-container">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
          {items.map(({ icon: Icon, title, text }, index) => (
            <div
              key={title}
              className="product-card-lift reveal-up flex flex-col items-center justify-center rounded-[8px] border border-[#eadfd4] bg-white px-6 py-10 text-center"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-[#8b572f] text-white">
                <Icon className="h-7 w-7" strokeWidth={1.7} />
              </div>
              <h3 className="mt-6 text-[20px] font-bold text-[#221915]">
                {title}
              </h3>
              <p className="mt-2 max-w-[280px] text-[15px] leading-6 text-[#6f625b]">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
