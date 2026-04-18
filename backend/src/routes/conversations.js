import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { routeConversation } from '../services/ai.js';
import { MOCK_DATA } from '../utils/mockData.js';

export async function conversationRoutes(fastify) {
  // List all conversations with customer info
  fastify.get('/', async (request, reply) => {
    const { status, channel, priority, search } = request.query;

    if (!isSupabaseConfigured()) {
      let data = MOCK_DATA.conversations;
      if (status) data = data.filter(c => c.status === status);
      if (channel) data = data.filter(c => c.channel === channel);
      if (priority) data = data.filter(c => c.priority === priority);
      return data;
    }

    let query = supabase
      .from('conversations')
      .select('*, customer:customers(*), agent:agents(*)')
      .order('updated_at', { ascending: false });

    if (status) query = query.eq('status', status);
    if (channel) query = query.eq('channel', channel);
    if (priority) query = query.eq('priority', priority);
    if (search) query = query.ilike('subject', `%${search}%`);

    const { data, error } = await query;
    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // Get single conversation with messages
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;

    if (!isSupabaseConfigured()) {
      const conv = MOCK_DATA.conversations.find(c => c.id === id);
      if (!conv) return reply.status(404).send({ error: 'Not found' });
      const messages = MOCK_DATA.messages.filter(m => m.conversation_id === id);
      return { ...conv, messages };
    }

    const { data: conv, error: convErr } = await supabase
      .from('conversations')
      .select('*, customer:customers(*), agent:agents(*)')
      .eq('id', id)
      .single();

    if (convErr) return reply.status(404).send({ error: 'Conversation not found' });

    const { data: messages } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', id)
      .order('created_at', { ascending: true });

    return { ...conv, messages: messages || [] };
  });

  // Update conversation (assign agent, change status/priority)
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params;
    const updates = request.body;

    if (!isSupabaseConfigured()) {
      const conv = MOCK_DATA.conversations.find(c => c.id === id);
      if (conv) Object.assign(conv, updates);
      return conv;
    }

    const { data, error } = await supabase
      .from('conversations')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, customer:customers(*), agent:agents(*)')
      .single();

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // AI-powered auto-routing
  fastify.post('/:id/route', async (request, reply) => {
    const { id } = request.params;

    if (!isSupabaseConfigured()) {
      const conv = MOCK_DATA.conversations.find(c => c.id === id);
      const routing = await routeConversation({
        subject: conv?.subject || '',
        category: conv?.ai_category || 'general',
        priority: conv?.priority || 'medium',
        lastMessage: '',
      });
      return routing;
    }

    const { data: conv } = await supabase
      .from('conversations')
      .select('*, messages(*)')
      .eq('id', id)
      .single();

    if (!conv) return reply.status(404).send({ error: 'Not found' });

    const lastMsg = conv.messages?.[conv.messages.length - 1]?.content || '';
    const routing = await routeConversation({
      subject: conv.subject,
      category: conv.ai_category,
      priority: conv.priority,
      lastMessage: lastMsg,
    });

    // Apply routing
    await supabase
      .from('conversations')
      .update({
        assigned_agent_id: routing.agent_id,
        priority: routing.priority,
        status: 'assigned',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    return routing;
  });

  // Get conversation stats
  fastify.get('/stats/overview', async (request, reply) => {
    if (!isSupabaseConfigured()) {
      return {
        total: MOCK_DATA.conversations.length,
        open: MOCK_DATA.conversations.filter(c => c.status === 'open').length,
        assigned: MOCK_DATA.conversations.filter(c => c.status === 'assigned').length,
        resolved: MOCK_DATA.conversations.filter(c => c.status === 'resolved').length,
        avgSentiment: 0.19,
        channels: { chat: 2, whatsapp: 1, email: 1, voice: 0, sms: 0 },
      };
    }

    const { data: conversations } = await supabase.from('conversations').select('status, channel, sentiment_score');
    const total = conversations?.length || 0;
    const stats = {
      total,
      open: conversations?.filter(c => c.status === 'open').length || 0,
      assigned: conversations?.filter(c => c.status === 'assigned').length || 0,
      resolved: conversations?.filter(c => c.status === 'resolved').length || 0,
      avgSentiment: total ? (conversations.reduce((s, c) => s + (c.sentiment_score || 0), 0) / total).toFixed(2) : 0,
      channels: {
        chat: conversations?.filter(c => c.channel === 'chat').length || 0,
        whatsapp: conversations?.filter(c => c.channel === 'whatsapp').length || 0,
        email: conversations?.filter(c => c.channel === 'email').length || 0,
        voice: conversations?.filter(c => c.channel === 'voice').length || 0,
        sms: conversations?.filter(c => c.channel === 'sms').length || 0,
      },
    };
    return stats;
  });
}
