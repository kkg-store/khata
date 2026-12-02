import type { Metadata } from "next";
import { LandingNotFound } from "@/features/landing/LandingNotFound";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function UrduNotFoundPage() {
  return <LandingNotFound locale="ur" />;
}
