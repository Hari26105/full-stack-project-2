const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5500;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database Setup
const db = new sqlite3.Database('./students.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Create the students table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            dob TEXT NOT NULL,
            department TEXT NOT NULL,
            phone TEXT NOT NULL
        )`);
    }
});

// Routes
// 1. API route to register a new student (INSERT)
app.post('/api/register', (req, res) => {
    const { name, email, dob, department, phone } = req.body;
    
    // Validate required fields
    if (!name || !email || !dob || !department || !phone) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const sql = `INSERT INTO students (name, email, dob, department, phone) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [name, email, dob, department, phone], function(err) {
        if (err) {
            console.error(err.message);
            // Check for duplicate email
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Email already exists.' });
            }
            return res.status(500).json({ error: 'Failed to register student.' });
        }
        
        res.status(201).json({ 
            message: 'Student registered successfully',
            studentId: this.lastID 
        });
    });
});

// 2. API route to retrieve all students (SELECT)
app.get('/api/students', (req, res) => {
    const sql = `SELECT * FROM students ORDER BY id DESC`;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Failed to retrieve students.' });
        }
        res.json(rows);
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
