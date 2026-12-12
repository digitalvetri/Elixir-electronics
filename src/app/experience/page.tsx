import type { Metadata } from "next";
import { Experience } from "@/components/experience/Experience";
import { ClosingCall } from "@/components/site/ClosingCall";

export const metadata: Metadata = {
  title: "Walk through a connected office",
  description:
    "Scroll through a working office protected by Elixir Electronics: a PTZ camera on patrol, fingerprint access to a maglocked door, smoke detection in the pantry and a security room that sees it all.",
};

export default function ExperiencePage() {
  return (
    <>
      <Experience />
      <ClosingCall />
    </>
  );
}
