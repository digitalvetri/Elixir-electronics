import { Reveal, RevealText } from "@/components/motion/Reveal";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { site, whatsappLink } from "@/lib/site";

/** The closing enquiry block shared by the landing page and the walk-through. */
export function ClosingCall() {
  return (
    <>
      <section className="relative overflow-hidden border-t border-line">
        <div className="beam absolute inset-0 opacity-70" aria-hidden />
        <div className="blueprint absolute inset-0" aria-hidden />
        <div className="container-x relative py-28 text-center lg:py-40">
          <RevealText as="h2" text={"Tell us about your site.\nWe will tell you what it needs."} className="display h-chapter mx-auto max-w-4xl font-semibold text-balance" />
          <Reveal as="p" delay={240} className="mx-auto mt-6 max-w-xl text-mist-2 sm:text-lg">
            Send a message with the type of site and roughly how many people or doors. You will hear back the same working day.
          </Reveal>
          <Reveal delay={360} className="mt-10 flex flex-wrap justify-center gap-3">
            <Button href={whatsappLink(`Hello ${site.name}, I would like a site visit. My site is a: `)} external arrow>
              <WhatsAppIcon /> Message on WhatsApp
            </Button>
            <Button href="/contact" variant="ghost" arrow>
              Other ways to reach us
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
