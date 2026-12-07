"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import api from "@/lib/api";
import {
  getBlobErrorMessage,
  getErrorMessage,
  getFieldErrors,
} from "@/lib/errors";
import type { FieldErrors } from "@/lib/errors";
import { formatDate } from "@/lib/labels";
import { saveBlob } from "@/lib/download";
import type { TrackingStatus } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import StatusSteps from "@/components/StatusSteps";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function LookupPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingStatus | null>(null);

  // Rapor indirme (e-posta ile gelen tek kullanımlık kod)
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [reportInfo, setReportInfo] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportBusy, setReportBusy] = useState(false);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setErrors({});
    setResult(null);
    setCodeSent(false);
    setCode("");
    setReportInfo(null);
    setReportError(null);
    try {
      const res = await api.post<TrackingStatus>("/api/tracking/lookup", {
        trackingNumber: trackingNumber.trim(),
        email: email.trim(),
      });
      setResult(res.data);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function requestCode() {
    setReportBusy(true);
    setReportError(null);
    setReportInfo(null);
    try {
      const res = await api.post<{ message: string }>(
        "/api/tracking/report/request-code",
        { trackingNumber: trackingNumber.trim(), email: email.trim() }
      );
      setCodeSent(true);
      setReportInfo(res.data.message);
    } catch (err) {
      setReportError(getErrorMessage(err));
    } finally {
      setReportBusy(false);
    }
  }

  async function downloadReport(e: FormEvent) {
    e.preventDefault();
    setReportBusy(true);
    setReportError(null);
    setReportInfo(null);
    try {
      const res = await api.post<Blob>(
        "/api/tracking/report/download",
        {
          trackingNumber: trackingNumber.trim(),
          email: email.trim(),
          code: code.trim(),
        },
        { responseType: "blob" }
      );
      saveBlob(res.data, `${trackingNumber.trim()}-rapor.pdf`);
      setReportInfo("Rapor indirildi. Kod tek kullanımlıktı; yeniden indirmek için yeni kod isteyin.");
      setCodeSent(false);
      setCode("");
    } catch (err) {
      setReportError(await getBlobErrorMessage(err));
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Başvuru Sorgula</h1>
      <p className="mb-6 text-sm text-slate-600">
        Takip numaranızı ve başvuruda kullandığınız e-posta adresini girin.
      </p>

      <form
        onSubmit={handleLookup}
        noValidate
        className="mb-6 rounded-lg border border-slate-200 bg-white p-6"
      >
        {error && (
          <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <Input
          id="trackingNumber"
          label="Takip Numarası"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          error={errors.trackingNumber}
        />
        <Input
          id="email"
          label="E-posta"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Sorgulanıyor..." : "Sorgula"}
        </Button>
      </form>

      {result && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{result.trackingNumber}</h2>
            <StatusBadge status={result.status} />
          </div>

          <div className="mb-6">
            <StatusSteps status={result.status} />
          </div>

          <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Başvuru tarihi</dt>
              <dd>{formatDate(result.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Numune teslim tarihi</dt>
              <dd>{formatDate(result.sampleReceivedAt)}</dd>
            </div>
          </dl>

          {result.customerMessage && (
            <div className="mb-4 rounded-md bg-slate-50 px-4 py-3 text-sm">
              <p className="mb-1 font-medium">Laboratuvar notu</p>
              <p className="whitespace-pre-line">{result.customerMessage}</p>
            </div>
          )}

          {result.reportAvailable && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 font-semibold">Sonuç Raporu</h3>
              <p className="mb-3 text-sm text-slate-600">
                Raporu indirmek için başvuru e-postanıza bir doğrulama kodu
                göndeririz.
              </p>

              {reportError && (
                <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {reportError}
                </p>
              )}
              {reportInfo && (
                <p className="mb-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  {reportInfo}
                </p>
              )}

              {!codeSent ? (
                <Button onClick={requestCode} disabled={reportBusy}>
                  {reportBusy ? "Gönderiliyor..." : "Doğrulama Kodu Gönder"}
                </Button>
              ) : (
                <form onSubmit={downloadReport} noValidate>
                  <Input
                    id="code"
                    label="6 haneli doğrulama kodu"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <div className="flex items-center gap-4">
                    <Button type="submit" disabled={reportBusy}>
                      {reportBusy ? "Kontrol ediliyor..." : "Raporu İndir"}
                    </Button>
                    <Button
                      variant="link"
                      onClick={requestCode}
                      disabled={reportBusy}
                    >
                      Yeni kod gönder
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
