import Link from "next/link";
import { shopContacts } from "../../utils/shopContacts";
import EmailSection from "../Home-Components/EmailSection";

const support = [
  ["Contact Us", "/contact-us"], ["My Account", "/my-dashboard"], ["Track an Order", "/order"], ["Ready to Ship", "/ready-to-ship"],
];

export default async function SareeFooter() {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web/";
  let socials = [];
  try {
    const response = await fetch(`${api.replace(/\/?$/, "/")}footer`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (response.ok) {
      const { footer } = await response.json();
      socials = (footer?.socialLinks || []).filter(({ url }) => /^https?:\/\//i.test(url));
    }
  } catch {
    // Store links remain available when social settings cannot load.
  }

  return (
    <footer className="saree-footer">
      <div className="saree-shell saree-footer-grid">
        <div>
          <Link className="saree-wordmark" href="/">Priya Fashion<span>Saree Boutique</span></Link>
          <p>Discover Indian sarees for everyday rituals and once-in-a-lifetime celebrations.</p>
          <div id="social-links" className="saree-footer-social" aria-label="Social media">
            {socials.map(({ platform, url }) => <a key={platform} href={url} target="_blank" rel="noreferrer">{platform}</a>)}
          </div>
        </div>
        <div><h2>Discover</h2><Link href="/about-us">About Us</Link><Link href="/#collections">Collections</Link><Link href="/#new-arrivals">New Arrivals</Link><Link href="/product-search?offer=sale">Special Offers</Link></div>
        <div><h2>Customer Care</h2>{support.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/frequently-questions">Policies &amp; FAQs</Link>{shopContacts.map(({ name, phone }) => (
          <a key={phone} href={`tel:+91${phone}`}>{name} ? +91 {phone}</a>
        ))}</div>
        <EmailSection />
      </div>
      <div className="saree-shell saree-footer-bottom">© {new Date().getFullYear()} Priya Fashion Saree Boutique</div>
    </footer>
  );
}
