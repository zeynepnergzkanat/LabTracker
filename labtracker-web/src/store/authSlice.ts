import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import type { LoginResponse } from "@/types";

interface AuthState {
  token: string | null;
  email: string | null;
  displayName: string | null;
  hydrated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  email: null,
  displayName: null,
  hydrated: false,
  loading: false,
  error: null,
};

export const login = createAsyncThunk<
  LoginResponse,
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const res = await api.post<LoginResponse>("/api/auth/login", credentials);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("email", res.data.email);
    localStorage.setItem("displayName", res.data.displayName);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, "Giriş yapılamadı."));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth(state) {
      state.token = localStorage.getItem("token");
      state.email = localStorage.getItem("email");
      state.displayName = localStorage.getItem("displayName");
      state.hydrated = true;
    },
    logout(state) {
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      localStorage.removeItem("displayName");
      state.token = null;
      state.email = null;
      state.displayName = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.email = action.payload.email;
        state.displayName = action.payload.displayName;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Giriş yapılamadı.";
      });
  },
});

export const { hydrateAuth, logout } = authSlice.actions;
export default authSlice.reducer;
