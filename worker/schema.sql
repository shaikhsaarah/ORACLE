CREATE TABLE IF NOT EXISTS sessions (
  participant_id TEXT PRIMARY KEY,
  group_name TEXT NOT NULL CHECK (group_name IN ('A','B')),
  assignment_source TEXT,
  started_at TEXT NOT NULL,
  consented_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS responses (
  participant_id TEXT NOT NULL,
  group_name TEXT NOT NULL CHECK (group_name IN ('A','B')),
  scenario_id TEXT NOT NULL,
  answer TEXT NOT NULL CHECK (answer IN ('accept','reject','defer')),
  correct INTEGER NOT NULL CHECK (correct IN (0,1)),
  decision_time_ms INTEGER NOT NULL CHECK (decision_time_ms >= 0),
  answered_at TEXT NOT NULL,
  PRIMARY KEY (participant_id, scenario_id),
  FOREIGN KEY (participant_id) REFERENCES sessions(participant_id)
);
CREATE INDEX IF NOT EXISTS idx_responses_group ON responses(group_name);
CREATE INDEX IF NOT EXISTS idx_responses_scenario ON responses(scenario_id);
