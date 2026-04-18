import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { generateAgentSuggestion, analyzeSentiment } from '../services/ai.js';
import { MOCK_DATA } from '../utils/mockData.js';

// ========== CUSTOMER ROUTES ==========
export async function customerRoutes(fastify) {
  fastify.get('/', async () => {
    if (!isSupabaseConfigured()) return MOCK_DATA.customers;
    const { data } = await supabase.from('customers').select('*').order('last_seen_at', { ascending: false });
    return data || [];
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;
    if (!isSupabaseConfigured()) {
      const customer = MOCK_DATA.customers.find(c => c.id === id);
      if (!customer) return reply.status(404).send({ error: 'Not found' });
      const conversations = MOCK_DATA.conversations.filter(c => c.customer_id === id);
      return { ...customer, conversations };
    }

    const { data: customer } = await supabase.from('customers').select('*').eq('id', id).single();
    if (!customer) return reply.status(404).send({ error: 'Not found' });

    const { data: conversations } = await supabase
      .from('conversations')
      .select('*')
      .eq('customer_id', id)
      .order('created_at', { ascending: false });

    return { ...customer, conversations: conversations || [] };
  });

  // Customer 360 timeline
  fastify.get('/:id/timeline', async (request, reply) => {
    const { id } = request.params;

    if (!isSupabaseConfigured()) {
      const convos = MOCK_DATA.conversations.filter(c => c.customer_id === id);
      const timeline = [];
      for (const conv of convos) {
        const msgs = MOCK_DATA.messages.filter(m => m.conversation_id === conv.id);
        timeline.push({ conversation: conv, messages: msgs });
      }
      return timeline;
    }

    const { data: conversations } = await supabase
      .from('conversations')
      .select('*, messages(*)')
      .eq('customer_id', id)
      .order('created_at', { ascending: false });

    return (conversations || []).map(conv => ({
      conversation: { ...conv, messages: undefined },
      messages: conv.messages || [],
    }));
  });
}

// ========== AGENT ROUTES ==========
export async function agentRoutes(fastify) {
  fastify.get('/', async () => {
    if (!isSupabaseConfigured()) return MOCK_DATA.agents;
    const { data } = await supabase.from('agents').select('*');
    return data || [];
  });

  fastify.patch('/:id/status', async (request) => {
    const { id } = request.params;
    const { status } = request.body;

    if (!isSupabaseConfigured()) {
      const agent = MOCK_DATA.agents.find(a => a.id === id);
      if (agent) agent.status = status;
      return agent;
    }

    const { data } = await supabase.from('agents').update({ status }).eq('id', id).select().single();
    return data;
  });
}

// ========== AI ROUTES ==========
export async function aiRoutes(fastify) {
  // Get AI copilot suggestion for agent
  fastify.post('/suggest', async (request) => {
    const { conversation_id } = request.body;

    let history = [];
    let customerContext = {};

    if (isSupabaseConfigured()) {
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation_id)
        .order('created_at', { ascending: true })
        .limit(10);
      history = messages || [];

      const { data: conv } = await supabase
        .from('conversations')
        .select('*, customer:customers(*)')
        .eq('id', conversation_id)
        .single();
      customerContext = conv?.customer || {};
    } else {
      history = MOCK_DATA.messages.filter(m => m.conversation_id === conversation_id);
      const conv = MOCK_DATA.conversations.find(c => c.id === conversation_id);
      customerContext = MOCK_DATA.customers.find(c => c.id === conv?.customer_id) || {};
    }

    const suggestion = await generateAgentSuggestion(history, customerContext);
    return { suggestion };
  });

  // Analyze text sentiment
  fastify.post('/sentiment', async (request) => {
    const { text } = request.body;
    const result = await analyzeSentiment(text);
    return result;
  });
}

