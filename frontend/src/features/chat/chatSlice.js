import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const fetchChats = createAsyncThunk('chat/fetchChats', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/chats');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const accessChat = createAsyncThunk('chat/accessChat', async (userId, { rejectWithValue }) => {
  try {
    const res = await api.post('/chats', { userId });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const createGroupChat = createAsyncThunk('chat/createGroup', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/chats/group', data);
    toast.success('Group created!');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const updateGroup = createAsyncThunk('chat/updateGroup', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/chats/group/${id}`, data);
    toast.success('Group updated!');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addMember = createAsyncThunk('chat/addMember', async ({ chatId, userId }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/chats/group/${chatId}/add`, { userId });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const removeMember = createAsyncThunk('chat/removeMember', async ({ chatId, userId }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/chats/group/${chatId}/remove`, { userId });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    chats: [],
    selectedChat: null,
    loading: false,
    notification: [],
    typing: {},
  },
  reducers: {
    setSelectedChat: (state, action) => { state.selectedChat = action.payload; },
    addNotification: (state, action) => {
      const exists = state.notification.find(n => n._id === action.payload._id);
      if (!exists) state.notification.unshift(action.payload);
    },
    clearNotifications: (state, action) => {
      state.notification = state.notification.filter(n => {
        const chatId = n.chat?._id || n.chat;
        return chatId !== action.payload;
      });
    },
    setTyping: (state, action) => {
      const { chatId, userId, userName, isTyping } = action.payload;
      if (!state.typing[chatId]) state.typing[chatId] = {};
      if (isTyping) state.typing[chatId][userId] = userName;
      else delete state.typing[chatId][userId];
    },
    updateLatestMessage: (state, action) => {
      const msg = action.payload;
      const chatId = msg.chat?._id || msg.chat;
      const idx = state.chats.findIndex(c => c._id === chatId);
      if (idx > -1) {
        state.chats[idx].latestMessage = msg;
        const chat = state.chats.splice(idx, 1)[0];
        state.chats.unshift(chat);
      }
    },
    updateChatInList: (state, action) => {
      const idx = state.chats.findIndex(c => c._id === action.payload._id);
      if (idx > -1) state.chats[idx] = action.payload;
      if (state.selectedChat?._id === action.payload._id) state.selectedChat = action.payload;
    },
    updateUserOnlineStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;
      state.chats.forEach(chat => {
        const user = chat.users?.find(u => u._id === userId);
        if (user) { user.isOnline = isOnline; if (lastSeen) user.lastSeen = lastSeen; }
      });
      if (state.selectedChat) {
        const user = state.selectedChat.users?.find(u => u._id === userId);
        if (user) { user.isOnline = isOnline; if (lastSeen) user.lastSeen = lastSeen; }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.pending, (state) => { state.loading = true; })
      .addCase(fetchChats.fulfilled, (state, action) => { state.loading = false; state.chats = action.payload; })
      .addCase(fetchChats.rejected, (state) => { state.loading = false; })
      .addCase(accessChat.fulfilled, (state, action) => {
        const exists = state.chats.find(c => c._id === action.payload._id);
        if (!exists) state.chats.unshift(action.payload);
        state.selectedChat = action.payload;
      })
      .addCase(createGroupChat.fulfilled, (state, action) => {
        state.chats.unshift(action.payload);
        state.selectedChat = action.payload;
      })
      .addCase(updateGroup.fulfilled, (state, action) => {
        const idx = state.chats.findIndex(c => c._id === action.payload._id);
        if (idx > -1) state.chats[idx] = action.payload;
        if (state.selectedChat?._id === action.payload._id) state.selectedChat = action.payload;
      })
      .addCase(addMember.fulfilled, (state, action) => {
        const idx = state.chats.findIndex(c => c._id === action.payload._id);
        if (idx > -1) state.chats[idx] = action.payload;
        if (state.selectedChat?._id === action.payload._id) state.selectedChat = action.payload;
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        const idx = state.chats.findIndex(c => c._id === action.payload._id);
        if (idx > -1) state.chats[idx] = action.payload;
        if (state.selectedChat?._id === action.payload._id) state.selectedChat = action.payload;
      });
  },
});

export const {
  setSelectedChat, addNotification, clearNotifications,
  setTyping, updateLatestMessage, updateChatInList, updateUserOnlineStatus,
} = chatSlice.actions;
export default chatSlice.reducer;
