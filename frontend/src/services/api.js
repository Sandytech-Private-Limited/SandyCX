const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  // Conversations
  getConversations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/conversations${qs ? '?' + qs : ''}`);
  },
  getConversation: (id) => request(`/api/conversations/${id}`),
  updateConversation: (id, data) => request(`/api/conversations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  routeConversation: (id) => request(`/api/conversations/${id}/route`, { method: 'POST' }),
  getConversationStats: () => request('/api/conversations/stats/overview'),

  // Messages
  getMessages: (conversationId) => request(`/api/messages/${conversationId}`),
  sendMessage: (data) => request('/api/messages', { method: 'POST', body: JSON.stringify(data) }),
  getAiResponse: (data) => request('/api/messages/ai-respond', { method: 'POST', body: JSON.stringify(data) }),

  // Customers
  getCustomers: () => request('/api/customers'),
  getCustomer: (id) => request(`/api/customers/${id}`),
  getCustomerTimeline: (id) => request(`/api/customers/${id}/timeline`),

  // Agents
  getAgents: () => request('/api/agents'),
  updateAgentStatus: (id, status) => request(`/api/agents/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // AI
  getAiSuggestion: (conversationId) => request('/api/ai/suggest', { method: 'POST', body: JSON.stringify({ conversation_id: conversationId }) }),
  analyzeSentiment: (text) => request('/api/ai/sentiment', { method: 'POST', body: JSON.stringify({ text }) }),

  // Analytics
  getDashboard: () => request('/api/analytics/dashboard'),

  // Widget
  initChat: (data) => request('/api/widget/init', { method: 'POST', body: JSON.stringify(data) }),
  sendWidgetMessage: (data) => request('/api/widget/message', { method: 'POST', body: JSON.stringify(data) }),
  getCannedResponses: () => request('/api/widget/canned-responses'),
};
