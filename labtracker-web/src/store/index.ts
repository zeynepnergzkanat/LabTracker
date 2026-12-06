import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import applicationsReducer from "./applicationsSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      applications: applicationsReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
