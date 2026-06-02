import { Suspense } from "react";
import OrderFinishClient from "./order-finish-client";

export default function OrderFinishPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-green-50" />}>
      <OrderFinishClient />
    </Suspense>
  );
}
