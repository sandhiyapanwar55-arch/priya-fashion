import Link from "next/link";

const faqs = [
  ["shipping", "How do I check free shipping and delivery?", "Check the delivery charges and availability for your address before placing your order. Contact customer care if you need help confirming eligibility."],
  ["returns", "How do I ask about a return?", "Contact customer care with your order number so the team can confirm eligibility and next steps for your saree."],
  ["product-help", "Can I ask for help choosing a saree?", "Customer care can help with questions about the weave, drape, colour or blouse piece before you order."],
];

export default function FrequentlyQuestionsPage() {
  return (
    <main className="saree-home">
      <section className="saree-shell saree-section">
        <div className="saree-section-heading"><h1>Customer Care</h1></div>
        <div className="saree-faq">
          {faqs.map(([id, question, answer]) => (
            <details key={id} id={id}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <Link className="saree-button" href="/contact-us">Contact us</Link>
        </div>
      </section>
    </main>
  );
}
