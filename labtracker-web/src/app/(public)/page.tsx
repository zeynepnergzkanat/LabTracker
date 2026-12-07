import Link from "next/link";

const steps = [
  {
    title: "1. Başvurun",
    text: "Formu doldurun, numune türünü ve istediğiniz analizi yazın. Hesap açmanız gerekmez.",
  },
  {
    title: "2. Takip edin",
    text: "Size verilen takip numarası ve e-postanızla başvurunuzun durumuna bakın.",
  },
  {
    title: "3. Raporu indirin",
    text: "Rapor hazır olunca e-postanıza gelen kodla PDF raporu indirin.",
  },
];

export default function HomePage() {
  return (
    <div className="py-8 text-center">
      <h1 className="mb-3 text-3xl font-bold">Numune Başvuru ve Takip</h1>
      <p className="mx-auto mb-10 max-w-xl text-slate-600">
        Hesap açmadan laboratuvar analizi için numune başvurusu yapın, takip
        numaranızla başvurunuzun durumunu izleyin ve hazır olduğunda raporunuzu
        indirin.
      </p>
      <div className="mx-auto mb-14 grid max-w-xl gap-4 sm:grid-cols-2">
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

      <h2 className="mb-4 text-lg font-semibold">Nasıl çalışır?</h2>
      <div className="grid gap-4 text-left sm:grid-cols-3">
        {steps.map((s) => (
          <div
            key={s.title}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <h3 className="mb-1 font-semibold text-emerald-700">{s.title}</h3>
            <p className="text-sm text-slate-600">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
