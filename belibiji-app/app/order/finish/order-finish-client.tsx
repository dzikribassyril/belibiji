"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";

const STATUS_CONFIG: Record<
  string,
  { title: string; description: string; badge: string; tone: string; icon: string }
> = {
  success: {
    title: "Pembayaran Berhasil",
    description: "Terima kasih! Pesananmu sudah kami terima dan akan diproses.",
    badge: "bg-green-100 text-green-800",
    tone: "bg-green-50 border-green-200",
    icon: "OK",
  },
  pending: {
    title: "Pembayaran Diproses",
    description: "Pembayaran sedang diverifikasi. Kamu bisa cek statusnya di riwayat pesanan.",
    badge: "bg-yellow-100 text-yellow-800",
    tone: "bg-yellow-50 border-yellow-200",
    icon: "WAIT",
  },
  failed: {
    title: "Pembayaran Gagal",
    description: "Pembayaran tidak berhasil. Silakan coba lagi melalui riwayat pesanan.",
    badge: "bg-red-100 text-red-800",
    tone: "bg-red-50 border-red-200",
    icon: "X",
  },
  unknown: {
    title: "Status Pembayaran",
    description: "Kami menerima informasi pembayaran. Silakan cek status terbaru di riwayat pesanan.",
    badge: "bg-gray-100 text-gray-800",
    tone: "bg-gray-50 border-gray-200",
    icon: "INFO",
  },
};

type PaymentContext = {
  kind: "order" | "donation" | "unknown";
  id: string | null;
  rawId: string | null;
};

function resolvePaymentContext(raw: string | null): PaymentContext {
  if (!raw) {
    return { kind: "unknown", id: null, rawId: null };
  }

  if (raw.startsWith("DONATION-")) {
    return { kind: "donation", id: raw.replace(/^DONATION-/, ""), rawId: raw };
  }

  if (raw.startsWith("ORDER-")) {
    return { kind: "order", id: raw.replace(/^ORDER-/, ""), rawId: raw };
  }

  return { kind: "unknown", id: null, rawId: raw };
}

function resolveStatusKey(raw: string | null) {
  if (!raw) {
    return "unknown";
  }

  const value = raw.toLowerCase();
  if (["settlement", "capture", "success", "paid"].includes(value)) {
    return "success";
  }
  if (["pending", "process"].includes(value)) {
    return "pending";
  }
  if (["deny", "cancel", "expire", "failed", "failure"].includes(value)) {
    return "failed";
  }

  return "unknown";
}

export default function OrderFinishClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawOrderId = searchParams.get("order_id") || searchParams.get("orderId");
  const paymentContext = resolvePaymentContext(rawOrderId);
  const orderId = paymentContext.kind === "order" ? paymentContext.id : null;
  const transactionId = searchParams.get("transaction_id");
  const paymentType = searchParams.get("payment_type");
  const statusRaw = searchParams.get("transaction_status") || searchParams.get("status");

  const statusKey = resolveStatusKey(statusRaw);
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.unknown;

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      <main className="px-5 py-16 max-w-3xl mx-auto">
        <div className={`border rounded-2xl p-8 shadow-sm ${statusConfig.tone}`}>
          <div className="flex items-start gap-4">
            <div className="text-4xl">{statusConfig.icon}</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{statusConfig.title}</h1>
              <p className="text-gray-700 mt-2">{statusConfig.description}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusConfig.badge}`}>
              {statusRaw ? statusRaw.replace(/_/g, " ") : "status tidak diketahui"}
            </span>
            {paymentType && (
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-white text-gray-700 border border-gray-200">
                {paymentType.replace(/_/g, " ")}
              </span>
            )}
          </div>

          {(rawOrderId || transactionId) && (
            <div className="mt-6 space-y-2 text-sm text-gray-700">
              {rawOrderId && (
                <p>
                  <span className="text-gray-500">Order ID:</span> {rawOrderId}
                </p>
              )}
              {transactionId && (
                <p>
                  <span className="text-gray-500">Transaction ID:</span> {transactionId}
                </p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {orderId && (
              <button
                onClick={() => router.push(`/order/${orderId}`)}
                className="px-5 py-3 rounded-lg bg-green-500 text-white font-semibold hover:bg-green-600 transition"
              >
                Lihat Detail Pesanan
              </button>
            )}
            <button
              onClick={() =>
                router.push(
                  paymentContext.kind === "donation"
                    ? "/donation-history"
                    : "/order/order-history"
                )
              }
              className="px-5 py-3 rounded-lg bg-white text-green-600 font-semibold border border-green-200 hover:bg-green-50 transition"
            >
              {paymentContext.kind === "donation" ? "Riwayat Donasi" : "Riwayat Pesanan"}
            </button>
            <button
              onClick={() => router.push("/marketplace")}
              className="px-5 py-3 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition"
            >
              Lanjut Belanja
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
