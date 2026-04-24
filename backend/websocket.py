import asyncio
import json
from fastapi import WebSocket, WebSocketDisconnect

class WebSocketManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"Client connected. Active: {len(self.active_connections)}")
        
    async def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            print(f"Client disconnected. Active: {len(self.active_connections)}")
        
    async def broadcast(self, message: dict):
        if not self.active_connections:
            return
            
        text_message = json.dumps(message)
        # Create a list of tasks for parallel broadcasting
        tasks = []
        for connection in self.active_connections:
            tasks.append(self._send_safe(connection, text_message))
        
        if tasks:
            await asyncio.gather(*tasks)

    async def _send_safe(self, connection, message):
        try:
            await connection.send_text(message)
        except Exception as e:
            print(f"Error broadcasting message: {e}")
            # Optional: auto-disconnect on failure
            # await self.disconnect(connection)
