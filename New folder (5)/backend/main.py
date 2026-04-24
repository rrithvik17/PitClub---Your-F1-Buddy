import asyncio
import json
import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

# Absolute imports for running as a module from root
# Local imports 
from data_loader import load_session_data, get_track_layout, get_driver_data
from processor import RaceProcessor
from engines.replay import ReplayEngine
from engines.live import LiveEngine
from websocket import WebSocketManager

app = FastAPI(title="F1 Live Dashboard Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables
processor = None
replay_engine = None
live_engine = None
current_engine = None
ws_manager = WebSocketManager()
track_layout = None
drivers_info = None

async def load_race_session(year=2024, gp='Belgium'):
    global processor, replay_engine, live_engine, current_engine, track_layout, drivers_info
    
    print(f"Loading {year} {gp} session...")
    try:
        session = load_session_data(year, gp, 'R')
        track_layout, scale, offset = get_track_layout(session)
        drivers_info, telemetry_data = get_driver_data(session)
        
        processor = RaceProcessor(track_layout, telemetry_data, drivers_info)
        replay_engine = ReplayEngine(processor)
        live_engine = LiveEngine(processor)
        
        # Default to replay mode for initial load
        current_engine = replay_engine
        current_engine.start(initial_offset=4500) # Start near end for demo
        return True
    except Exception as e:
        print(f"Failed to load session: {e}")
        return False

@app.on_event("startup")
async def startup_event():
    await load_race_session()
    asyncio.create_task(run_streaming_loop())

async def run_streaming_loop():
    while True:
        if ws_manager and current_engine and current_engine.is_running:
            payload = current_engine.step()
            await ws_manager.broadcast(payload)
        await asyncio.sleep(0.5)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global current_engine
    await ws_manager.connect(websocket)
    
    # Send initial state
    if track_layout:
        await websocket.send_json({
            "type": "init",
            "mode": current_engine.mode if current_engine else "replay",
            "track": track_layout,
            "drivers": drivers_info,
            "total_laps": current_engine.total_laps if current_engine else 44
        })
    
    try:
        while True:
            data = await websocket.receive_text()
            cmd = json.loads(data)
            print(f"Received CMD: {cmd}")
            
            if cmd.get('type') == 'set_mode':
                mode = cmd.get('mode')
                if mode == 'live':
                    current_engine = live_engine
                else:
                    current_engine = replay_engine
                if current_engine:
                    current_engine.start()
                    print(f"Switched to {mode} mode")
                
            elif cmd.get('type') == 'set_speed':
                if isinstance(current_engine, ReplayEngine):
                    current_engine.set_speed(float(cmd.get('speed', 1.0)))
                    
            elif cmd.get('type') == 'seek':
                if isinstance(current_engine, ReplayEngine):
                    current_engine.seek(float(cmd.get('offset', 0)))
                    
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket)
    except Exception as e:
        print(f"WS Loop Error: {e}")
        await ws_manager.disconnect(websocket)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
