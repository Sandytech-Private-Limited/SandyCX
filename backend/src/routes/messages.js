import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { analyzeSentiment, generateBotResponse } from '../services/ai.js';
import { broadcastToAgents, sendToWidget } from '../services/websocket.js';
import { MOCK_DATA } from '../utils/mockData.js';

export async function messageRoutes(fastify) {
  // Get messages for a conversation
  fastify.get('/:conversationId', async (request, reply) => {
    const { conversationId } = request.params;

    if (!isSupabaseConfigured()) {
      return MOCK_DATA.messages.filter(m => m.conversation_id === conversationId);
    }

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  // Send a new message (agent or bot)
  fastify.post('/', async (request, reply) => {
    const { conversation_id, sender_type, sender_id, sender_name, content, channel } = request.body;

    // Analyze sentiment
    const sentiment = await analyzeSentiment(content);

    const message = {
      id: crypto.randomUUID(),
      conversation_id,
      sender_type,
      sender_id,
      sender_name,
      content,
      channel,
      content_type: 'text',
      sentiment_score: sentiment.score,
      metadata: {},
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.from('messages').insert(message).select().single();
      if (error) return reply.status(500).send({ error: error.message });

      // Update conversation sentiment
      await supabase.from('conversations').update({
        sentiment_score: sentiment.score,
        sentiment_label: sentiment.label,
        ai_category: sentiment.category,
        updated_at: new Date().toISOString(),
      }).eq('id', conversation_id);

      // Broadcast to agents and widget
      broadcastToAgents({ type: 'message:new', message: data, conversationId: conversation_id });
      if (sender_type !== 'customer') {
        sendToWidget(conversation_id, { type: 'message:new', message: data });
      }

      return data;
    }

    // Mock mode
    MOCK_DATA.messages.push(message);
    broadcastToAgents({ type: 'message:new', message, conversationId: conversation_id });
    return message;
  });

  // Generate AI bot response for a conversation
  fastify.post('/ai-respond', async (request, reply) => {
    const { conversation_id, customer_message, channel } = request.body;

    // Get conversation history
    let history = [];
    let knowledgeContext = '';

    if (isSupabaseConfigured()) {
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation_id)
        .order('created_at', { ascending: true })
        .limit(10);
      history = messages || [];

      // Search knowledge base for relevant context
      const { data: kb } = await supabase
        .from('knowledge_base')
        .select('title, content')
        .limit(3);
      if (kb) {
        knowledgeContext = kb.map(k => `${k.title}: ${k.content}`).join('\n\n');
      }
    } else {
      history = MOCK_DATA.messages.filter(m => m.conversation_id === conversation_id);
    }

    // Generate AI response
    const botResponse = await generateBotResponse(customer_message, history, knowledgeContext);

    // Save bot message
    const botMessage = {
      id: crypto.randomUUID(),
      conversation_id,
      sender_type: 'bot',
      sender_name: 'SandyCX Bot',
      content: botResponse,
      channel,
      content_type: 'text',
      sentiment_score: 0.1,
      metadata: { ai_generated: true },
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      await supabase.from('messages').insert(botMessage);
    } else {
      MOCK_DATA.messages.push(botMessage);
    }

    // Broadcast
    broadcastToAgents({ type: 'message:new', message: botMessage, conversationId: conversation_id });
    sendToWidget(conversation_id, { type: 'message:new', message: botMessage });

    return botMessage;
  });
}
