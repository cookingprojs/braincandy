import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = { title: "Your treats · BrainCandy" };

export default function ProfilePage() {
  return (
    <>
      <SiteHeader />
      <ProfileView />
    </>
  );
}
