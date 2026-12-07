"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";

function Confirmation() {
  const params = useSearchParams();
  const no = params.get("no");
  const address = params.get("address");
  const instructions = params.get("instructions");
  const [copied, setCopied] = useState(false);

  async function copyNumber() {
    if (!no) return;
    try {
      await navigator.clipboard.writeText(no);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Kopyalama izni yoksa kullanıcı numarayı elle kopyalayabilir
    }
  }

  if (!no) {
    return (
      <p className="text-slate-600">
        Gösterilecek bir başvuru yok.{" "}
        <Link href="/basvuru" className="text-emerald-700 underline">
          Yeni başvuru yapın
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-emerald-200 bg-white p-6">
      <h1 className="mb-1 text-2xl font-bold text-emerald-700">
        Başvurunuz alındı
      </h1>
      <p className="mb-5 text-sm text-slate-600">
        Bilgilendirme e-postası adresinize gönderildi.
      </p>

      <p className="text-sm text-slate-500">Takip numaranız</p>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <p className="text-3xl font-bold tracking-wide">{no}</p>
        <Button variant="secondary" onClick={copyNumber}>
          {copied ? "Kopyalandı ✓" : "Kopyala"}
        </Button>
      </div>

      <h2 className="mb-1 font-semibold">Numune gönderim adresi</h2>
      <p className="mb-4 whitespace-pre-line text-sm">{address}</p>

      <h2 className="mb-1 font-semibold">Gönderim talimatı</h2>
      <p className="mb-6 whitespace-pre-line text-sm">{instructions}</p>

      <Link
        href="/sorgula"
        className="text-sm text-emerald-700 underline hover:text-emerald-800"
      >
        Başvuru durumunu sorgula
      </Link>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={null}>
      <Confirmation />
    </Suspense>
  );
}
