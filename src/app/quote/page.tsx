import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/site/Section";
import { QuoteList } from "./QuoteList";

export const metadata: Metadata = {
  title: "Quote list",
  description: "Products you have shortlisted, ready to send for a quotation.",
  alternates: { canonical: "/quote/" },
  robots: { index: false, follow: true },
};

export default function QuotePage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading as="h1" title="Your quote list" lead="Add products as you browse. Send the list on WhatsApp and we reply with a quotation that includes installation." />
      <div className="mt-10">
        <QuoteList />
      </div>
    </Section>
  );
}
