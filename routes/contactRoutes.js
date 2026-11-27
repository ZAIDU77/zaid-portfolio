
const express = require("express");
const router = express.Router();

const { pool } = require("../config/db");
const transporter = require("../config/mailer");

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

// POST: Save contact message and send email notification
router.post("/", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Name, email and message are required."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const cleanSubject = subject
            ? subject.trim()
            : "Portfolio Contact";
        const cleanMessage = message.trim();

        if (!cleanName || !cleanEmail || !cleanMessage) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // 1. Save message in MySQL
        await pool.execute(
            `INSERT INTO contact_messages
            (name, email, subject, message)
            VALUES (?, ?, ?, ?)`,
            [cleanName, cleanEmail, cleanSubject, cleanMessage]
        );

        console.log("Contact message saved in database.");

        // 2. Send email notification
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: process.env.CONTACT_RECEIVER,
                replyTo: cleanEmail,
                subject: `Portfolio Message: ${cleanSubject}`,
                text:
                    `New message from your portfolio\n\n` +
                    `Name: ${cleanName}\n` +
                    `Email: ${cleanEmail}\n` +
                    `Subject: ${cleanSubject}\n\n` +
                    `Message:\n${cleanMessage}`,
                html: `
                    <h2>New Portfolio Message</h2>
                    <p><strong>Name:</strong> ${escapeHTML(cleanName)}</p>
                    <p><strong>Email:</strong> ${escapeHTML(cleanEmail)}</p>
                    <p><strong>Subject:</strong> ${escapeHTML(cleanSubject)}</p>
                    <h3>Message:</h3>
                    <p>${escapeHTML(cleanMessage).replace(/\n/g, "<br>")}</p>
                `
            });

            console.log("Email notification sent successfully.");

        } catch (emailError) {
            console.error(
                "Email Notification Failed:",
                emailError.message
            );
        }

        // 3. Return success because database save succeeded
        return res.status(201).json({
            success: true,
            saved: true,
            message: "Your message has been received successfully!"
        });

    } catch (error) {
        console.error("Contact API Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });
    }
});

module.exports = router;