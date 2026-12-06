"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import type { FieldErrors } from "@/lib/errors";
import type { ApplicationCreated } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import FormField from "@/components/ui/FormField";
import { controlClass } from "@/components/ui/Input";

export default function ApplicationFormPage() {
  const router = useRouter();

  // Hata olsa bile girilenler silinmesin diye tüm alanlar state'te tutulur
  const [form, setForm] = useState({
    applicantName: "",
    email: "",
    phone: "",
    sampleType: "",
    sampleCount: "",
    requestedAnalysis: "",
    description: "",
  });
  const [document, setDocument] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set =
    (name: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setForm((prev) => ({ ...prev, [name]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setGeneralError(null);

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (document) data.append("document", document);

    try {
      const res = await api.post<ApplicationCreated>("/api/applications", data);
      const q = new URLSearchParams({
        no: res.data.trackingNumber,
        address: res.data.shippingAddress,
        instructions: res.data.instructions,
      });
      router.push(`/basvuru/onay?${q.toString()}`);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        setGeneralError("Lütfen işaretli alanları düzeltin.");
      } else {
        setGeneralError(getErrorMessage(err));
      }
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Numune Başvurusu</h1>
      <p className="mb-6 text-sm text-slate-600">
        Formu doldurun; başvurunuz alındığında takip numaranız ve numune gönderim
        adresi gösterilir.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-slate-200 bg-white p-6"
      >
        {generalError && (
          <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {generalError}
          </p>
        )}

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Input
            id="applicantName"
            label="Ad Soyad / Kurum *"
            value={form.applicantName}
            onChange={set("applicantName")}
            error={errors.applicantName}
          />
          <Input
            id="email"
            label="E-posta *"
            type="email"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
          />
          <Input
            id="phone"
            label="Telefon *"
            value={form.phone}
            onChange={set("phone")}
            error={errors.phone}
          />
          <Select
            id="sampleType"
            label="Numune Türü *"
            value={form.sampleType}
            onChange={set("sampleType")}
            error={errors.sampleType}
          >
            <option value="">Seçiniz</option>
            <option value="Water">Su</option>
            <option value="Soil">Toprak</option>
            <option value="Food">Gıda</option>
          </Select>
          <Input
            id="sampleCount"
            label="Numune Adedi *"
            inputMode="numeric"
            value={form.sampleCount}
            onChange={set("sampleCount")}
            error={errors.sampleCount}
          />
        </div>

        <Textarea
          id="requestedAnalysis"
          label="İstenen Analiz *"
          value={form.requestedAnalysis}
          onChange={set("requestedAnalysis")}
          error={errors.requestedAnalysis}
        />
        <Textarea
          id="description"
          label="Açıklama (isteğe bağlı)"
          value={form.description}
          onChange={set("description")}
          error={errors.description}
        />

        <FormField
          id="document"
          label="Belge (isteğe bağlı: PDF, JPG, PNG - en fazla 10 MB)"
          error={errors.document}
        >
          <input
            id="document"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setDocument(e.target.files?.[0] ?? null)}
            className={controlClass}
          />
        </FormField>

        <Button type="submit" disabled={submitting} className="mt-2">
          {submitting ? "Gönderiliyor..." : "Başvuruyu Gönder"}
        </Button>
      </form>
    </div>
  );
}
