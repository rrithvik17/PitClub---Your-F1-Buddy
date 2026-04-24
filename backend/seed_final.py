from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, DateTime, Boolean
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import create_engine
import datetime

# Unified Database Configuration for Seeding
SQLALCHEMY_DATABASE_URL = "sqlite:///./f1_analytics.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Models
class Team(Base):
    __tablename__ = "teams"
    id = Column(String, primary_key=True)
    name = Column(String)
    base = Column(String)
    power_unit = Column(String)
    performance_index = Column(Float)
    engine_power = Column(Float)
    aero_efficiency = Column(Float)
    development_trend = Column(String)
    drivers = relationship("Driver", back_populates="team")

class Driver(Base):
    __tablename__ = "drivers"
    id = Column(String, primary_key=True)
    name = Column(String)
    team_id = Column(String, ForeignKey("teams.id"))
    age = Column(Integer)
    skill_rating = Column(Float)
    consistency_score = Column(Float)
    overtaking_success_rate = Column(Float)
    wet_performance = Column(Float)
    experience = Column(Integer)
    career_wins = Column(Integer)
    career_podiums = Column(Integer)
    current_form = Column(String)
    nationality = Column(String)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    best_tracks = Column(JSON)
    team = relationship("Team", back_populates="drivers")

class Race(Base):
    __tablename__ = "races"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    location = Column(String)
    track_type = Column(String)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String, default="upcoming")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    points = Column(Integer, default=300)
    is_active = Column(Boolean, default=True)

