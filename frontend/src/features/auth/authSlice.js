import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import toast from 'react-hot-toast';

const user = JSON.parse(localStorage.getItem('user'));

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/users/profile', data);
    const stored = JSON.parse(localStorage.getItem('user'));
    localStorage.setItem('user', JSON.stringify({ ...stored, ...res.data }));
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: user || null, loading: false, error: null },
  reducers: {
    logout: (state) => {
      localStorage.removeItem('user');
      state.user = null;
    },
    updateOnlineStatus: (state, action) => {
      if (state.user && action.payload.userId === state.user._id) {
        state.user.isOnline = action.payload.isOnline;
      }
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(register.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; toast.success('Welcome to ChatSphere!'); })
      .addCase(register.rejected, (state, action) => { state.loading = false; state.error = action.payload; toast.error(action.payload); })
      .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; toast.success('Welcome back!'); })
      .addCase(login.rejected, (state, action) => { state.loading = false; state.error = action.payload; toast.error(action.payload); })
      .addCase(updateProfile.fulfilled, (state, action) => { state.user = { ...state.user, ...action.payload }; toast.success('Profile updated!'); })
      .addCase(updateProfile.rejected, (state, action) => { toast.error(action.payload); });
  },
});

export const { logout, updateOnlineStatus, clearError } = authSlice.actions;
export default authSlice.reducer;
