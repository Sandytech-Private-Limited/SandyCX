const connections = new Map(); // agentId -> ws
const widgetConnections = new Map(); // conversationId -> ws

export function wsHandler(connection, req) {
  const ws = connection;

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw.toString());

      switch (data.type) {
        case 'agent:register':
          connections.set(data.agentId, ws);
          ws.agentId = data.agentId;
          broadcastToAgents({ type: 'agent:online', agentId: data.agentId });
          break;

        case 'widget:register':
          widgetConnections.set(data.conversationId, ws);
          ws.conversationId = data.conversationId;
          break;

        case 'message:new':
          handleNewMessage(data);
          break;

        case 'agent:typing':
          const widgetWs = widgetConnections.get(data.conversationId);
          if (widgetWs && widgetWs.readyState === 1) {
            widgetWs.send(JSON.stringify({ type: 'agent:typing', agentName: data.agentName }));
          }
          break;

        case 'customer:typing':
          broadcastToAgents({ type: 'customer:typing', conversationId: data.conversationId, customerName: data.customerName });
          break;
      }
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });

  ws.on('close', () => {
    if (ws.agentId) {
      connections.delete(ws.agentId);
      broadcastToAgents({ type: 'agent:offline', agentId: ws.agentId });
    }
    if (ws.conversationId) {
      widgetConnections.delete(ws.conversationId);
    }
  });
}

function handleNewMessage(data) {
  // Broadcast to all agents
  broadcastToAgents({
    type: 'message:new',
    message: data.message,
    conversationId: data.conversationId,
  });

  // Send to widget if customer-facing
  if (data.message.sender_type === 'agent' || data.message.sender_type === 'bot') {
    const widgetWs = widgetConnections.get(data.conversationId);
    if (widgetWs && widgetWs.readyState === 1) {
      widgetWs.send(JSON.stringify({
        type: 'message:new',
        message: data.message,
      }));
    }
  }
}

export function broadcastToAgents(payload) {
  const msg = JSON.stringify(payload);
  connections.forEach((ws) => {
    if (ws.readyState === 1) {
      ws.send(msg);
    }
  });
}

export function sendToWidget(conversationId, payload) {
  const ws = widgetConnections.get(conversationId);
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}
