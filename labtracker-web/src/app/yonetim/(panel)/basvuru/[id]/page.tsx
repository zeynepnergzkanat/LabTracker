"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import {
  getBlobErrorMessage,
  getErrorMessage,
  getFieldErrors,
} from "@/lib/errors";
import type { FieldErrors } from "@/lib/errors";
import {
  allowedTransitions,
  canRequestInfoFrom,
  formatDate,
  formatDateTime,
  formatSize,
  sampleTypeLabels,
  statusLabels,
} from "@/lib/labels";
import { saveBlob } from "@/lib/download";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearDetail, fetchApplication } from "@/store/applicationsSlice";
import type { ApplicationStatus } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input, { controlClass } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Notice({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p
      className={`mb-3 rounded-md px-3 py-2 text-sm ${
        ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
      }`}
    >
      {text}
    </p>
  );
}

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const dispatch = useAppDispatch();
  const { detail: app, detailLoading, detailError } = useAppSelector(
    (s) => s.applications
  );

  useEffect(() => {
    dispatch(fetchApplication(id));
    return () => {
      dispatch(clearDetail());
    };
  }, [dispatch, id]);

  const reload = () => dispatch(fetchApplication(id));

  // ----- Durum güncelleme -----
  const [newStatus, setNewStatus] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [receivedAt, setReceivedAt] = useState("");
  const [statusErrors, setStatusErrors] = useState<FieldErrors>({});
  const [statusNotice, setStatusNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);

  async function handleStatus(e: FormEvent) {
    e.preventDefault();
    setStatusBusy(true);
    setStatusErrors({});
    setStatusNotice(null);
    try {
      const body: Record<string, string> = { status: newStatus };
      if (statusMessage.trim()) body.message = statusMessage.trim();
      if (newStatus === "SampleReceived" && receivedAt) body.sampleReceivedAt = receivedAt;
      await api.post(`/api/admin/applications/${id}/status`, body);
      setStatusNotice({ ok: true, text: "Durum güncellendi." });
      setNewStatus("");
      setStatusMessage("");
      setReceivedAt("");
      await reload();
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length > 0) setStatusErrors(fe);
      else setStatusNotice({ ok: false, text: getErrorMessage(err) });
    } finally {
      setStatusBusy(false);
    }
  }

  // ----- Bilgi isteme -----
  const [infoMessage, setInfoMessage] = useState("");
  const [infoErrors, setInfoErrors] = useState<FieldErrors>({});
  const [infoNotice, setInfoNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [infoBusy, setInfoBusy] = useState(false);

  async function handleRequestInfo(e: FormEvent) {
    e.preventDefault();
    setInfoBusy(true);
    setInfoErrors({});
    setInfoNotice(null);
    try {
      const res = await api.post<{ emailSent: boolean }>(
        `/api/admin/applications/${id}/request-info`,
        { message: infoMessage }
      );
      setInfoNotice({
        ok: res.data.emailSent,
        text: res.data.emailSent
          ? "Bilgi talebi kaydedildi ve müşteriye e-posta gönderildi."
          : "Bilgi talebi kaydedildi ancak e-posta gönderilemedi.",
      });
      setInfoMessage("");
      await reload();
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length > 0) setInfoErrors(fe);
      else setInfoNotice({ ok: false, text: getErrorMessage(err) });
    } finally {
      setInfoBusy(false);
    }
  }

  // ----- Rapor -----
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [reportNotice, setReportNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [reportBusy, setReportBusy] = useState(false);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    setReportBusy(true);
    setReportNotice(null);
    const data = new FormData();
    if (reportFile) data.append("file", reportFile);
    try {
      await api.post(`/api/admin/applications/${id}/report`, data);
      setReportNotice({ ok: true, text: "Rapor yüklendi. Müşteriye göstermek için yayımlayın." });
      setReportFile(null);
      await reload();
    } catch (err) {
      const fe = getFieldErrors(err);
      setReportNotice({
        ok: false,
        text: fe.file ?? fe._form ?? getErrorMessage(err),
      });
    } finally {
      setReportBusy(false);
    }
  }

  async function handlePublish() {
    if (!window.confirm("Rapor yayımlanacak, durum 'Sonuç Hazır' olacak ve müşteriye e-posta gidecek. Devam edilsin mi?")) return;
    setReportBusy(true);
    setReportNotice(null);
    try {
      const res = await api.post<{ emailSent: boolean }>(
        `/api/admin/applications/${id}/report/publish`
      );
      setReportNotice({
        ok: res.data.emailSent,
        text: res.data.emailSent
          ? "Rapor yayımlandı ve müşteriye e-posta gönderildi."
          : "Rapor yayımlandı ancak e-posta gönderilemedi.",
      });
      await reload();
    } catch (err) {
      setReportNotice({ ok: false, text: getErrorMessage(err) });
    } finally {
      setReportBusy(false);
    }
  }

  // ----- İndirmeler (Bearer gerektirdiği için axios ile blob alınır) -----
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function download(url: string, fileName: string) {
    setDownloadError(null);
    try {
      const res = await api.get<Blob>(url, { responseType: "blob" });
      saveBlob(res.data, fileName);
    } catch (err) {
      setDownloadError(await getBlobErrorMessage(err));
    }
  }

  if (detailLoading && !app) return <p className="text-slate-500">Yükleniyor...</p>;
  if (detailError && !app) {
    return (
      <div>
        <Notice ok={false} text={detailError} />
        <Link href="/yonetim" className="text-emerald-700 hover:underline">
          Listeye dön
        </Link>
      </div>
    );
  }
  if (!app) return null;

  const nextStatuses: ApplicationStatus[] = allowedTransitions[app.status];
  const canAskInfo = canRequestInfoFrom.includes(app.status);
  const messageRequired = newStatus === "Closed";
  const canUploadReport =
    (app.status === "SampleReceived" || app.status === "InAnalysis") &&
    !app.report?.isPublished;
  const canPublish =
    app.status === "InAnalysis" && !!app.report && !app.report.isPublished;

  return (
    <div>
      <Link href="/yonetim" className="mb-3 inline-block text-sm text-emerald-700 hover:underline">
        ← Başvurulara dön
      </Link>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{app.trackingNumber}</h1>
        <StatusBadge status={app.status} />
        {app.hasCustomerReply && app.status === "Processing" && (
          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs text-sky-700">
            Müşteri cevap gönderdi
          </span>
        )}
      </div>

      {downloadError && <Notice ok={false} text={downloadError} />}

      <Section title="Müşteri ve Başvuru Bilgileri">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Ad Soyad / Kurum</dt><dd>{app.applicantName}</dd></div>
          <div><dt className="text-slate-500">E-posta</dt><dd>{app.email}</dd></div>
          <div><dt className="text-slate-500">Telefon</dt><dd>{app.phone}</dd></div>
          <div><dt className="text-slate-500">Başvuru tarihi</dt><dd>{formatDateTime(app.createdAt)}</dd></div>
          <div><dt className="text-slate-500">Numune türü</dt><dd>{sampleTypeLabels[app.sampleType]}</dd></div>
          <div><dt className="text-slate-500">Numune adedi</dt><dd>{app.sampleCount}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">İstenen analiz</dt><dd className="whitespace-pre-line">{app.requestedAnalysis}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Açıklama</dt><dd className="whitespace-pre-line">{app.description || "-"}</dd></div>
          <div><dt className="text-slate-500">Numune teslim tarihi</dt><dd>{formatDate(app.sampleReceivedAt)}</dd></div>
          <div><dt className="text-slate-500">Müşteriye görünen not</dt><dd className="whitespace-pre-line">{app.customerMessage || "-"}</dd></div>
        </dl>
      </Section>

      <Section title="Ekler">
        {app.documents.length === 0 ? (
          <p className="text-sm text-slate-500">Ek dosya yok.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {app.documents.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {d.fileName}{" "}
                  <span className="text-slate-500">
                    ({formatSize(d.size)} - {formatDateTime(d.uploadedAt)} -{" "}
                    {d.infoRequestId ? "müşterinin sonraki gönderimi" : "ilk başvuru"})
                  </span>
                </span>
                <Button variant="link" onClick={() => download(`/api/admin/documents/${d.id}`, d.fileName)}>
                  İndir
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Müşteriden İstenen Bilgiler ve Cevaplar">
        {app.infoRequests.length === 0 ? (
          <p className="text-sm text-slate-500">Henüz bilgi istenmedi.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {app.infoRequests.map((r) => (
              <li key={r.id} className="rounded-md border border-slate-200 p-3">
                <p className="text-slate-500">İstek - {formatDateTime(r.createdAt)}</p>
                <p className="mb-2 whitespace-pre-line">{r.message}</p>
                {r.respondedAt ? (
                  <>
                    <p className="text-slate-500">Müşteri cevabı - {formatDateTime(r.respondedAt)}</p>
                    <p className="whitespace-pre-line">{r.responseMessage || "(yalnızca dosya gönderildi)"}</p>
                  </>
                ) : (
                  <p className="text-amber-700">Cevap bekleniyor.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Durum Güncelle">
        {statusNotice && <Notice {...statusNotice} />}
        {nextStatuses.length === 0 && !canAskInfo ? (
          <p className="text-sm text-slate-500">
            Bu durumdan başka bir duruma geçilemez.
          </p>
        ) : (
          <>
            {nextStatuses.length > 0 && (
              <form onSubmit={handleStatus} noValidate className="mb-6 max-w-xl">
                <Select
                  id="newStatus"
                  label="Yeni durum"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  error={statusErrors.status}
                >
                  <option value="">Seçiniz</option>
                  {nextStatuses.map((s) => (
                    <option key={s} value={s}>{statusLabels[s]}</option>
                  ))}
                </Select>
                {newStatus === "SampleReceived" && (
                  <Input
                    id="receivedAt"
                    label="Teslim tarihi"
                    type="date"
                    value={receivedAt}
                    onChange={(e) => setReceivedAt(e.target.value)}
                    error={statusErrors.sampleReceivedAt}
                  />
                )}
                <Textarea
                  id="statusMessage"
                  label={
                    messageRequired
                      ? "Müşteriye gösterilecek açıklama (zorunlu)"
                      : "Müşteriye gösterilecek açıklama (isteğe bağlı)"
                  }
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                  error={statusErrors.message}
                />
                <Button type="submit" disabled={statusBusy || !newStatus}>
                  {statusBusy ? "Kaydediliyor..." : "Durumu Güncelle"}
                </Button>
              </form>
            )}

            {canAskInfo && (
              <form onSubmit={handleRequestInfo} noValidate className="max-w-xl border-t border-slate-200 pt-4">
                <h3 className="mb-2 font-medium">Müşteriden bilgi / belge iste</h3>
                {infoNotice && <Notice {...infoNotice} />}
                <Textarea
                  id="infoMessage"
                  label="Müşteriye gösterilecek açıklama (zorunlu)"
                  value={infoMessage}
                  onChange={(e) => setInfoMessage(e.target.value)}
                  error={infoErrors.message}
                />
                <Button type="submit" disabled={infoBusy}>
                  {infoBusy ? "Gönderiliyor..." : "Bilgi İste ve E-posta Gönder"}
                </Button>
              </form>
            )}
          </>
        )}
      </Section>

      <Section title="Sonuç Raporu">
        {reportNotice && <Notice {...reportNotice} />}
        {app.report ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p>
              <strong>{app.report.fileName}</strong>{" "}
              <span className="text-slate-500">
                - yüklendi {formatDateTime(app.report.uploadedAt)} -{" "}
                {app.report.isPublished
                  ? `yayımlandı ${formatDateTime(app.report.publishedAt)}`
                  : "henüz yayımlanmadı"}
              </span>
            </p>
            <Button
              variant="link"
              onClick={() => download(`/api/admin/applications/${id}/report`, app.report!.fileName)}
            >
              Raporu indir
            </Button>
          </div>
        ) : (
          <p className="mb-4 text-sm text-slate-500">Henüz rapor yüklenmedi.</p>
        )}

        {canUploadReport && (
          <form onSubmit={handleUpload} noValidate className="mb-4 max-w-xl">
            <FormField id="reportFile" label="PDF raporu seçin (en fazla 25 MB)">
              <input
                id="reportFile"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setReportFile(e.target.files?.[0] ?? null)}
                className={controlClass}
              />
            </FormField>
            <Button type="submit" disabled={reportBusy}>
              {app.report ? "Raporu Değiştir" : "Raporu Yükle"}
            </Button>
          </form>
        )}

        {canPublish && (
          <Button onClick={handlePublish} disabled={reportBusy}>
            Raporu Yayımla
          </Button>
        )}
        {!canUploadReport && !app.report?.isPublished && !canPublish && (
          <p className="text-sm text-slate-500">
            Rapor, numune teslim alındıktan sonra yüklenebilir; yayımlama için
            durumun &quot;Analizde&quot; olması gerekir.
          </p>
        )}
      </Section>

      <Section title="İşlem Geçmişi">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 pr-4">Zaman</th>
                <th className="py-2 pr-4">Kullanıcı</th>
                <th className="py-2 pr-4">Değişiklik</th>
                <th className="py-2">Not</th>
              </tr>
            </thead>
            <tbody>
              {app.history.map((h, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0 align-top">
                  <td className="py-2 pr-4 whitespace-nowrap">{formatDateTime(h.changedAt)}</td>
                  <td className="py-2 pr-4">{h.changedBy}</td>
                  <td className="py-2 pr-4 whitespace-nowrap">
                    {h.fromStatus ? `${statusLabels[h.fromStatus]} → ` : ""}
                    {statusLabels[h.toStatus]}
                  </td>
                  <td className="py-2 whitespace-pre-line">{h.note || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
