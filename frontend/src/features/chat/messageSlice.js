import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const fetchMessages = createAsyncThunk('messages/fetch', async ({ chatId, page = 1 }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/messages/${chatId}?page=${page}&limit=40`);
    return { ...res.data, page, chatId };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const sendMessage = createAsyncThunk('messages/send', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/messages', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deleteMessage = createAsyncThunk('messages/delete', async ({ id, deleteFor }, { rejectWithValue }) => {
  try {
    await api.delete(`/messages/${id}?deleteFor=${deleteFor}`);
    return { id, deleteFor };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const editMessage = createAsyncThunk('messages/edit', async ({ id, content }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/messages/${id}`, { content });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addReaction = createAsyncThunk('messages/react', async ({ id, emoji }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/messages/${id}/react`, { emoji });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const searchMessages = createAsyncThunk('messages/search', async ({ q, chatId }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/messages/search?q=${q}&chatId=${chatId || ''}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const messageSlice = createSlice({
  name: 'messages',
  initialState: {
    messages: [],
    loading: false,
    hasMore: false,
    searchResults: [],
    searching: false,
    currentChatId: null,
  },
  reducers: {
    clearMessages: (state) => { state.messages = []; state.hasMore = false; state.currentChatId = null; },
    addMessage: (state, action) => {
      const exists = state.messages.find(m => m._id === action.payload._id);
      if (!exists) state.messages.push(action.payload);
    },
    updateMessage: (state, action) => {
      const idx = state.messages.findIndex(m => m._id === action.payload._id);
      if (idx > -1) state.messages[idx] = action.payload;
    },
    removeMessage: (state, action) => {
      const idx = state.messages.findIndex(m => m._id === action.payload);
      if (idx > -1) state.messages[idx].isDeleted = true;
    },
    markRead: (state, action) => {
      const { chatId, userId } = action.payload;
      if (state.currentChatId === chatId) {
        state.messages.forEach(msg => {
          if (!msg.readBy?.includes(userId)) msg.readBy = [...(msg.readBy || []), userId];
        });
      }
    },
    clearSearch: (state) => { state.searchResults = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => { state.loading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.hasMore = action.payload.hasMore;
        state.currentChatId = action.payload.chatId;
        if (action.payload.page === 1) {
          state.messages = action.payload.messages;
        } else {
          state.messages = [...action.payload.messages, ...state.messages];
        }
      })
      .addCase(fetchMessages.rejected, (state) => { state.loading = false; })
      .addCase(sendMessage.fulfilled, (state, action) => {
        const exists = state.messages.find(m => m._id === action.payload._id);
        if (!exists) state.messages.push(action.payload);
      })
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const idx = state.messages.findIndex(m => m._id === action.payload.id);
        if (idx > -1) {
          if (action.payload.deleteFor === 'everyone') {
            state.messages[idx].isDeleted = true;
            state.messages[idx].content = 'This message was deleted';
          } else {
            state.messages.splice(idx, 1);
          }
        }
      })
      .addCase(editMessage.fulfilled, (state, action) => {
        const idx = state.messages.findIndex(m => m._id === action.payload._id);
        if (idx > -1) state.messages[idx] = action.payload;
      })
      .addCase(addReaction.fulfilled, (state, action) => {
        const idx = state.messages.findIndex(m => m._id === action.payload._id);
        if (idx > -1) state.messages[idx] = action.payload;
      })
      .addCase(searchMessages.pending, (state) => { state.searching = true; })
      .addCase(searchMessages.fulfilled, (state, action) => { state.searching = false; state.searchResults = action.payload; })
      .addCase(searchMessages.rejected, (state) => { state.searching = false; });
  },
});

export const { clearMessages, addMessage, updateMessage, removeMessage, markRead, clearSearch } = messageSlice.actions;
export default messageSlice.reducer;
