export type ApplicationStatus =
  | "Received"
  | "InfoRequested"
  | "SampleExpected"
  | "SampleReceived"
  | "InAnalysis"
  | "ResultReady"
  | "Closed"
  | "Processing";

export type SampleType = "Water" | "Soil" | "Food";

export interface ApplicationCreated {
  trackingNumber: string;
  shippingAddress: string;
  instructions: string;
}

export interface TrackingStatus {
  trackingNumber: string;
  status: ApplicationStatus;
  customerMessage: string | null;
  createdAt: string;
  sampleReceivedAt: string | null;
  reportAvailable: boolean;
}

export interface InfoRequestPublic {
  trackingNumber: string;
  message: string;
  requestedAt: string;
  answered: boolean;
  expired: boolean;
  canRespond: boolean;
}

export interface LoginResponse {
  token: string;
  displayName: string;
  email: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface ApplicationListItem {
  id: number;
  trackingNumber: string;
  createdAt: string;
  applicantName: string;
  sampleType: SampleType;
  status: ApplicationStatus;
}

export interface DocumentItem {
  id: number;
  infoRequestId: number | null;
  fileName: string;
  size: number;
  uploadedAt: string;
}

export interface InfoRequestItem {
  id: number;
  message: string;
  createdAt: string;
  respondedAt: string | null;
  responseMessage: string | null;
}

export interface HistoryItem {
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  note: string | null;
  changedBy: string;
  changedAt: string;
}

export interface ReportInfo {
  fileName: string;
  uploadedAt: string | null;
  publishedAt: string | null;
  isPublished: boolean;
}

export interface ApplicationDetail {
  id: number;
  trackingNumber: string;
  applicantName: string;
  email: string;
  phone: string;
  sampleType: SampleType;
  sampleCount: number;
  requestedAnalysis: string;
  description: string | null;
  status: ApplicationStatus;
  customerMessage: string | null;
  sampleReceivedAt: string | null;
  hasCustomerReply: boolean;
  createdAt: string;
  updatedAt: string | null;
  documents: DocumentItem[];
  infoRequests: InfoRequestItem[];
  history: HistoryItem[];
  report: ReportInfo | null;
}
