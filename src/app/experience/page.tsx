import type { Metadata } from "next";
import { Exhibit } from "@/components/exhibit/Exhibit";
import { ClosingCall } from "@/components/site/ClosingCall";

export const metadata: Metadata = {
  title: "Explore the products in 3D",
  description:
    "Scroll through four security products, one at a time: a ZKTeco 4 MP dome camera, the eSSL X990 fingerprint terminal, the eSSL KR500E RFID reader and how a smoke detector senses smoke.",
};

export default function ExperiencePage() {
  return (
    <>
      <Exhibit />
      <ClosingCall />
    </>
  );
}
