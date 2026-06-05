import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    alerts: []
  },
  reducers: {
    addNotification: (state, action) => {
      state.alerts.push(action.payload);
    },
    removeNotification: (state, action) => {
      state.alerts = state.alerts.filter(n => n.id !== action.payload.id);
    }
  }
});

export const { addNotification, removeNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
