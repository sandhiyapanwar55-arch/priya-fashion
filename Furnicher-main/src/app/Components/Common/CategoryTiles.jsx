/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { categoryHref, categoryImage } from "../../lib/categoryCatalog";

export default function CategoryTiles({ categories, level }) {
  return (
    <div className="saree-collections">
      {categories.map((category) => (
        <Link className="saree-collection" key={category._id} href={categoryHref(category, level)} prefetch={false}>
          <img src={categoryImage(category, level)} alt="" loading="lazy" />
          <span>{category.name}</span>
        </Link>
      ))}
    </div>
  );
}
