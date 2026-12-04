import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "BrainCandy: make books feel like a treat again",
  description:
    "BrainCandy brings together literature, animation, theatre, streaming entertainment and digital reading for an entirely different way to experience books.",
};

export default function WelcomePage() {
  return <Landing />;
}
