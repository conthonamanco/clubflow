-- ClubFlow schema. `npm run seed` runs this file, so it drops what it creates first.
-- Date-times are Vietnam local time written as text 'YYYY-MM-DDTHH:mm', as in the contract.

DROP TABLE IF EXISTS notifications, assessments, schedule_rows, schedules, applications,
  interviewer_positions, interviewers, rooms, positions, departments, campaigns, users CASCADE;
DROP SEQUENCE IF EXISTS application_number;

CREATE TABLE users (
  id            text PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  role          text NOT NULL CHECK (role IN ('executive', 'applicant', 'interviewer')),
  password_hash text NOT NULL
);

-- One campaign: its published fields, the Executive's draft, the interview setup and the API clock.
CREATE TABLE campaigns (
  id                  text PRIMARY KEY,
  name                text NOT NULL,
  club                text NOT NULL,
  description         text NOT NULL,
  instructions        text NOT NULL,
  opens_at            text NOT NULL CHECK (opens_at ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$'),
  closes_at           text NOT NULL CHECK (closes_at ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$'),
  draft               jsonb NOT NULL,
  closed              boolean NOT NULL DEFAULT false,
  duration            integer NOT NULL CHECK (duration IN (15, 20, 30)),
  slots               text[] NOT NULL,
  clock               text NOT NULL,
  interviews_complete boolean NOT NULL DEFAULT false
);

CREATE TABLE departments (
  campaign_id text NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
  id          text NOT NULL,
  name        text NOT NULL,
  sort        integer NOT NULL,
  PRIMARY KEY (campaign_id, id)
);

CREATE TABLE positions (
  campaign_id   text NOT NULL,
  id            text NOT NULL,
  department_id text NOT NULL,
  title         text NOT NULL,
  quota         integer NOT NULL CHECK (quota BETWEEN 1 AND 1000),
  description   text NOT NULL,
  requirements  text NOT NULL,
  sort          integer NOT NULL,
  PRIMARY KEY (campaign_id, id),
  FOREIGN KEY (campaign_id, department_id) REFERENCES departments (campaign_id, id) DEFERRABLE INITIALLY DEFERRED
);

-- Interviewers are users with the interviewer role; this table holds their availability.
CREATE TABLE interviewers (
  user_id text PRIMARY KEY REFERENCES users (id),
  slots   text[] NOT NULL DEFAULT '{}',
  sort    integer NOT NULL
);

CREATE TABLE interviewer_positions (
  user_id     text NOT NULL REFERENCES interviewers (user_id),
  campaign_id text NOT NULL,
  position_id text NOT NULL,
  PRIMARY KEY (user_id, campaign_id, position_id),
  FOREIGN KEY (campaign_id, position_id) REFERENCES positions (campaign_id, id) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE rooms (
  id       text PRIMARY KEY,
  name     text NOT NULL,
  selected boolean NOT NULL DEFAULT false
);

CREATE SEQUENCE application_number;

CREATE TABLE applications (
  id           text PRIMARY KEY,
  campaign_id  text NOT NULL,
  position_id  text NOT NULL,
  owner_id     text NOT NULL REFERENCES users (id),
  student_id   text NOT NULL,
  name         text NOT NULL,
  email        text NOT NULL,
  statement    text NOT NULL,
  slots        text[] NOT NULL,
  cv_name      text NOT NULL,
  cv_file      text NOT NULL,
  submitted_at text NOT NULL,
  status       text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'shortlisted', 'rejected')),
  note         text NOT NULL DEFAULT '',
  decision     text CHECK (decision IN ('Pass', 'Fail')),
  result       text CHECK (result IN ('Pass', 'Fail')),
  UNIQUE (owner_id, campaign_id, position_id),
  FOREIGN KEY (campaign_id, position_id) REFERENCES positions (campaign_id, id) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE schedules (
  campaign_id text PRIMARY KEY REFERENCES campaigns (id) ON DELETE CASCADE,
  date        text NOT NULL,
  start_time  text NOT NULL,
  end_time    text NOT NULL,
  duration    integer NOT NULL CHECK (duration IN (15, 20, 30)),
  status      text NOT NULL CHECK (status IN ('draft', 'confirmed'))
);

-- The saved assignment of each shortlisted application; statuses are computed when read.
CREATE TABLE schedule_rows (
  application_id text PRIMARY KEY REFERENCES applications (id),
  start_time     text,
  interviewer_id text REFERENCES users (id),
  room_id        text REFERENCES rooms (id)
);

CREATE TABLE assessments (
  application_id text PRIMARY KEY REFERENCES applications (id),
  interviewer_id text NOT NULL REFERENCES users (id),
  rating         integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback       text NOT NULL
);

CREATE TABLE notifications (
  id             text PRIMARY KEY,
  application_id text NOT NULL REFERENCES applications (id),
  user_id        text NOT NULL REFERENCES users (id),
  result         text NOT NULL CHECK (result IN ('Pass', 'Fail')),
  message        text NOT NULL
);
