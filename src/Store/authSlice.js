import { createSlice } from "@reduxjs/toolkit";
import { getJwt } from "../Services/auth";

const initialJwt = getJwt();

const initialState = {
  jwt: initialJwt,
  isAuthenticated: Boolean(initialJwt),
  isAdmin: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setJwt(state, action) {
      state.jwt = action.payload;
      state.isAuthenticated = Boolean(action.payload);
    },
    clearAuth(state) {
      state.jwt = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
    },
    setIsAdmin(state, action) {
      state.isAdmin = action.payload;
    }
  },
});

export const { setJwt, clearAuth, setIsAdmin } = authSlice.actions;
export default authSlice.reducer;
