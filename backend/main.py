import asyncio
import json
import os
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from backend.data_loader import load_session_data, get_track_layout, get_driver_data
from backend.processor import RaceProcessor
from backend.engines.replay import ReplayEngine
from backend.engines.live import LiveEngine

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global simulation state
processor = None
replay_engine = None
live_engine = None
current_engine = None
track_layout = None
drivers_info = None
track_name = "Loading..."
track_length = 0

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

ws_manager = ConnectionManager()

async def load_race_session(year=2024, gp='Belgium'):
    global processor, replay_engine, live_engine, current_engine, track_layout, drivers_info, track_name, track_length
    
    print(f">>> SYSTEM: Reconstructing {year} {gp} session...")
    
    # Notify clients that we are loading
    await ws_manager.broadcast({
        "type": "status",
        "message": f"Neural Link: Loading {gp} {year} Telemetry...",
        "is_loading": True
    })

    try:
        # Stop current engine to prevent streaming old data during load
        if current_engine:
            current_engine.stop()

        # Fetch data (This can take time)
        session = load_session_data(year, gp, 'R')
        
        # Process data
        track_layout, track_name, track_length = get_track_layout(session)
        drivers_info, telemetry_data, laps_history = get_driver_data(session)
        
        # Initialize simulation components
        processor = RaceProcessor(track_layout, telemetry_data, drivers_info, laps_history)
        replay_engine = ReplayEngine(processor)
        live_engine = LiveEngine(processor)
        
        # Default to replay mode
        current_engine = replay_engine
        current_engine.start(initial_offset=0.0) 
        
        print(f">>> SYSTEM: Success. {track_name} initialized.")
        return True
    except Exception as e:
        print(f">>> ERROR: Failed to load session: {e}")
        await ws_manager.broadcast({
            "type": "status",
            "message": f"Neural Crash: Failed to load {gp}. Reverting...",
            "is_loading": False
        })
        return False

@app.on_event("startup")
async def startup_event():
    # Load default race on startup
    asyncio.create_task(load_race_session(2024, 'Belgium'))
    asyncio.create_task(run_streaming_loop())

async def run_streaming_loop():
    while True:
        if ws_manager and current_engine and current_engine.is_running and not getattr(current_engine, 'is_paused', False):
            try:
                payload = current_engine.step()
                await ws_manager.broadcast(payload)
            except Exception as e:
                print(f"Step Error: {e}")
        await asyncio.sleep(0.5)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        # Send initial state
        if track_layout:
            await websocket.send_json({
                "type": "init",
                "mode": current_engine.mode if current_engine else "replay",
                "track": track_layout,
                "track_name": track_name,
                "track_length": track_length,
                "drivers": drivers_info,
                "total_laps": current_engine.total_laps if current_engine else 44,
                "state": current_engine.state if current_engine else "WAITING"
            })
            
        while True:
            data = await websocket.receive_text()
            cmd = json.loads(data)
            
            if cmd.get('type') == 'select_race':
                year = cmd.get('year', 2024)
                gp = cmd.get('gp', 'Belgium')
                gp_fixed = gp.replace('_', ' ')
                
                # Load new race session
                success = await load_race_session(year, gp_fixed)
                if success:
                    await ws_manager.broadcast({
                        "type": "init",
                        "mode": current_engine.mode,
                        "track": track_layout,
                        "track_name": track_name,
                        "track_length": track_length,
                        "drivers": drivers_info,
                        "total_laps": current_engine.total_laps,
                        "state": current_engine.state
                    })

            elif cmd.get('type') == 'set_speed':
                if hasattr(current_engine, 'set_speed'):
                    current_engine.set_speed(float(cmd.get('speed', 1.0)))
                    
            elif cmd.get('type') == 'seek':
                if hasattr(current_engine, 'seek'):
                    current_engine.seek(float(cmd.get('offset', 0)))

            elif cmd.get('type') == 'pause':
                if hasattr(current_engine, 'pause'):
                    current_engine.pause()

            elif cmd.get('type') == 'resume':
                if hasattr(current_engine, 'resume'):
                    current_engine.resume()
                    
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