// ========== ANALYTICS ROUTES ==========
export async function analyticsRoutes(fastify) {
  fastify.get('/dashboard', async () => {
    if (!isSupabaseConfigured()) {
      return {
        overview: {
          totalConversations: 4,
          openTickets: 2,
          avgResponseTime: '1m 23s',
          csatScore: 4.2,
          aiResolutionRate: 62,
          avgSentiment: 0.19,
        },
        channelBreakdown: [
          { channel: 'chat', count: 2, percentage: 50 },
          { channel: 'whatsapp', count: 1, percentage: 25 },
          { channel: 'email', count: 1, percentage: 25 },
        ],
        sentimentTrend: [
          { hour: '9:00', score: 0.3 },
          { hour: '10:00', score: 0.1 },
          { hour: '11:00', score: -0.2 },
          { hour: '12:00', score: 0.4 },
          { hour: '13:00', score: 0.2 },
          { hour: '14:00', score: 0.35 },
        ],
        categoryBreakdown: [
          { category: 'claim', count: 1, percentage: 25 },
          { category: 'policy', count: 2, percentage: 50 },
          { category: 'salvage', count: 1, percentage: 25 },
        ],
        agentPerformance: [
          { name: 'Priya Sharma', resolved: 12, avgTime: '4m', csat: 4.5, active: 2 },
          { name: 'Rahul Verma', resolved: 8, avgTime: '6m', csat: 4.1, active: 1 },
          { name: 'Sandeep K', resolved: 15, avgTime: '3m', csat: 4.7, active: 0 },
        ],
        hourlyVolume: [
          { hour: '9:00', count: 5 }, { hour: '10:00', count: 8 }, { hour: '11:00', count: 12 },
          { hour: '12:00', count: 6 }, { hour: '13:00', count: 10 }, { hour: '14:00', count: 7 },
        ],
      };
    }

    // Real Supabase queries would go here
    const { data: conversations } = await supabase.from('conversations').select('*');
    const total = conversations?.length || 0;

    return {
      overview: {
        totalConversations: total,
        openTickets: conversations?.filter(c => c.status === 'open').length || 0,
        avgResponseTime: '1m 23s',
        csatScore: 4.2,
        aiResolutionRate: 62,
        avgSentiment: total ? (conversations.reduce((s, c) => s + (c.sentiment_score || 0), 0) / total).toFixed(2) : 0,
      },
      channelBreakdown: ['chat', 'whatsapp', 'email', 'voice', 'sms'].map(ch => ({
        channel: ch,
        count: conversations?.filter(c => c.channel === ch).length || 0,
        percentage: total ? Math.round(((conversations?.filter(c => c.channel === ch).length || 0) / total) * 100) : 0,
      })),
      sentimentTrend: [],
      categoryBreakdown: [],
      agentPerformance: [],
      hourlyVolume: [],
    };
  });
}

// ========== CHAT WIDGET ROUTES ==========
export async function chatWidgetRoutes(fastify) {
  // Initialize a new chat session
  fastify.post('/init', async (request) => {
    const { customerName, customerEmail, customerPhone } = request.body;

    const customerId = crypto.randomUUID();
    const conversationId = crypto.randomUUID();

    const customer = {
      id: customerId,
      name: customerName || 'Website Visitor',
      email: customerEmail || null,
      phone: customerPhone || null,
      first_seen_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    const conversation = {
      id: conversationId,
      customer_id: customerId,
      channel: 'chat',
      status: 'open',
      priority: 'medium',
      subject: `Chat from ${customerName || 'Website Visitor'}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      await supabase.from('customers').insert(customer);
      await supabase.from('conversations').insert(conversation);
    } else {
      MOCK_DATA.customers.push(customer);
      MOCK_DATA.conversations.push(conversation);
    }

    return { customerId, conversationId };
  });

  // Send message from chat widget
  fastify.post('/message', async (request) => {
    const { conversation_id, customer_id, customer_name, content } = request.body;

    // Save customer message
    const customerMessage = {
      id: crypto.randomUUID(),
      conversation_id,
      sender_type: 'customer',
      sender_id: customer_id,
      sender_name: customer_name || 'Customer',
      content,
      channel: 'chat',
      content_type: 'text',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      await supabase.from('messages').insert(customerMessage);
    } else {
      MOCK_DATA.messages.push(customerMessage);
    }

    // Broadcast customer message to agents
    const { broadcastToAgents } = await import('../services/websocket.js');
    broadcastToAgents({ type: 'message:new', message: customerMessage, conversationId: conversation_id });

    // Get AI bot response
    const { generateBotResponse, analyzeSentiment } = await import('../services/ai.js');

    let history = [];
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation_id)
        .order('created_at', { ascending: true })
        .limit(10);
      history = data || [];
    } else {
      history = MOCK_DATA.messages.filter(m => m.conversation_id === conversation_id);
    }

    const [botResponseText, sentiment] = await Promise.all([
      generateBotResponse(content, history),
      analyzeSentiment(content),
    ]);

    // Save bot response
    const botMessage = {
      id: crypto.randomUUID(),
      conversation_id,
      sender_type: 'bot',
      sender_name: 'SandyCX Bot',
      content: botResponseText,
      channel: 'chat',
      content_type: 'text',
      metadata: { ai_generated: true },
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      await supabase.from('messages').insert(botMessage);
      await supabase.from('conversations').update({
        sentiment_score: sentiment.score,
        sentiment_label: sentiment.label,
        ai_category: sentiment.category,
        updated_at: new Date().toISOString(),
      }).eq('id', conversation_id);
    } else {
      MOCK_DATA.messages.push(botMessage);
    }

    broadcastToAgents({ type: 'message:new', message: botMessage, conversationId: conversation_id });

    return {
      customerMessage,
      botMessage,
      sentiment,
    };
  });

  // Get canned responses
  fastify.get('/canned-responses', async () => {
    if (!isSupabaseConfigured()) return MOCK_DATA.cannedResponses;
    const { data } = await supabase.from('canned_responses').select('*');
    return data || [];
  });
}
