import Link from "next/link";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-lg font-semibold text-emerald-700">
            LabTracker
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/basvuru" className="hover:underline">
              Başvuru Yap
            </Link>
            <Link href="/sorgula" className="hover:underline">
              Başvuru Sorgula
            </Link>
            <Link href="/yonetim" className="text-slate-500 hover:underline">
              Personel Girişi
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}
