import { createSlice } from "@reduxjs/toolkit";

// first create store then, create slices(features that you want)

const initialState = {
  status: false,
  userData: null,
};
const authSlice = createSlice({
  //createSlice is a method to create slices, passed a object with name,initial state & reducers(method that will change the state of store.)
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      //login action (function)
      state.status = true;
      state.userData = action.payload.userData;
    },
    logout: (state) => {
      //logout action
      state.status = false;
      state.userData = null;
    },
  },
});

export const { login, logout } = authSlice.actions; // action-> method
export default authSlice.reducer; //note reducer
