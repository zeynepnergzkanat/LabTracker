"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/authSlice";
import Button from "@/components/ui/Button";

// Panel sayfalarını korur: giriş yoksa giriş sayfasına yönlendirir.
export default function PanelLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token, hydrated, displayName, email } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (hydrated && !token) router.replace("/yonetim/giris");
  }, [hydrated, token, router]);

  if (!hydrated || !token) return null;

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/yonetim" className="font-semibold text-emerald-700">
            LabTracker Panel
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-600">{displayName ?? email}</span>
            <Button
              variant="secondary"
              onClick={() => {
                dispatch(logout());
                router.replace("/yonetim/giris");
              }}
            >
              Çıkış
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </>
  );
}
