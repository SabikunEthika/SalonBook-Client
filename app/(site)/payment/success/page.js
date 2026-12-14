import { Suspense } from "react";
import PaymentSuccess from "@/components/PaymentSuccess";
import Loader from "@/components/Loader";

export const metadata = {
  title: "Payment Successful - SalonBook",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Loader label="Loading..." />}>
      <PaymentSuccess />
    </Suspense>
  );
}