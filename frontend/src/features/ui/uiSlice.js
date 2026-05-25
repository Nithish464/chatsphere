import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    profileDrawerOpen: false,
    groupDrawerOpen: false,
    searchOpen: false,
    theme: 'dark',
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action) => { state.sidebarOpen = action.payload; },
    toggleProfileDrawer: (state) => { state.profileDrawerOpen = !state.profileDrawerOpen; },
    setProfileDrawer: (state, action) => { state.profileDrawerOpen = action.payload; },
    toggleGroupDrawer: (state) => { state.groupDrawerOpen = !state.groupDrawerOpen; },
    setGroupDrawer: (state, action) => { state.groupDrawerOpen = action.payload; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
  },
});

export const {
  toggleSidebar, setSidebarOpen, toggleProfileDrawer, setProfileDrawer,
  toggleGroupDrawer, setGroupDrawer, toggleSearch,
} = uiSlice.actions;
export default uiSlice.reducer;
