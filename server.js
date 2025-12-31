const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");


const app = express();
const PORT = 3000;

app.use(cors()); 
// Middleware to read JSON
app.use(express.json());

// CSV file path
const csvFilePath = path.join(__dirname, "contact-data.csv");

// Create CSV file with headers if it doesn't exist
if (!fs.existsSync(csvFilePath)) {
    fs.writeFileSync(
        csvFilePath,
        "Name,Email,Phone,Event Type,Message,Submitted At\n"
    );
}

// API endpoint to receive contact form data
app.post("/contact", (req, res) => {
    const { name, email, phone, eventType, message } = req.body;

    if (!name || !email || !phone || !eventType || !message) {
        return res.status(400).json({ error: "All fields are required" });
    }

    const timestamp = new Date().toISOString();

    // Escape commas and quotes for CSV safety
    const escape = (value) =>
        `"${String(value).replace(/"/g, '""')}"`;

    const row = [
        escape(name),
        escape(email),
        escape(phone),
        escape(eventType),
        escape(message),
        escape(timestamp)
    ].join(",") + "\n";

    fs.appendFile(csvFilePath, row, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Failed to save data" });
        }
        res.json({ success: true });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
