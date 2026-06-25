export const createAlertWebSocket = (
  userId: number,
  onMessage: (alert: any) => void,
  onConnect?: () => void,
  onDisconnect?: () => void
): WebSocket | null => {
  if (!userId) return null;
  
  const ws = new WebSocket(`ws://localhost:8085/ws/alerts?userId=${userId}`);
  
  ws.onopen = () => {
    console.log(`[WebSocket] Connected to alerts stream for user ${userId}`);
    if (onConnect) onConnect();
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (e) {
      console.error("[WebSocket] Failed to parse alert JSON:", event.data, e);
    }
  };

  ws.onclose = (event) => {
    console.log("[WebSocket] Connection closed", event);
    if (onDisconnect) onDisconnect();
  };

  ws.onerror = (error) => {
    console.error("[WebSocket] Error occurred:", error);
  };
  
  return ws;
};
