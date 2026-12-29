import type { Metadata } from "next";
import { LandingView } from "@/modules/landing/LandingView";

export const metadata: Metadata = {
  title: "SIMS: Scholarships & Internships Management System",
  description:
    "Check your eligibility for scholarships and internships, prepare your CV and motivation letters, and track every deadline in one place.",
};

export default function LandingPage() {
  return <LandingView />;
}
