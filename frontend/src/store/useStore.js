import { create } from 'zustand';
import { api } from '../services/api';

export const useStore = create((set, get) => ({
  // Conversations
  conversations: [],
  selectedConversation: null,
  messages: [],
  loading: false,

  fetchConversations: async (filters = {}) => {
    set({ loading: true });
    try {
      const data = await api.getConversations(filters);
      set({ conversations: data, loading: false });
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
      set({ loading: false });
    }
  },

  selectConversation: async (id) => {
    if (!id) { set({ selectedConversation: null, messages: [] }); return; }
    try {
      const data = await api.getConversation(id);
      set({ selectedConversation: data, messages: data.messages || [] });
    } catch (err) {
      console.error('Failed to fetch conversation:', err);
    }
  },

  addMessage: (message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  // Agents
  agents: [],
  fetchAgents: async () => {
    try {
      const data = await api.getAgents();
      set({ agents: data });
    } catch (err) {
      console.error('Failed to fetch agents:', err);
    }
  },

  // Dashboard
  dashboardData: null,
  fetchDashboard: async () => {
    try {
      const data = await api.getDashboard();
      set({ dashboardData: data });
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    }
  },
}));
