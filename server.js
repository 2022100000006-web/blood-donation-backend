const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

// CORS এবং JSON মিডেলওয়্যার
app.use(cors());
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Database Connection Setup
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',          
    password: '',          
    database: 'blood_donation_db' 
});

// Test Connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err);
    } else {
        console.log('Connected to MySQL Database successfully!');
        connection.release();
    }
});

// ==========================================
// ১. রেজিস্ট্রেশন রাউট (NID ছাড়া)
// ==========================================
app.post('/api/register', (req, res) => {
    const { id, name, role, bg, phone, email, password, loc, pic } = req.body;

    const sqlQuery = "INSERT INTO users (id, name, role, blood_group, phone, email, password, location, profile_pic) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    db.query(sqlQuery, [id, name, role, bg, phone, email, password, loc, pic], (err, result) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json({ success: false, message: "Database error or Email/ID already exists!" });
        }
        res.status(200).json({ success: true, message: "User registered successfully!" });
    });
});

// ==========================================
// ২. লগইন রাউট
// ==========================================
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const sqlQuery = "SELECT * FROM users WHERE email = ? AND password = ?";
    db.query(sqlQuery, [email, password], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Server error" });
        }
        if (results.length > 0) {
            res.status(200).json({ success: true, message: "Login successful!", user: results[0] });
        } else {
            res.status(401).json({ success: false, message: "Invalid email or password!" });
        }
    });
});

// ==========================================
// ৩. চ্যাট মেসেজ ডাটাবেসে সেভ করার রাউট
// ==========================================
app.post('/api/message', (req, res) => {
    // আপনার chat_messages টেবিলের স্ট্রাকচার অনুযায়ী কলামগুলো নেওয়া হয়েছে
    const { request_uid, sender_email, message_text } = req.body;

    const sqlQuery = "INSERT INTO chat_messages (request_uid, sender_email, message_text) VALUES (?, ?, ?)";
    
    db.query(sqlQuery, [request_uid, sender_email, message_text], (err, result) => {
        if (err) {
            console.error("Database Error (Chat Message):", err);
            return res.status(500).json({ success: false, message: "Failed to send message!" });
        }
        res.status(200).json({ success: true, message: "Message saved successfully!" });
    });
});

// ==========================================
// ৪. এমার্জেন্সি ব্লাড রিকোয়েস্ট সেভ করার রাউট
// ==========================================
app.post('/api/emergency-request', (req, res) => {
    // আপনার emergency_requests টেবিলের স্ট্রাকচার অনুযায়ী সব ফিল্ড নেওয়া হয়েছে
    const { 
        donor_id, receiver_id, receiver_name, receiver_email, 
        hospital_name, exact_address, required_date, required_time, 
        phone_number, urgency_reason, status 
    } = req.body;

    const sqlQuery = `INSERT INTO emergency_requests 
    (donor_id, receiver_id, receiver_name, receiver_email, hospital_name, exact_address, required_date, required_time, phone_number, urgency_reason, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const values = [
        donor_id || null, receiver_id || null, receiver_name, receiver_email, 
        hospital_name, exact_address, required_date, required_time, 
        phone_number, urgency_reason, status || 'Pending'
    ];

    db.query(sqlQuery, values, (err, result) => {
        if (err) {
            console.error("Database Error (Emergency Request):", err);
            return res.status(500).json({ success: false, message: "Failed to submit emergency request!" });
        }
        res.status(200).json({ success: true, message: "Emergency blood request added successfully!" });
    });
});

// Server run করার জন্য পোর্ট
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});