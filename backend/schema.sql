-- iammasterheavenly analytics schema (created automatically by backend/analytics.py on startup).
-- Works on SQLite and MySQL 8+. No IP addresses or personal information are stored.

CREATE TABLE IF NOT EXISTS analytics_events (
  id                  INTEGER PRIMARY KEY AUTO_INCREMENT,  -- SQLite: INTEGER PRIMARY KEY AUTOINCREMENT
  event_type          VARCHAR(32)  NOT NULL,               -- 'page_view' | 'calculator_run'
  path                VARCHAR(200) NOT NULL DEFAULT '/',
  session_hash        VARCHAR(32)  NOT NULL,               -- sha256(salt + random per-tab id), truncated
  trip_mode           VARCHAR(16)  NULL,                   -- 'full' | 'mid'
  has_existing_fuel   BOOLEAN      NULL,
  vehicle_condition   VARCHAR(16)  NULL,                   -- 'modern' | 'older' | 'worn'
  driving_environment VARCHAR(16)  NULL,                   -- 'highway' | 'mixed' | 'city'
  unit_used           VARCHAR(8)   NULL,                   -- 'l100' | 'kml'
  created_at          DATETIME     NOT NULL                -- UTC
);
CREATE INDEX ix_analytics_events_event_type   ON analytics_events (event_type);
CREATE INDEX ix_analytics_events_session_hash ON analytics_events (session_hash);
CREATE INDEX ix_analytics_events_created_at   ON analytics_events (created_at);

CREATE TABLE IF NOT EXISTS business_profile (
  id         INTEGER PRIMARY KEY,   -- always 1
  data       TEXT     NOT NULL,     -- JSON document edited in /founder-portal
  updated_at DATETIME NOT NULL
);
