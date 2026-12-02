import Link from "next/link";

export default function CollectionSection() {
  const collections = [
    {
      href: "/ready-to-ship",
      eyebrow: "Ready Spaces",
      title: "Living Room",
      image:
        "https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/124ad5ba-005d-4b47-a707-a9a87033833a-1670180400.webp",
    },
    {
      href: "/categories/wooden-sofa-sets",
      eyebrow: "Bestselling",
      title: "Sofa Collection",
      image:
        "https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/0d588bec-d9a0-4645-8e7a-b49ef67b34be-1670180400.webp",
    },
    {
      href: "/ready-to-ship",
      eyebrow: "Limited Offers",
      title: "Accent Chairs",
      image:
        "https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/08e20925-4e58-4ad3-bbb9-b037d6da2466-1670180400.webp",
    },
  ];

  return (
    <section className="site-section site-section-white">
      <div className="site-container">
        <div className="mb-9 text-center reveal-up">
          <p className="section-kicker">Shop by Room</p>
          <h2 className="section-title mt-2">Designed for Everyday Living</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection, index) => (
            <div
              key={collection.title}
              className="group reveal-up"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <Link
                href={collection.href}
                className="relative block min-h-[250px] overflow-hidden rounded-[8px] bg-[#f2eee8] shadow-[0_14px_34px_rgba(73,44,24,0.08)] md:min-h-[310px]"
              >
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/48 via-black/10 to-white/18" />
                <div className="absolute inset-x-7 bottom-7 z-10 text-left text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0c4a1]">
                    {collection.eyebrow}
                  </p>
                  <h3 className="mt-2 text-[28px] font-bold leading-none">
                    {collection.title}
                  </h3>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