class MarketPrediction(Base):
    __tablename__ = "market_predictions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    race_id = Column(Integer, ForeignKey("races.id"))
    prediction_type = Column(String)
    predicted_value = Column(String)
    points_wagered = Column(Integer)
    is_correct = Column(Boolean, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

def run_seed():
    print("Dropping and recreating all tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    print("Seeding teams...")
    teams = [
        Team(id="red_bull", name="Red Bull Racing", performance_index=94.5, engine_power=96.0, aero_efficiency=95.0, development_trend="stable"),
        Team(id="ferrari", name="Scuderia Ferrari", performance_index=93.0, engine_power=97.5, aero_efficiency=91.0, development_trend="up"),
        Team(id="mclaren", name="McLaren F1 Team", performance_index=92.5, engine_power=94.0, aero_efficiency=93.5, development_trend="up"),
        Team(id="mercedes", name="Mercedes-AMG Petronas", performance_index=90.0, engine_power=95.0, aero_efficiency=89.5, development_trend="stable"),
        Team(id="aston_martin", name="Aston Martin Aramco", performance_index=88.5, engine_power=94.0, aero_efficiency=88.0, development_trend="down"),
        Team(id="alpine", name="Alpine F1 Team", performance_index=85.0, engine_power=92.0, aero_efficiency=84.0, development_trend="stable"),
        Team(id="williams", name="Williams Racing", performance_index=86.5, engine_power=95.0, aero_efficiency=85.0, development_trend="up"),
        Team(id="haas", name="Haas F1 Team", performance_index=84.0, engine_power=95.0, aero_efficiency=82.0, development_trend="up"),
        Team(id="rb", name="Visa Cash App RB", performance_index=85.5, engine_power=96.0, aero_efficiency=83.5, development_trend="stable"),
        Team(id="sauber", name="Stake F1 Team Sauber", performance_index=82.0, engine_power=94.0, aero_efficiency=81.0, development_trend="stable")
    ]
    db.add_all(teams)
    db.commit()

    print("Seeding drivers...")
    drivers = [
        # Red Bull
        Driver(id="max_verstappen", name="Max Verstappen", team_id="red_bull", skill_rating=98.5, consistency_score=0.96, overtaking_success_rate=0.88, wet_performance=0.95, experience=11, career_wins=61, career_podiums=105, current_form="excellent", nationality="Dutch", strengths=["Race Pace"], weaknesses=["None"], best_tracks=["Spa"]),
        Driver(id="perez", name="Sergio Perez", team_id="red_bull", skill_rating=88.0, consistency_score=0.82, overtaking_success_rate=0.85, wet_performance=0.88, experience=15, career_wins=6, career_podiums=35, current_form="average", nationality="Mexican", strengths=["Tire Management"], weaknesses=["Qualifying Pace"], best_tracks=["Baku"]),
        
        # Ferrari
        Driver(id="leclerc", name="Charles Leclerc", team_id="ferrari", skill_rating=96.2, consistency_score=0.88, overtaking_success_rate=0.92, wet_performance=0.82, experience=8, career_wins=7, career_podiums=36, current_form="good", nationality="Monegasque", strengths=["Qualifying"], weaknesses=["Aggressiveness"], best_tracks=["Monaco"]),
        Driver(id="hamilton", name="Lewis Hamilton", team_id="ferrari", skill_rating=96.5, consistency_score=0.94, overtaking_success_rate=0.90, wet_performance=0.96, experience=19, career_wins=103, career_podiums=197, current_form="excellent", nationality="British", strengths=["Race Management"], weaknesses=["None"], best_tracks=["Silverstone"]),
        
        # McLaren
        Driver(id="norris", name="Lando Norris", team_id="mclaren", skill_rating=95.8, consistency_score=0.92, overtaking_success_rate=0.86, wet_performance=0.88, experience=7, career_wins=1, career_podiums=15, current_form="good", nationality="British", strengths=["Smoothness"], weaknesses=["Starts"], best_tracks=["Hungaroring"]),
        Driver(id="piastri", name="Oscar Piastri", team_id="mclaren", skill_rating=93.5, consistency_score=0.91, overtaking_success_rate=0.84, wet_performance=0.80, experience=3, career_wins=0, career_podiums=2, current_form="good", nationality="Australian", strengths=["Calmness"], weaknesses=["Tire Deg"], best_tracks=["Silverstone"]),
        
        # Mercedes
        Driver(id="russell", name="George Russell", team_id="mercedes", skill_rating=94.5, consistency_score=0.89, overtaking_success_rate=0.84, wet_performance=0.85, experience=7, career_wins=2, career_podiums=11, current_form="average", nationality="British", strengths=["Qualifying"], weaknesses=["Race Craft"], best_tracks=["Interlagos"]),
        Driver(id="antonelli", name="Andrea Kimi Antonelli", team_id="mercedes", skill_rating=91.0, consistency_score=0.85, overtaking_success_rate=0.88, wet_performance=0.80, experience=1, career_wins=0, career_podiums=0, current_form="new", nationality="Italian", strengths=["Raw Speed"], weaknesses=["Experience"], best_tracks=["Monza"]),
        
        # Aston Martin
        Driver(id="alonso", name="Fernando Alonso", team_id="aston_martin", skill_rating=95.0, consistency_score=0.95, overtaking_success_rate=0.94, wet_performance=0.92, experience=23, career_wins=32, career_podiums=106, current_form="good", nationality="Spanish", strengths=["Racecraft"], weaknesses=["None"], best_tracks=["Suzuka"]),
        Driver(id="stroll", name="Lance Stroll", team_id="aston_martin", skill_rating=85.0, consistency_score=0.78, overtaking_success_rate=0.80, wet_performance=0.90, experience=9, career_wins=0, career_podiums=3, current_form="average", nationality="Canadian", strengths=["Starts"], weaknesses=["Consistency"], best_tracks=["Montreal"]),
        
        # Alpine
        Driver(id="gasly", name="Pierre Gasly", team_id="alpine", skill_rating=89.5, consistency_score=0.86, overtaking_success_rate=0.82, wet_performance=0.84, experience=9, career_wins=1, career_podiums=4, current_form="average", nationality="French", strengths=["Determination"], weaknesses=["Patience"], best_tracks=["Monza"]),
        Driver(id="doohan", name="Jack Doohan", team_id="alpine", skill_rating=86.0, consistency_score=0.82, overtaking_success_rate=0.84, wet_performance=0.78, experience=1, career_wins=0, career_podiums=0, current_form="new", nationality="Australian", strengths=["Technical Knowledge"], weaknesses=["Experience"], best_tracks=["Melbourne"]),
        
        # Williams
        Driver(id="albon", name="Alexander Albon", team_id="williams", skill_rating=91.0, consistency_score=0.90, overtaking_success_rate=0.85, wet_performance=0.82, experience=7, career_wins=0, career_podiums=2, current_form="good", nationality="Thai", strengths=["Overtaking"], weaknesses=["Aggression"], best_tracks=["Silverstone"]),
        Driver(id="sainz", name="Carlos Sainz", team_id="williams", skill_rating=94.5, consistency_score=0.93, overtaking_success_rate=0.88, wet_performance=0.86, experience=11, career_wins=3, career_podiums=22, current_form="excellent", nationality="Spanish", strengths=["Intelligence"], weaknesses=["None"], best_tracks=["Singapore"]),
        
        # Haas
        Driver(id="ocon", name="Esteban Ocon", team_id="haas", skill_rating=89.0, consistency_score=0.87, overtaking_success_rate=0.82, wet_performance=0.88, experience=9, career_wins=1, career_podiums=3, current_form="average", nationality="French", strengths=["Defending"], weaknesses=["Inter-team"], best_tracks=["Hungaroring"]),
        Driver(id="bearman", name="Oliver Bearman", team_id="haas", skill_rating=88.5, consistency_score=0.84, overtaking_success_rate=0.90, wet_performance=0.80, experience=1, career_wins=0, career_podiums=0, current_form="new", nationality="British", strengths=["Adaptability"], weaknesses=["Experience"], best_tracks=["Jeddah"]),
        
        # VCARB (RB)
        Driver(id="tsunoda", name="Yuki Tsunoda", team_id="rb", skill_rating=89.0, consistency_score=0.85, overtaking_success_rate=0.86, wet_performance=0.82, experience=6, career_wins=0, career_podiums=0, current_form="good", nationality="Japanese", strengths=["Aggression"], weaknesses=["Temperament"], best_tracks=["Suzuka"]),
        Driver(id="lawson", name="Liam Lawson", team_id="rb", skill_rating=89.5, consistency_score=0.88, overtaking_success_rate=0.84, wet_performance=0.85, experience=2, career_wins=0, career_podiums=0, current_form="good", nationality="New Zealander", strengths=["Feedback"], weaknesses=["Experience"], best_tracks=["Singapore"]),

        # Sauber
        Driver(id="hulkenberg", name="Nico Hulkenberg", team_id="sauber", skill_rating=90.5, consistency_score=0.91, overtaking_success_rate=0.82, wet_performance=0.88, experience=14, career_wins=0, career_podiums=0, current_form="average", nationality="German", strengths=["Qualifying"], weaknesses=["Podium luck"], best_tracks=["Brazil"]),
        Driver(id="bortoleto", name="Gabriel Bortoleto", team_id="sauber", skill_rating=87.0, consistency_score=0.84, overtaking_success_rate=0.86, wet_performance=0.78, experience=1, career_wins=0, career_podiums=0, current_form="new", nationality="Brazilian", strengths=["Race Management"], weaknesses=["Experience"], best_tracks=["Interlagos"]),

        # Extra (e.g., Colapinto, Bottas, Zhou who might still have results in Ergast)
        Driver(id="colapinto", name="Franco Colapinto", team_id="williams", skill_rating=88.0, consistency_score=0.85, overtaking_success_rate=0.88, wet_performance=0.82, experience=1, career_wins=0, career_podiums=0, current_form="good", nationality="Argentinian", strengths=["Adaptability"], weaknesses=["Experience"], best_tracks=["Monza"]),
        Driver(id="bottas", name="Valtteri Bottas", team_id="sauber", skill_rating=90.0, consistency_score=0.92, overtaking_success_rate=0.80, wet_performance=0.84, experience=13, career_wins=10, career_podiums=67, current_form="average", nationality="Finnish", strengths=["Qualifying Pace"], weaknesses=["Race Craft"], best_tracks=["Sochi"]),
        Driver(id="zhou", name="Guanyu Zhou", team_id="sauber", skill_rating=86.0, consistency_score=0.84, overtaking_success_rate=0.82, wet_performance=0.82, experience=4, career_wins=0, career_podiums=0, current_form="average", nationality="Chinese", strengths=["Consistency"], weaknesses=["Qualifying Pace"], best_tracks=["Shanghai"])
    ]
    db.add_all(drivers)

    print("Seeding races...")
    races = [
        Race(id=1, name="Bahrain Grand Prix", location="Sakhir", track_type="Fast", status="upcoming"),
        Race(id=2, name="Saudi Arabian Grand Prix", location="Jeddah", track_type="Street", status="upcoming"),
        Race(id=3, name="Australian Grand Prix", location="Melbourne", track_type="Technical", status="upcoming")
    ]
    db.add_all(races)

    db.commit()
    db.close()
    print("SUCCESS: Full 2026 production dataset initialized.")

if __name__ == "__main__":
    run_seed()
