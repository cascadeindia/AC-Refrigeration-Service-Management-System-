const pool = require('../Database/db');

// ── GET all active services ──────────────────────────────────────────────
const getServices = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT service_id, service_name, service_description, service_icon FROM service_master WHERE is_active = TRUE ORDER BY service_id'
        );
        res.json(result.rows);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── GET cities ───────────────────────────────────────────────────────────
const getCities = async (req, res) => {
    try {
        const result = await pool.query('SELECT city_id, city_name FROM city_master WHERE is_active = TRUE ORDER BY city_name');
        res.json(result.rows);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── GET villages by city (for autocomplete) ───────────────────────────────
const getVillages = async (req, res) => {
    try {
        const { city_id, q } = req.query;
        let query = 'SELECT village_id, village_name, pincode FROM village_master WHERE is_active = TRUE';
        const params = [];
        if (city_id) { params.push(city_id); query += ` AND city_id = $${params.length}`; }
        if (q) { params.push(`%${q}%`); query += ` AND village_name ILIKE $${params.length}`; }
        query += ' ORDER BY village_name LIMIT 20';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── GET booked time slots for a date (to grey out taken slots) ─────────────
const getBookedSlots = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) return res.status(400).json({ message: 'date is required' });
        const result = await pool.query(
            `SELECT booking_time FROM service_booking_details 
             WHERE booking_date = $1 AND is_cancelled = FALSE`,
            [date]
        );
        res.json(result.rows.map(r => r.booking_time));
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── POST create booking ──────────────────────────────────────────────────
const createBooking = async (req, res) => {
    const {
        service_id, booking_date, booking_time,
        contact_name, contact_phone,
        address, landmark, city_id, village_id, village_input, pincode,
        problem_description, image_id, image_url, exact_address
    } = req.body;

    const customer_id = req.user?.id || null;
    
    // If a file was uploaded via R2 (req.file exists)
    let finalImageUrl = image_url;
    let finalImageId = image_id;
    
    if (req.file) {
        finalImageUrl = process.env.R2_PUBLIC_URL 
            ? `${process.env.R2_PUBLIC_URL}/${req.file.key}`
            : req.file.location;
        finalImageId = req.file.key;
    }

    try {
        // Check if slot is actually taken
        const slotCheck = await pool.query(
            `SELECT booking_id FROM service_booking_details 
             WHERE booking_date = $1 AND booking_time = $2 AND is_cancelled = FALSE`,
            [booking_date, booking_time]
        );
        if (slotCheck.rows.length > 0) {
            return res.status(409).json({ message: 'This time slot is already booked. Please choose another time.' });
        }

        // Auto-save new village if it doesn't exist
        let finalVillageId = village_id;
        if (village_input && !village_id) {
            const existing = await pool.query(
                'SELECT village_id FROM village_master WHERE LOWER(village_name) = LOWER($1)', [village_input]
            );
            if (existing.rows.length > 0) {
                finalVillageId = existing.rows[0].village_id;
            } else {
                const newVillage = await pool.query(
                    'INSERT INTO village_master (village_name, city_id, pincode) VALUES ($1, $2, $3) RETURNING village_id',
                    [village_input, city_id || 1, pincode]
                );
                finalVillageId = newVillage.rows[0].village_id;
            }
        }

        const result = await pool.query(
            `INSERT INTO service_booking_details (
                service_id, customer_id, booking_date, booking_time,
                contact_name, contact_phone, address, landmark,
                city_id, village_id, village_input, pincode,
                problem_description, image_id, image_url,
                created_by, exact_address
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
            RETURNING booking_id, booking_status, created_at`,
            [
                service_id, customer_id, booking_date, booking_time,
                contact_name, contact_phone, address, landmark,
                city_id, finalVillageId, village_input, pincode,
                problem_description, finalImageId, finalImageUrl,
                customer_id, exact_address
            ]
        );

        res.status(201).json({ 
            message: 'Booking created successfully!',
            booking: result.rows[0]
        });
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── GET all bookings (Admin) ──────────────────────────────────────────────
const getAllBookings = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                b.booking_id, b.booking_date, b.booking_time, b.booking_status,
                b.contact_name, b.contact_phone, b.address,
                b.village_input, b.pincode, b.is_paid, b.is_completed, b.is_cancelled,
                b.booking_amount, b.image_url, b.created_at, b.exact_address,
                s.service_name, s.service_icon,
                u.username AS customer_name, u.email AS customer_email,
                c.city_name,
                v.village_name
            FROM service_booking_details b
            LEFT JOIN service_master s ON b.service_id = s.service_id
            LEFT JOIN users u ON b.customer_id = u.id
            LEFT JOIN city_master c ON b.city_id = c.city_id
            LEFT JOIN village_master v ON b.village_id = v.village_id
            ORDER BY b.created_at DESC
        `);
        res.json(result.rows);
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── PATCH set booking amount (Admin) ─────────────────────────────────────
const setBookingAmount = async (req, res) => {
    const { booking_id } = req.params;
    const { booking_amount } = req.body;
    try {
        await pool.query(
            `UPDATE service_booking_details 
             SET booking_amount = $1, updated_at = NOW(), updated_by = $2 
             WHERE booking_id = $3`,
            [booking_amount, req.user.id, booking_id]
        );
        res.json({ message: 'Amount updated successfully' });
    } catch (e) { res.status(500).json({ message: e.message }); }
};

// ── PATCH update booking status ───────────────────────────────────────────
const updateBookingStatus = async (req, res) => {
    const { booking_id } = req.params;
    const { booking_status, is_completed, is_cancelled } = req.body;
    try {
        await pool.query(
            `UPDATE service_booking_details 
             SET booking_status = COALESCE($1, booking_status),
                 is_completed = COALESCE($2, is_completed),
                 is_cancelled = COALESCE($3, is_cancelled),
                 updated_at = NOW(), updated_by = $4
             WHERE booking_id = $5`,
            [booking_status, is_completed, is_cancelled, req.user.id, booking_id]
        );
        res.json({ message: 'Booking updated successfully' });
    } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getServices, getCities, getVillages, getBookedSlots, createBooking, getAllBookings, setBookingAmount, updateBookingStatus };
