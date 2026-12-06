"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import type { FieldErrors } from "@/lib/errors";
import { formatDateTime } from "@/lib/labels";
import type { InfoRequestPublic } from "@/types";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Textarea from "@/components/ui/Textarea";
import { controlClass } from "@/components/ui/Input";

export default function SendInfoPage() {
  const { token } = useParams<{ token: string }>();

  const [info, setInfo] = useState<InfoRequestPublic | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<InfoRequestPublic>(`/api/info-requests/${token}`)
      .then((res) => {
        if (!cancelled) setInfo(res.data);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(getErrorMessage(err, "Bağlantı geçersiz."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setError(null);

    const data = new FormData();
    data.append("message", message);
    files.forEach((f) => data.append("files", f));

    try {
      const res = await api.post<{ message: string }>(
        `/api/info-requests/${token}`,
        data
      );
      setDone(res.data.message);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-slate-500">Yükleniyor...</p>;

  if (loadError || !info) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-6">
        <h1 className="mb-2 text-xl font-bold text-red-700">Bağlantı geçersiz</h1>
        <p className="text-sm">{loadError}</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-white p-6">
        <h1 className="mb-2 text-xl font-bold text-emerald-700">Teşekkürler</h1>
        <p className="text-sm">{done}</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Bilgi / Belge Gönder</h1>
      <p className="mb-6 text-sm text-slate-600">
        Başvuru: <strong>{info.trackingNumber}</strong>
      </p>

      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
        <p className="mb-1 font-medium">
          Laboratuvarın talebi ({formatDateTime(info.requestedAt)})
        </p>
        <p className="whitespace-pre-line">{info.message}</p>
      </div>

      {!info.canRespond ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm">
          {info.answered
            ? "Bu istek için bilgi daha önce gönderildi."
            : info.expired
              ? "Bağlantının süresi dolmuş. Lütfen laboratuvarla iletişime geçin."
              : "Bu başvuru artık bilgi beklemiyor."}
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-lg border border-slate-200 bg-white p-6"
        >
          {error && (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {errors._form && (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {errors._form}
            </p>
          )}
          <Textarea
            id="message"
            label="Açıklama"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            error={errors.message}
          />
          <FormField
            id="files"
            label="Dosyalar (PDF, JPG, PNG - en fazla 5 dosya, her biri 10 MB)"
            error={errors.files}
          >
            <input
              id="files"
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
              className={controlClass}
            />
          </FormField>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Gönderiliyor..." : "Gönder"}
          </Button>
        </form>
      )}
    </div>
  );
}
