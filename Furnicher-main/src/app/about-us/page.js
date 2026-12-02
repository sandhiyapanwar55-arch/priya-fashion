import Link from "next/link";

export const metadata = { title: "Our Story | Priya Fashion", description: "Discover the Indian weaving traditions behind Priya Fashion Saree Boutique." };

export default function AboutPage() {
  return (
    <main className="saree-home">
      <section className="saree-story">
        <div className="saree-shell saree-story-grid">
          <img src="/images/saree/loom.jpg" alt="Hands weaving red silk on a wooden loom" />
          <div>
            <p className="saree-kicker">Our story</p>
            <h1>Every drape begins with a thread</h1>
            <p>From the glint of gold zari to the fall of a silk pallu, the details of a saree tell the story of its weave. Priya Fashion brings those details into focus through collections for weddings, festivals and everyday wear.</p>
            <Link className="saree-button saree-outline" href="/#collections">Explore the collections</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
