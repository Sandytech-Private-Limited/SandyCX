import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import rateLimit from '@fastify/rate-limit';
import dotenv from 'dotenv';
import { conversationRoutes } from './routes/conversations.js';
import { messageRoutes } from './routes/messages.js';
import { customerRoutes } from './routes/customers.js';
import { agentRoutes } from './routes/agents.js';
import { aiRoutes } from './routes/ai.js';
import { analyticsRoutes } from './routes/analytics.js';
import { chatWidgetRoutes } from './routes/chatWidget.js';
import { wsHandler } from './services/websocket.js';

dotenv.config();

const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
  },
});

// Plugins
await fastify.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
});

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

await fastify.register(websocket);

// Health check
fastify.get('/health', async () => ({ status: 'ok', service: 'sandycx-backend', timestamp: new Date().toISOString() }));

// API Routes
fastify.register(conversationRoutes, { prefix: '/api/conversations' });
fastify.register(messageRoutes, { prefix: '/api/messages' });
fastify.register(customerRoutes, { prefix: '/api/customers' });
fastify.register(agentRoutes, { prefix: '/api/agents' });
fastify.register(aiRoutes, { prefix: '/api/ai' });
fastify.register(analyticsRoutes, { prefix: '/api/analytics' });
fastify.register(chatWidgetRoutes, { prefix: '/api/widget' });

// WebSocket for real-time messaging
fastify.register(async function (fastify) {
  fastify.get('/ws', { websocket: true }, wsHandler);
});

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001');
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(`SandyCX Backend running on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
