import type { Metadata } from "next";
import { ThankYou } from "./ThankYou";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Thank you | Admissions enquiry received",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
};

export default function Page() {
  return (
    <>
      <Header />
      <main id="main" className="min-h-[80dvh] pt-[68px]">
        <ThankYou />
      </main>
    </>
  );
}
