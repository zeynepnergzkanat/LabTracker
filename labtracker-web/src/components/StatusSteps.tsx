import { statusLabels } from "@/lib/labels";
import type { ApplicationStatus } from "@/types";

// Başvurunun geçtiği ana adımlar
const steps: ApplicationStatus[] = [
  "Received",
  "SampleExpected",
  "SampleReceived",
  "InAnalysis",
  "ResultReady",
];

// "Bilgi Bekleniyor" ve "İşleme Alındı" ana akışın dışında bekleme durumlarıdır,
// ilk adımda gösterilir.
function currentIndex(status: ApplicationStatus): number {
  if (status === "InfoRequested" || status === "Processing") return 0;
  return steps.indexOf(status);
}

export default function StatusSteps({ status }: { status: ApplicationStatus }) {
  if (status === "Closed") {
    return (
      <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        Bu başvuru kapatıldı.
      </p>
    );
  }

  const current = currentIndex(status);

  return (
    <div>
      <ol className="flex">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={step} className="relative flex-1 text-center">
              {i < steps.length - 1 && (
                <span
                  className={`absolute left-1/2 top-3.5 h-0.5 w-full ${
                    done ? "bg-emerald-600" : "bg-slate-200"
                  }`}
                />
              )}
              <span
                className={`relative z-10 mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                  done
                    ? "bg-emerald-600 text-white"
                    : active
                      ? "border-2 border-emerald-600 bg-white text-emerald-700"
                      : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span
                className={`mt-1 block px-1 text-xs ${
                  active ? "font-semibold text-slate-900" : "text-slate-500"
                }`}
              >
                {statusLabels[step]}
              </span>
            </li>
          );
        })}
      </ol>

      {status === "InfoRequested" && (
        <p className="mt-4 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Laboratuvar sizden bilgi bekliyor. E-postanıza gelen bağlantıdan
          bilgi veya belge gönderebilirsiniz.
        </p>
      )}
      {status === "Processing" && (
        <p className="mt-4 rounded-md bg-sky-50 px-4 py-3 text-sm text-sky-800">
          Gönderdiğiniz bilgiler alındı, başvurunuz yeniden inceleniyor.
        </p>
      )}
    </div>
  );
}
