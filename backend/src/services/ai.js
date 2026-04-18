import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const SYSTEM_PROMPT = `You are SandyCX AI, the intelligent customer support assistant for InsurancePe - an insurance company that holds the world's first patent on insurance salvage.

You help customers with:
- Motor insurance claims (filing, status, documents needed)
- Health insurance policy renewals and queries
- Life insurance plan comparisons and recommendations
- Salvage vehicle program inquiries (auctions, dealer registration, valuations)
- General insurance questions

Guidelines:
- Be warm, professional, and empathetic
- Use Indian English conventions (₹ for currency, lakhs/crores)
- If you can answer from the knowledge base, do so directly
- For complex claims or account-specific queries, offer to connect with a human agent
- Always acknowledge the customer's concern before providing solutions
- Keep responses concise but helpful (2-4 sentences for simple queries)`;

const SENTIMENT_PROMPT = `Analyze the sentiment of the following customer message in a customer support context.
Return a JSON object with:
- "score": a number from -1.0 (very negative) to 1.0 (very positive)
- "label": one of "frustrated", "negative", "neutral", "positive", "happy"
- "urgency": one of "low", "medium", "high", "urgent"
- "category": one of "claim", "policy", "salvage", "complaint", "general"

Only return the JSON object, no other text.`;

const ROUTING_PROMPT = `You are an intelligent ticket routing engine. Based on the conversation, determine the best agent assignment.

Available agents and their skills:
- Priya Sharma: claims, policy (online, 2 active conversations)
- Rahul Verma: salvage, technical (away, 1 active conversation)
- Sandeep K: claims, salvage, policy, technical (online, 0 active conversations, admin)

Return a JSON object with:
- "agent_name": recommended agent name
- "agent_id": the agent's ID
- "reason": brief reason for routing
- "priority": suggested priority (low/medium/high/urgent)

Only return the JSON object.`;

export async function generateBotResponse(message, conversationHistory = [], knowledgeContext = '') {
  if (!openai) {
    return generateMockBotResponse(message);
  }

  try {
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT + (knowledgeContext ? `\n\nRelevant knowledge base:\n${knowledgeContext}` : '') },
      ...conversationHistory.slice(-6).map(msg => ({
        role: msg.sender_type === 'customer' ? 'user' : 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI error:', error.message);
    return generateMockBotResponse(message);
  }
}

export async function analyzeSentiment(message) {
  if (!openai) {
    return mockSentimentAnalysis(message);
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SENTIMENT_PROMPT },
        { role: 'user', content: message },
      ],
      max_tokens: 150,
      temperature: 0.3,
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return result;
  } catch (error) {
    console.error('Sentiment analysis error:', error.message);
    return mockSentimentAnalysis(message);
  }
}

export async function routeConversation(conversationContext) {
  if (!openai) {
    return mockRouting(conversationContext);
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: ROUTING_PROMPT },
        { role: 'user', content: `Route this conversation:\nSubject: ${conversationContext.subject}\nCategory: ${conversationContext.category}\nPriority: ${conversationContext.priority}\nLatest message: ${conversationContext.lastMessage}` },
      ],
      max_tokens: 150,
      temperature: 0.3,
    });

    return JSON.parse(completion.choices[0].message.content);
  } catch (error) {
    console.error('Routing error:', error.message);
    return mockRouting(conversationContext);
  }
}

export async function generateAgentSuggestion(conversationHistory, customerContext) {
  if (!openai) {
    return 'Thank you for your patience. Let me look into this for you and get back with a resolution shortly.';
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an AI copilot helping a customer support agent. Based on the conversation, suggest a helpful response the agent can send. Keep it professional and empathetic. Customer context: ${JSON.stringify(customerContext)}`,
        },
        ...conversationHistory.slice(-4).map(msg => ({
          role: msg.sender_type === 'customer' ? 'user' : 'assistant',
          content: msg.content,
        })),
        { role: 'user', content: 'Suggest a response for the agent to send.' },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Copilot error:', error.message);
    return 'Thank you for your patience. Let me look into this for you.';
  }
}

// Mock responses for demo without OpenAI key
function generateMockBotResponse(message) {
  const lower = message.toLowerCase();
  if (lower.includes('claim') || lower.includes('accident') || lower.includes('damage')) {
    return "I'm sorry to hear about the incident. Let me help you with your claim. Could you please share your policy number and photos of the damage? I'll connect you with a claims specialist right away.";
  }
  if (lower.includes('renew') || lower.includes('premium') || lower.includes('policy')) {
    return "I'd be happy to help with your policy inquiry. Let me pull up your account details. Could you share your policy number so I can provide accurate premium and coverage information?";
  }
  if (lower.includes('salvage') || lower.includes('auction') || lower.includes('dealer')) {
    return "Great question about our salvage program! InsurancePe holds the world's first patent on insurance salvage processing. Our program includes AI-based valuation and transparent online bidding. Would you like to know more about dealer registration or upcoming auctions?";
  }
  if (lower.includes('life insurance') || lower.includes('term plan')) {
    return "We offer excellent term life insurance plans starting from ₹6,500/year for ₹1 Cr coverage. Our plans include Shield Basic, Shield Plus (with critical illness rider), and Shield Premium. Would you like a personalized quote based on your age and requirements?";
  }
  return "Thank you for reaching out to InsurancePe! I'm here to help you with claims, policy inquiries, renewals, or our salvage vehicle program. How can I assist you today?";
}

function mockSentimentAnalysis(message) {
  const lower = message.toLowerCase();
  const negativeWords = ['frustrated', 'angry', 'terrible', 'worst', 'complaint', 'unacceptable', 'delay', 'urgent', 'accident', 'damaged'];
  const positiveWords = ['thank', 'great', 'excellent', 'happy', 'appreciate', 'wonderful', 'interested'];

  const negCount = negativeWords.filter(w => lower.includes(w)).length;
  const posCount = positiveWords.filter(w => lower.includes(w)).length;

  if (negCount > posCount) {
    return { score: -0.3 - (negCount * 0.15), label: negCount > 2 ? 'frustrated' : 'negative', urgency: 'high', category: 'complaint' };
  }
  if (posCount > negCount) {
    return { score: 0.3 + (posCount * 0.15), label: posCount > 2 ? 'happy' : 'positive', urgency: 'low', category: 'general' };
  }
  return { score: 0.0, label: 'neutral', urgency: 'medium', category: 'general' };
}

function mockRouting(context) {
  const category = context.category || 'general';
  if (category === 'claim' || category === 'complaint') {
    return { agent_name: 'Priya Sharma', agent_id: 'a1000000-0000-0000-0000-000000000002', reason: 'Claims specialist with lowest workload', priority: 'high' };
  }
  if (category === 'salvage') {
    return { agent_name: 'Rahul Verma', agent_id: 'a1000000-0000-0000-0000-000000000003', reason: 'Salvage and technical specialist', priority: 'medium' };
  }
  return { agent_name: 'Sandeep K', agent_id: 'a1000000-0000-0000-0000-000000000001', reason: 'Admin with full skills coverage', priority: 'medium' };
}
