const pool = require('./db');

const up = async () => {
    try {
        await pool.query('BEGIN');

        // ─── CityMaster ────────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS city_master (
                city_id     SERIAL PRIMARY KEY,
                city_name   VARCHAR(100) NOT NULL UNIQUE,
                is_active   BOOLEAN DEFAULT TRUE,
                created_at  TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // Seed default city
        await pool.query(`
            INSERT INTO city_master (city_name) VALUES ('Sinnar') ON CONFLICT DO NOTHING;
        `);

        // ─── VillageMaster ─────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS village_master (
                village_id      SERIAL PRIMARY KEY,
                village_name    VARCHAR(150) NOT NULL,
                city_id         INTEGER REFERENCES city_master(city_id) ON DELETE SET NULL,
                pincode         VARCHAR(10),
                is_active       BOOLEAN DEFAULT TRUE,
                created_at      TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // ─── ServiceMaster ─────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS service_master (
                service_id          SERIAL PRIMARY KEY,
                service_name        VARCHAR(150) NOT NULL,
                service_description TEXT,
                service_icon        VARCHAR(100),
                is_active           BOOLEAN DEFAULT TRUE,
                created_at          TIMESTAMPTZ DEFAULT NOW(),
                updated_at          TIMESTAMPTZ DEFAULT NOW(),
                created_by          INTEGER REFERENCES users(id) ON DELETE SET NULL,
                updated_by          INTEGER REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        // Seed default services
        await pool.query(`
            INSERT INTO service_master (service_name, service_description, service_icon) VALUES
            ('AC Repair',       'Expert diagnosis & quick fixes for all AC issues.',               'build'),
            ('Gas Filling',     'Top-up or full refill with high-quality refrigerant.',            'gas_meter'),
            ('Installation',    'Professional setup for new units with warranty.',                 'nest_remote_comfort_sensor'),
            ('Split/Window AC', 'Specialized care for residential split & window AC systems.',     'air'),
            ('Refrigerator',    'Repair for all brands: single-door, double-door & side-door.',    'kitchen'),
            ('Commercial HVAC', 'Industrial cooling & HVAC maintenance for businesses.',           'apartment')
            ON CONFLICT DO NOTHING;
        `);

        // ─── ServiceBookingDetails ─────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS service_booking_details (
                booking_id          SERIAL PRIMARY KEY,
                service_id          INTEGER REFERENCES service_master(service_id) ON DELETE SET NULL,
                customer_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
                booking_date        DATE NOT NULL,
                booking_time        VARCHAR(50) NOT NULL,
                contact_name        VARCHAR(150),
                contact_phone       VARCHAR(20),
                address             TEXT,
                landmark            TEXT,
                city_id             INTEGER REFERENCES city_master(city_id) ON DELETE SET NULL,
                village_id          INTEGER REFERENCES village_master(village_id) ON DELETE SET NULL,
                village_input       VARCHAR(150),
                pincode             VARCHAR(10),
                problem_description TEXT,
                image_id            TEXT,
                image_url           TEXT,
                booking_status      VARCHAR(30) DEFAULT 'Pending',
                booking_amount      NUMERIC(10, 2),
                is_paid             BOOLEAN DEFAULT FALSE,
                is_completed        BOOLEAN DEFAULT FALSE,
                is_cancelled        BOOLEAN DEFAULT FALSE,
                created_at          TIMESTAMPTZ DEFAULT NOW(),
                updated_at          TIMESTAMPTZ DEFAULT NOW(),
                created_by          INTEGER REFERENCES users(id) ON DELETE SET NULL,
                updated_by          INTEGER REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        // ─── tblPayment ────────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS tbl_payment (
                payment_id      SERIAL PRIMARY KEY,
                booking_id      INTEGER REFERENCES service_booking_details(booking_id) ON DELETE CASCADE,
                payment_date    TIMESTAMPTZ DEFAULT NOW(),
                upi_amount      NUMERIC(10, 2) DEFAULT 0,
                bank_amount     NUMERIC(10, 2) DEFAULT 0,
                cash_amount     NUMERIC(10, 2) DEFAULT 0,
                total_amount    NUMERIC(10, 2) NOT NULL,
                payment_status  VARCHAR(30) DEFAULT 'Pending',
                notes           TEXT,
                is_completed    BOOLEAN DEFAULT FALSE,
                created_at      TIMESTAMPTZ DEFAULT NOW(),
                updated_at      TIMESTAMPTZ DEFAULT NOW(),
                created_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
                updated_by      INTEGER REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        // ─── PaymentLog ────────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS payment_log (
                log_id          SERIAL PRIMARY KEY,
                payment_id      INTEGER REFERENCES tbl_payment(payment_id) ON DELETE CASCADE,
                action          VARCHAR(100),
                old_status      VARCHAR(30),
                new_status      VARCHAR(30),
                upi_amount      NUMERIC(10, 2) DEFAULT 0,
                bank_amount     NUMERIC(10, 2) DEFAULT 0,
                cash_amount     NUMERIC(10, 2) DEFAULT 0,
                total_amount    NUMERIC(10, 2),
                notes           TEXT,
                created_at      TIMESTAMPTZ DEFAULT NOW(),
                created_by      INTEGER REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        await pool.query('COMMIT');
        console.log('✅ All booking tables created and seeded successfully!');
    } catch (e) {
        await pool.query('ROLLBACK');
        console.error('❌ Migration failed:', e.message);
    } finally {
        pool.end();
    }
};

up();
