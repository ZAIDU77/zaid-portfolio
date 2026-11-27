
const express = require("express");
const { pool } = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// Protect all admin project routes
router.use(adminAuth);

// GET: View all projects
router.get("/", async (req, res) => {
    try {
        const [projects] = await pool.execute(
            "SELECT * FROM projects ORDER BY created_at DESC"
        );

        res.json({
            success: true,
            projects
        });

    } catch (error) {
        console.error("Fetch Projects Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to fetch projects."
        });
    }
});

// POST: Add new project
router.post("/", async (req, res) => {
    try {
        const {
            title,
            description,
            image,
            technologies,
            live_url,
            github_url,
            is_featured
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project title is required."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO projects
            (title, description, image, technologies, live_url, github_url, is_featured)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                title.trim(),
                description || "",
                image || "",
                technologies || "",
                live_url || "",
                github_url || "",
                is_featured ? 1 : 0
            ]
        );

        res.status(201).json({
            success: true,
            message: "Project added successfully.",
            projectId: result.insertId
        });

    } catch (error) {
        console.error("Add Project Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to add project."
        });
    }
});

// PUT: Update project
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const {
            title,
            description,
            image,
            technologies,
            live_url,
            github_url,
            is_featured
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project title is required."
            });
        }

        const [result] = await pool.execute(
            `UPDATE projects SET
            title = ?,
            description = ?,
            image = ?,
            technologies = ?,
            live_url = ?,
            github_url = ?,
            is_featured = ?
            WHERE id = ?`,
            [
                title.trim(),
                description || "",
                image || "",
                technologies || "",
                live_url || "",
                github_url || "",
                is_featured ? 1 : 0,
                Number(id)
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project updated successfully."
        });

    } catch (error) {
        console.error("Update Project Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to update project."
        });
    }
});

// DELETE: Remove project
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const [result] = await pool.execute(
            "DELETE FROM projects WHERE id = ?",
            [Number(id)]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("Delete Project Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to delete project."
        });
    }
});

module.exports = router;
