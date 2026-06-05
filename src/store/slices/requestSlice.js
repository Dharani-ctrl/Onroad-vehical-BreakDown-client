import { createSlice } from '@reduxjs/toolkit';

const requestSlice = createSlice({
  name: 'request',
  initialState: {
    activeRequest: null,
    history: [],
    loading: false
  },
  reducers: {
    setActiveRequest: (state, action) => {
      state.activeRequest = action.payload;
    },
    updateRequestStatus: (state, action) => {
      if (state.activeRequest && state.activeRequest._id === action.payload.requestId) {
        state.activeRequest.status = action.payload.status;
      }
    },
    clearActiveRequest: (state) => {
      state.activeRequest = null;
    }
  }
});

export const { setActiveRequest, updateRequestStatus, clearActiveRequest } = requestSlice.actions;
export default requestSlice.reducer;
