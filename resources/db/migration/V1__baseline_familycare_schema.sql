-- =============================================================================
-- V1__baseline_familycare_schema.sql
-- Flyway baseline migration for FamilyCare (PostgreSQL / Neon PostgreSQL).
--
-- Preserves all 25 existing JPA entity table structures, column types,
-- nullability constraints, foreign keys, on-delete behaviors, unique
-- constraints, and indexes.
--
-- Uses IF NOT EXISTS so running on an already-initialized database (with
-- baseline-on-migrate=true, baseline-version=0) will not recreate or drop
-- existing tables.
-- =============================================================================

-- 1. users
CREATE TABLE IF NOT EXISTS users (
    id                   BIGSERIAL PRIMARY KEY,
    full_name            VARCHAR(100) NOT NULL,
    email                VARCHAR(150) NOT NULL UNIQUE,
    password             VARCHAR(255) NOT NULL,
    phone_number         VARCHAR(20),
    role                 VARCHAR(30),
    platform_role        VARCHAR(30),
    status               VARCHAR(20)  NOT NULL,
    must_change_password BOOLEAN      NOT NULL DEFAULT FALSE,
    last_login_at        TIMESTAMP,
    blood_group          VARCHAR(10),
    emergency_contact    VARCHAR(20),
    enabled              BOOLEAN      NOT NULL,
    email_verified       BOOLEAN      NOT NULL DEFAULT FALSE,
    auth_provider        VARCHAR(20)  NOT NULL DEFAULT 'LOCAL',
    created_at           TIMESTAMP,
    updated_at           TIMESTAMP
);

-- 2. portal_setting
CREATE TABLE IF NOT EXISTS portal_setting (
    setting_key   VARCHAR(100) PRIMARY KEY,
    setting_value VARCHAR(20)  NOT NULL,
    updated_by    VARCHAR(255),
    updated_at    TIMESTAMP
);

-- 3. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    BIGINT,
    actor_email VARCHAR(150),
    action      VARCHAR(50) NOT NULL,
    target_type VARCHAR(50),
    target_id   BIGINT,
    detail      VARCHAR(500),
    ip          VARCHAR(60),
    created_at  TIMESTAMP   NOT NULL
);

