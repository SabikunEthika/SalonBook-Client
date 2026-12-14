"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/useApi";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import ServiceForm from "@/components/dashboard/ServiceForm";

export default function EditServicePage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(`/api/services/${id}`);

  if (loading) return <Loader label="Loading service..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return <ServiceForm service={data} />;
}