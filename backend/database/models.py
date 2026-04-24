from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, DateTime, Boolean
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import create_engine
import datetime

# Database Configuration
SQLALCHEMY_DATABASE_URL = "sqlite:///./f1_analytics.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ORM Models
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
    nationality = Column(String)
    experience = Column(Integer)
    career_wins = Column(Integer)
    career_podiums = Column(Integer)
    current_form = Column(String)
    skill_rating = Column(Float)
    consistency_score = Column(Float)
    overtaking_success_rate = Column(Float)
    wet_performance = Column(Float)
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