-- 4. usage_events
CREATE TABLE IF NOT EXISTS usage_events (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT,
    session_key VARCHAR(64),
    platform    VARCHAR(20) NOT NULL,
    event_type  VARCHAR(30) NOT NULL,
    feature     VARCHAR(50),
    path        VARCHAR(255),
    app_version VARCHAR(50),
    language    VARCHAR(20),
    created_at  TIMESTAMP   NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_usage_created_at ON usage_events (created_at);
CREATE INDEX IF NOT EXISTS idx_usage_platform   ON usage_events (platform);
CREATE INDEX IF NOT EXISTS idx_usage_user_id    ON usage_events (user_id);

-- 5. api_idempotency_keys
CREATE TABLE IF NOT EXISTS api_idempotency_keys (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       NOT NULL,
    idempotency_key VARCHAR(128) NOT NULL,
    endpoint        VARCHAR(120) NOT NULL,
    response_json   TEXT         NOT NULL,
    created_at      TIMESTAMP    NOT NULL,
    CONSTRAINT uk_api_idempotency_user_key UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_api_idempotency_created_at ON api_idempotency_keys (created_at);

-- 6. households
CREATE TABLE IF NOT EXISTS households (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(120) NOT NULL,
    created_by BIGINT       REFERENCES users (id) ON DELETE CASCADE,
    created_at TIMESTAMP    NOT NULL
);

-- 7. household_members
CREATE TABLE IF NOT EXISTS household_members (
    id                        BIGSERIAL PRIMARY KEY,
    household_id              BIGINT      NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    user_id                   BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role                      VARCHAR(30) NOT NULL,
    status                    VARCHAR(20) NOT NULL,
    chat_last_read_message_id BIGINT,
    joined_at                 TIMESTAMP   NOT NULL,
    CONSTRAINT uk_household_member_hh_user UNIQUE (household_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_household_members_user_status ON household_members (user_id, status);
CREATE INDEX IF NOT EXISTS idx_household_members_hh_status   ON household_members (household_id, status);

-- 8. family_members
CREATE TABLE IF NOT EXISTS family_members (
    id                 BIGSERIAL PRIMARY KEY,
    full_name          VARCHAR(100) NOT NULL,
    relationship       VARCHAR(50),
    date_of_birth      DATE,
    blood_type         VARCHAR(10),
    allergies          TEXT,
    chronic_conditions TEXT,
    user_id            BIGINT REFERENCES users (id),
    household_id       BIGINT REFERENCES households (id) ON DELETE SET NULL,
    linked_user_id     BIGINT REFERENCES users (id) ON DELETE SET NULL,
    created_at         TIMESTAMP,
    updated_at         TIMESTAMP
);

-- 9. caregiver_assignments
CREATE TABLE IF NOT EXISTS caregiver_assignments (
    id                BIGSERIAL PRIMARY KEY,
    household_id      BIGINT    NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    caregiver_user_id BIGINT    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    family_member_id  BIGINT    NOT NULL REFERENCES family_members (id) ON DELETE CASCADE,
    assigned_at       TIMESTAMP NOT NULL,
    CONSTRAINT uk_caregiver_assignment UNIQUE (household_id, caregiver_user_id, family_member_id)
);

-- 10. family_invites
CREATE TABLE IF NOT EXISTS family_invites (
    id           BIGSERIAL PRIMARY KEY,
    email        VARCHAR(150) NOT NULL,
    role         VARCHAR(30)  NOT NULL,
    token_hash   VARCHAR(64)  NOT NULL,
    expires_at   TIMESTAMP    NOT NULL,
    used_at      TIMESTAMP,
    created_by   BIGINT,
    household_id BIGINT REFERENCES households (id) ON DELETE CASCADE,
    revoked_at   TIMESTAMP,
    created_at   TIMESTAMP    NOT NULL
);

-- 11. staff_invites
CREATE TABLE IF NOT EXISTS staff_invites (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMP   NOT NULL,
    used_at    TIMESTAMP,
    created_by BIGINT,
    created_at TIMESTAMP   NOT NULL
);

-- 12. linked_identities
CREATE TABLE IF NOT EXISTS linked_identities (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES users (id),
    provider   VARCHAR(30)  NOT NULL,
    subject    VARCHAR(255) NOT NULL,
    email      VARCHAR(150),
    created_at TIMESTAMP    NOT NULL,
    CONSTRAINT uk_linked_identity_provider_subject UNIQUE (provider, subject)
);

-- 13. password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES users (id),
    code_hash  VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP    NOT NULL,
    attempts   INTEGER      NOT NULL,
    used       BOOLEAN      NOT NULL,
    verified   BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP
);

-- 14. refresh_tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMP   NOT NULL,
    revoked    BOOLEAN     NOT NULL,
    created_at TIMESTAMP   NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_refresh_token_hash ON refresh_tokens (token_hash);

-- 15. appointments
CREATE TABLE IF NOT EXISTS appointments (
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT       NOT NULL REFERENCES users (id),
    household_id     BIGINT REFERENCES households (id) ON DELETE SET NULL,
    family_member_id BIGINT REFERENCES family_members (id),
    doctor_name      VARCHAR(100) NOT NULL,
    specialty        VARCHAR(100),
    date_time        TIMESTAMP    NOT NULL,
    notes            TEXT,
    status           VARCHAR(30),
    created_at       TIMESTAMP
);

-- 16. medicines
CREATE TABLE IF NOT EXISTS medicines (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT       NOT NULL REFERENCES users (id),
    household_id        BIGINT REFERENCES households (id) ON DELETE SET NULL,
    family_member_id    BIGINT REFERENCES family_members (id),
    name                VARCHAR(100) NOT NULL,
    dosage              VARCHAR(50),
    time_of_day         VARCHAR(50),
    stock_count         INTEGER,
    low_stock_threshold INTEGER,
    active              BOOLEAN      NOT NULL,
    created_at          TIMESTAMP,
    updated_at          TIMESTAMP
);

-- 17. medicine_logs
CREATE TABLE IF NOT EXISTS medicine_logs (
    id          BIGSERIAL PRIMARY KEY,
    medicine_id BIGINT    NOT NULL REFERENCES medicines (id),
    taken_at    TIMESTAMP NOT NULL
);

-- 18. vital_readings
CREATE TABLE IF NOT EXISTS vital_readings (
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT           NOT NULL REFERENCES users (id),
    household_id     BIGINT REFERENCES households (id) ON DELETE SET NULL,
    family_member_id BIGINT REFERENCES family_members (id),
    type             VARCHAR(30)      NOT NULL,
    value_1          DOUBLE PRECISION NOT NULL,
    value_2          DOUBLE PRECISION,
    unit             VARCHAR(20),
    status           VARCHAR(20),
    recorded_at      TIMESTAMP        NOT NULL
);

-- 19. health_records
CREATE TABLE IF NOT EXISTS health_records (
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT       NOT NULL REFERENCES users (id),
    household_id     BIGINT REFERENCES households (id) ON DELETE SET NULL,
    family_member_id BIGINT REFERENCES family_members (id),
    title            VARCHAR(120) NOT NULL,
    type             VARCHAR(30)  NOT NULL,
    record_date      DATE         NOT NULL,
    facility         VARCHAR(100),
    notes            TEXT,
    file_name        VARCHAR(255),
    stored_name      VARCHAR(120),
    content_type     VARCHAR(100),
    size_bytes       BIGINT,
    created_at       TIMESTAMP    NOT NULL
);

-- 20. emergency_contacts
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT       NOT NULL REFERENCES users (id),
    household_id BIGINT REFERENCES households (id) ON DELETE SET NULL,
    name         VARCHAR(100) NOT NULL,
    phone        VARCHAR(20)  NOT NULL,
    relationship VARCHAR(50)  NOT NULL,
    priority     INTEGER      NOT NULL,
    created_at   TIMESTAMP    NOT NULL,
    updated_at   TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts (user_id);

-- 21. emergency_events
CREATE TABLE IF NOT EXISTS emergency_events (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT    NOT NULL REFERENCES users (id),
    household_id    BIGINT REFERENCES households (id) ON DELETE SET NULL,
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    accuracy        DOUBLE PRECISION,
    client_event_id VARCHAR(100),
    status          VARCHAR(30),
    created_at      TIMESTAMP NOT NULL,
    CONSTRAINT uk_emergency_user_client_event UNIQUE (user_id, client_event_id)
);

-- 22. household_notifications
CREATE TABLE IF NOT EXISTS household_notifications (
    id                 BIGSERIAL PRIMARY KEY,
    household_id       BIGINT       NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    recipient_user_id  BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    emergency_event_id BIGINT,
    notification_type  VARCHAR(40)  NOT NULL,
    message            VARCHAR(300) NOT NULL,
    read_at            TIMESTAMP,
    created_at         TIMESTAMP    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_hh_notif_recipient ON household_notifications (household_id, recipient_user_id, created_at);

-- 23. chat_messages
CREATE TABLE IF NOT EXISTS chat_messages (
    id           BIGSERIAL PRIMARY KEY,
    household_id BIGINT        NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    sender_id    BIGINT        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    body         VARCHAR(1000) NOT NULL,
    created_at   TIMESTAMP     NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_hh_id   ON chat_messages (household_id, id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages (created_at);

-- 24. support_tickets
CREATE TABLE IF NOT EXISTS support_tickets (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT REFERENCES users (id),
    subject      VARCHAR(150) NOT NULL,
    category     VARCHAR(50),
    priority     VARCHAR(20)  NOT NULL,
    status       VARCHAR(20)  NOT NULL,
    reopen_count INTEGER      NOT NULL DEFAULT 0,
    created_at   TIMESTAMP    NOT NULL
);

-- 25. support_ticket_messages
CREATE TABLE IF NOT EXISTS support_ticket_messages (
    id             BIGSERIAL PRIMARY KEY,
    ticket_id      BIGINT        NOT NULL REFERENCES support_tickets (id),
    author_user_id BIGINT REFERENCES users (id),
    author_type    VARCHAR(20)   NOT NULL,
    body           VARCHAR(2000) NOT NULL,
    created_at     TIMESTAMP     NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket_created ON support_ticket_messages (ticket_id, created_at);
