"use client";

import { authClient } from "@/lib/auth-client";
import Loader from "@/components/Loader";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function CustomerProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || !session) return <Loader label="Loading profile..." />;

  return <ProfileForm user={session.user} />;
}