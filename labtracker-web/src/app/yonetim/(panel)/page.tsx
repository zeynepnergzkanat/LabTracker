"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchApplications } from "@/store/applicationsSlice";
import {
  allStatuses,
  formatDate,
  sampleTypeLabels,
  statusLabels,
} from "@/lib/labels";
import StatusBadge from "@/components/StatusBadge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

const PAGE_SIZE = 10;

export default function ApplicationsListPage() {
  const dispatch = useAppDispatch();
  const { list, listLoading, listError } = useAppSelector((s) => s.applications);

  // Formdaki değerler ile uygulanmış filtreler ayrı tutulur: "Ara"ya basınca uygulanır
  const [draft, setDraft] = useState({ search: "", status: "", from: "", to: "" });
  const [applied, setApplied] = useState(draft);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchApplications({ ...applied, page, pageSize: PAGE_SIZE }));
  }, [dispatch, applied, page]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setApplied(draft);
  }

  function handleReset() {
    const empty = { search: "", status: "", from: "", to: "" };
    setDraft(empty);
    setApplied(empty);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(list.totalCount / PAGE_SIZE));

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Başvurular</h1>

      <form
        onSubmit={handleSearch}
        className="mb-4 grid gap-x-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Input
          id="search"
          label="Takip No"
          placeholder="NMN-2026-..."
          value={draft.search}
          onChange={(e) => setDraft({ ...draft, search: e.target.value })}
        />
        <Select
          id="status"
          label="Durum"
          value={draft.status}
          onChange={(e) => setDraft({ ...draft, status: e.target.value })}
        >
          <option value="">Tümü</option>
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </Select>
        <Input
          id="from"
          label="Başlangıç tarihi"
          type="date"
          value={draft.from}
          onChange={(e) => setDraft({ ...draft, from: e.target.value })}
        />
        <Input
          id="to"
          label="Bitiş tarihi"
          type="date"
          value={draft.to}
          onChange={(e) => setDraft({ ...draft, to: e.target.value })}
        />
        <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-4">
          <Button type="submit">Ara</Button>
          <Button variant="secondary" onClick={handleReset}>
            Temizle
          </Button>
        </div>
      </form>

      {listError && (
        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {listError}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-2">Takip No</th>
              <th className="px-4 py-2">Tarih</th>
              <th className="px-4 py-2">Ad Soyad</th>
              <th className="px-4 py-2">Numune Türü</th>
              <th className="px-4 py-2">Durum</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {list.items.map((a) => (
              <tr key={a.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-2 font-medium">{a.trackingNumber}</td>
                <td className="px-4 py-2">{formatDate(a.createdAt)}</td>
                <td className="px-4 py-2">{a.applicantName}</td>
                <td className="px-4 py-2">{sampleTypeLabels[a.sampleType]}</td>
                <td className="px-4 py-2">
                  <StatusBadge status={a.status} />
                </td>
                <td className="px-4 py-2 text-right">
                  <Link
                    href={`/yonetim/basvuru/${a.id}`}
                    className="text-emerald-700 hover:underline"
                  >
                    Detay
                  </Link>
                </td>
              </tr>
            ))}
            {!listLoading && list.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Kayıt bulunamadı.
                </td>
              </tr>
            )}
            {listLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Yükleniyor...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-slate-600">
          Toplam {list.totalCount} kayıt - Sayfa {page} / {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Önceki
          </Button>
          <Button
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Sonraki
          </Button>
        </div>
      </div>
    </div>
  );
}
