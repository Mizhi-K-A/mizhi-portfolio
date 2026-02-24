const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serves the polished frontend we just created

// API Route for Contact Form
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, message } = req.body;
        
        console.log(`[SYS_LOG] New inquiry received from: ${name} (${email})`);

        // 1. Read existing data
        let fileData;
        try {
            fileData = await fs.readFile(DB_FILE, 'utf8');
        } catch (err) {
            // Fallback if data.json gets deleted accidentally
            fileData = '[]'; 
        }

        const messages = JSON.parse(fileData || '[]');

        // 2. Format the new entry
        const newEntry = {
            id: Date.now(),
            timestamp: new Date().toLocaleString('en-US', { timeZoneName: 'short' }),
            name: name,
            email: email,
            message: message
        };

        // 3. Save to database
        messages.push(newEntry);
        await fs.writeFile(DB_FILE, JSON.stringify(messages, null, 4));

        // 4. Send success confirmation to the frontend
        res.status(200).json({ success: true, message: 'Data logged successfully.' });

    } catch (error) {
        console.error('[ERROR] Failed to process incoming transmission:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

// Server Initialization
app.listen(PORT, () => {
    console.log(`====================================`);
    console.log(`  Mizhi's Server Active on Port ${PORT} `);
    console.log(`  Local URL: http://localhost:${PORT} `);
    console.log(`====================================`);
});