-- PostgreSQL schema for F1 Analytics Platform

CREATE TABLE IF NOT EXISTS drivers (
    driver_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    nationality VARCHAR(50),
    permanent_number INT,
    elo_rating FLOAT DEFAULT 1500.0,
    consistency_score FLOAT DEFAULT 0.0
);

CREATE TABLE IF NOT EXISTS constructors (
    constructor_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    nationality VARCHAR(50),
    performance_index FLOAT DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS races (
    race_id SERIAL PRIMARY KEY,
    year INT,
    round INT,
    circuit_id VARCHAR(50),
    race_name VARCHAR(100),
    date DATE,
    weather_temp FLOAT,
    weather_humidity FLOAT
);

CREATE TABLE IF NOT EXISTS race_results (
    result_id SERIAL PRIMARY KEY,
    race_id INT REFERENCES races(race_id),
    driver_id VARCHAR(50) REFERENCES drivers(driver_id),
    constructor_id VARCHAR(50) REFERENCES constructors(constructor_id),
    grid INT,
    position INT,
    points FLOAT,
    status VARCHAR(50),
    fastest_lap_time VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS car_performance_history (
    id SERIAL PRIMARY KEY,
    constructor_id VARCHAR(50) REFERENCES constructors(constructor_id),
    race_id INT REFERENCES races(race_id),
    upgrade_impact FLOAT,
    aero_efficiency FLOAT,
    power_unit_index FLOAT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
