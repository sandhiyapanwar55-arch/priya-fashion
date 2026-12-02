"use client";

import { ChevronDown, Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCartById } from "../../slice/cartSLise";
import { fetchWishlist } from "../../slice/wishlistSlice";
import HeaderActions from "./HeaderActions";
import { categoryHref, categoryImage, getCategoryTree } from "../../lib/categoryCatalog";

const links = [["Home", "/"], ["Sarees", "/product-search"], ["New Arrivals", "/#new-arrivals"], ["About Us", "/about-us"]];

/* eslint-disable @next/next/no-img-element */
function CollectionMenu({ categories, loading, unavailable, close }) {
  return (
    <>
      <Link href="/#collections" onClick={close}>All collections</Link>
      {loading && <p role="status">Loading collections…</p>}
      {unavailable && <p role="status">Collections are temporarily unavailable.</p>}
      <div className="saree-mega-grid">
        {categories.map((parent) => (
          <div key={parent._id}>
            <Link className="saree-mega-parent" href={categoryHref(parent, "parentCategory")} prefetch={false} onClick={close}>
              <img src={categoryImage(parent, "parentCategory")} alt="" loading="lazy" />
              <strong>{parent.name}</strong>
            </Link>
            {parent.videoUrl && <Link href={`${categoryHref(parent, "parentCategory")}#collection-video`} prefetch={false} onClick={close}>Watch video</Link>}
            {parent.subcategories.map((child) => (
              <div key={child._id} className="saree-mega-branch">
                <Link href={categoryHref(child, "subcategory")} prefetch={false} onClick={close}><strong>{child.name}</strong></Link>
                {child.subSubcategories.length > 0 && (
                  <ul>
                    {child.subSubcategories.map((leaf) => (
                      <li key={leaf._id}><Link href={categoryHref(leaf, "subsubcategory")} prefetch={false} onClick={close}>{leaf.name}</Link></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

export default function SareeHeader() {
  const [menu, setMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [categories, setCategories] = useState([]);
  const [collectionsStatus, setCollectionsStatus] = useState("loading");
  const dispatch = useDispatch();
  const token = useSelector((state) => state.userStore.token);
  const pathname = usePathname();
  const account = token ? "/my-dashboard" : "/login-register";
  const toggle = (panel) => setMenu((open) => open === panel ? null : panel);
  const close = () => setMenu(null);
  const collectionsOpen = menu === "collections" || menu === "menu";

  useEffect(() => {
    if (!collectionsOpen) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
    getCategoryTree(signal).then((tree) => {
      if (controller.signal.aborted) return;
      setCategories(tree);
      setCollectionsStatus("ready");
    }).catch(() => {
      if (controller.signal.aborted) return;
      setCategories([]);
      setCollectionsStatus("unavailable");
    });
    return () => controller.abort();
  }, [collectionsOpen]);

  const collectionMenu = <CollectionMenu categories={categories} loading={collectionsStatus === "loading"} unavailable={collectionsStatus === "unavailable"} close={close} />;

  useEffect(() => {
    if (token) {
      dispatch(fetchCartById());
      dispatch(fetchWishlist());
    }
  }, [token, dispatch]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`saree-header ${scrolled ? "saree-header-scrolled" : ""}`} onKeyDown={(event) => event.key === "Escape" && setMenu(null)}>
      <div className="saree-announcement">
        <Link href="/#new-arrivals" onClick={() => setMenu(null)}>Discover new arrivals</Link>
        <Link href="/product-search?offer=sale" onClick={() => setMenu(null)}>Shop special offers</Link>
        <Link href="/frequently-questions#shipping" onClick={() => setMenu(null)}>Free shipping information</Link>
      </div>
      <div className="saree-shell saree-nav">
        <button type="button" className="saree-nav-icon saree-mobile-toggle" aria-label="Menu" aria-controls="saree-mobile-nav" aria-expanded={menu === "menu"} onClick={() => toggle("menu")}>{menu === "menu" ? <X size={22} /> : <Menu size={22} />}</button>
        <Link className="saree-wordmark" href="/" onClick={() => setMenu(null)}>Priya Fashion<span>Saree Boutique</span></Link>
        <nav className="saree-desktop-nav" aria-label="Main navigation">
          {links.slice(0, 2).map(([label, href]) => <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
          <button type="button" className="saree-collections-toggle" aria-controls="saree-mega-menu" aria-expanded={menu === "collections"} onClick={() => toggle("collections")}>Collections <ChevronDown size={15} /></button>
          {links.slice(2).map(([label, href]) => <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
        </nav>
        <div className="saree-header-actions">
          <button type="button" className="saree-nav-icon" aria-label="Search sarees" aria-expanded={menu === "search"} aria-controls="saree-nav-search" onClick={() => toggle("search")}><Search size={20} /></button>
          <Link className="saree-nav-icon saree-desktop-account" aria-label="My account" href={account} onClick={() => setMenu(null)}><UserRound size={20} /></Link>
          <HeaderActions />
        </div>
      </div>
      <nav id="saree-mega-menu" className="saree-shell saree-mega-menu" aria-label="Collections" hidden={menu !== "collections"}>
        {menu === "collections" && collectionMenu}
      </nav>
      <nav id="saree-mobile-nav" className="saree-shell saree-mobile-nav" aria-label="Mobile navigation" hidden={menu !== "menu"}>
        {[...links, ["My Account", account], ["Ready to Ship", "/ready-to-ship"], ["Contact Us", "/contact-us"]].map(([label, href]) => <Link key={href} href={href} onClick={() => setMenu(null)}>{label}</Link>)}
        {menu === "menu" && <div className="saree-mobile-collections">{collectionMenu}</div>}
      </nav>
      <div id="saree-nav-search" className="saree-shell saree-search-panel" hidden={menu !== "search"}>
        {menu === "search" && <form action="/product-search"><input type="search" name="search" placeholder="Search sarees, weaves or occasions" aria-label="Search sarees, weaves or occasions" onKeyDown={(event) => event.key === "Escape" && setMenu(null)} /><button className="saree-button">Search</button></form>}
      </div>
    </header>
  );
}

