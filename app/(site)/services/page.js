import { Suspense } from "react";
import ServicesBrowser from "@/components/ServicesBrowser";
import Loader from "@/components/Loader";

export const metadata = {
  title: "Browse Services - SalonBook",
};

export default function ServicesPage() {
  return (
    <Suspense fallback={<Loader label="Loading services..." />}>
      <ServicesBrowser />
    </Suspense>
  );
}