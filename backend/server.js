const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 5000;

// ✅ ENABLE CORS FOR ALL DEVICES
app.use(cors({
    origin: '*', // Allows all devices on your network
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use('/uploads', express.static('uploads'));

// File upload configuration
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

const JWT_SECRET = 'your-secret-key-change-this';

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Access denied' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
};

// ========== AUTH ROUTES ==========
app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password, userType } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `INSERT INTO users (name, email, phone, password, user_type) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(query, [name, email, phone, hashedPassword, userType || 'citizen'], function(err) {
        if (err) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.json({ message: 'User registered successfully', userId: this.lastID });
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err || !user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, userType: user.user_type },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                userType: user.user_type
            }
        });
    });
});

// ========== COMPLAINT ROUTES ==========

// Submit complaint (Citizen)
app.post('/api/complaints', authenticateToken, upload.single('image'), (req, res) => {
    const { title, description, category, location } = req.body;
    const userId = req.user.id;
    const imagePath = req.file ? req.file.filename : null;

    const query = `INSERT INTO complaints (user_id, title, description, category, location, image_path, status) 
                   VALUES (?, ?, ?, ?, ?, ?, 'Pending')`;

    db.run(query, [userId, title, description, category, location, imagePath], function(err) {
        if (err) {
            return res.status(500).json({ message: 'Error submitting complaint' });
        }
        res.json({ 
            message: 'Complaint submitted successfully', 
            complaintId: `PGRS${String(this.lastID).padStart(3, '0')}`,
            id: this.lastID 
        });
    });
});

// Get user's own complaints (Citizen)
app.get('/api/complaints', authenticateToken, (req, res) => {
    const userId = req.user.id;

    db.all('SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Error fetching complaints' });
        }
        res.json(rows);
    });
});

// ✅ NEW: Get ALL complaints (Admin only)
app.get('/api/complaints/all', authenticateToken, (req, res) => {
    if (req.user.userType !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const query = `
        SELECT c.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM complaints c
        JOIN users u ON c.user_id = u.id
        ORDER BY c.created_at DESC
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching all complaints:', err);
            return res.status(500).json({ message: 'Error fetching complaints' });
        }
        res.json(rows);
    });
});

// ✅ NEW: Update complaint status (Admin)
app.put('/api/complaints/:id/status', authenticateToken, (req, res) => {
    if (req.user.userType !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { id } = req.params;
    const { status } = req.body;

    db.run('UPDATE complaints SET status = ? WHERE id = ?', [status, id], function(err) {
        if (err) {
            console.error('Error updating status:', err);
            return res.status(500).json({ message: 'Error updating status' });
        }
        res.json({ message: 'Status updated successfully' });
    });
});

// ✅ NEW: Assign department (Admin)
app.put('/api/complaints/:id/assign', authenticateToken, (req, res) => {
    if (req.user.userType !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { id } = req.params;
    const { department } = req.body;

    db.run('UPDATE complaints SET assigned_department = ? WHERE id = ?', [department, id], function(err) {
        if (err) {
            console.error('Error assigning department:', err);
            return res.status(500).json({ message: 'Error assigning department' });
        }
        res.json({ message: 'Department assigned successfully' });
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Also accessible on your network at http://YOUR_IP:${PORT}`);
});