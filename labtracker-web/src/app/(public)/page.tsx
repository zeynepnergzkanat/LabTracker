import Link from "next/link";

export default function HomePage() {
  return (
    <div className="py-8 text-center">
      <h1 className="mb-3 text-3xl font-bold">Numune Başvuru ve Takip</h1>
      <p className="mx-auto mb-10 max-w-xl text-slate-600">
        Hesap açmadan laboratuvar analizi için numune başvurusu yapın, takip
        numaranızla başvurunuzun durumunu izleyin ve hazır olduğunda raporunuzu
        indirin.
      </p>
      <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
        <Link
          href="/basvuru"
          className="rounded-lg bg-emerald-600 px-6 py-5 text-lg font-medium text-white hover:bg-emerald-700"
        >
          Numune Başvurusu Yap
        </Link>
        <Link
          href="/sorgula"
          className="rounded-lg border border-emerald-600 px-6 py-5 text-lg font-medium text-emerald-700 hover:bg-emerald-50"
        >
          Başvuru Sorgula
        </Link>
      </div>
    </div>
  );
}
