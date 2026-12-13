import type { Metadata } from "next";
import { Exhibit } from "@/components/exhibit/Exhibit";
import { ClosingCall } from "@/components/site/ClosingCall";

export const metadata: Metadata = {
  title: "ZKTeco 4 MP dome camera in 3D",
  alternates: { canonical: "/experience/" },
  description:
    "The ZKTeco 4 MP IP dome camera in 3D: turn it, take it apart, run the zoom and watch its infrared LEDs light the dark.",
};

export default function ExperiencePage() {
  return (
    <>
      <Exhibit />
      <ClosingCall />
    </>
  );
}
