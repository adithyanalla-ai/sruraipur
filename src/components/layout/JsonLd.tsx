import { university, site } from "@/config/university";
import { contact } from "@/config/contact";
import { faqs } from "@/config/faqs";
import { images } from "@/config/assets";

/** Structured data. Contains only facts present in approved configuration. */
export function JsonLd() {
  const sameAs = [university.website, ...Object.values(contact.social)].filter(Boolean);
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: university.name,
    alternateName: university.shortName,
    url: university.website,
    address: {
      "@type": "PostalAddress",
      ...(university.address ? { streetAddress: university.address.street, postalCode: university.address.postalCode } : {}),
      addressLocality: university.address?.locality ?? university.city,
      addressRegion: university.state,
      addressCountry: "IN",
    },
    sameAs,
  };
  org.logo = `${site.url}${images.logo.src}`;
  org.image = `${site.url}/images/brand/og-image.jpg`;
  if (contact.phone || contact.email) {
    org.contactPoint = {
      "@type": "ContactPoint",
      contactType: "admissions",
      ...(contact.phone ? { telephone: contact.phone } : {}),
      ...(contact.email ? { email: contact.email } : {}),
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    };
  }
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: site.title,
    description: site.description,
    url: site.url,
    inLanguage: "en-IN",
    about: { "@type": "CollegeOrUniversity", name: university.name },
  };
  return (
    <>
      {[org, faq, page].map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }} />
      ))}
    </>
  );
}
