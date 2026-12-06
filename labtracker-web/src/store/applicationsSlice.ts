import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import type {
  ApplicationDetail,
  ApplicationListItem,
  PagedResult,
} from "@/types";

export interface ListParams {
  search?: string;
  status?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

interface ApplicationsState {
  list: PagedResult<ApplicationListItem>;
  listLoading: boolean;
  listError: string | null;
  detail: ApplicationDetail | null;
  detailLoading: boolean;
  detailError: string | null;
}

const initialState: ApplicationsState = {
  list: { items: [], totalCount: 0, page: 1, pageSize: 10 },
  listLoading: false,
  listError: null,
  detail: null,
  detailLoading: false,
  detailError: null,
};

export const fetchApplications = createAsyncThunk<
  PagedResult<ApplicationListItem>,
  ListParams,
  { rejectValue: string }
>("applications/fetchList", async (params, { rejectWithValue }) => {
  try {
    // Boş filtreler sorgu dizesine hiç eklenmez
    const query: Record<string, string | number> = {
      page: params.page,
      pageSize: params.pageSize,
    };
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.status) query.status = params.status;
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    const res = await api.get<PagedResult<ApplicationListItem>>(
      "/api/admin/applications",
      { params: query }
    );
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, "Başvurular yüklenemedi."));
  }
});

export const fetchApplication = createAsyncThunk<
  ApplicationDetail,
  number,
  { rejectValue: string }
>("applications/fetchDetail", async (id, { rejectWithValue }) => {
  try {
    const res = await api.get<ApplicationDetail>(`/api/admin/applications/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, "Başvuru yüklenemedi."));
  }
});

const applicationsSlice = createSlice({
  name: "applications",
  initialState,
  reducers: {
    clearDetail(state) {
      state.detail = null;
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload ?? "Başvurular yüklenemedi.";
      })
      .addCase(fetchApplication.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchApplication.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload;
      })
      .addCase(fetchApplication.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.payload ?? "Başvuru yüklenemedi.";
      });
  },
});

export const { clearDetail } = applicationsSlice.actions;
export default applicationsSlice.reducer;
