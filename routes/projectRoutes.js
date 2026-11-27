
const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");

// GET: Fetch all projects
router.get("/", async (req, res) => {
    try {
        const [projects] = await pool.execute(
            `SELECT * FROM projects
             ORDER BY is_featured DESC, created_at DESC`
        );

        res.status(200).json({
            success: true,
            count: projects.length,
            projects: projects
        });

    } catch (error) {
        console.error("Projects API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load projects."
        });
    }
});

// GET: Fetch a single project by ID
router.get("/:id", async (req, res) => {
    try {
        const projectId = Number(req.params.id);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const [projects] = await pool.execute(
            "SELECT * FROM projects WHERE id = ?",
            [projectId]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            project: projects[0]
        });

    } catch (error) {
        console.error("Project Details API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load project details."
        });
    }
});

module.exports = router;