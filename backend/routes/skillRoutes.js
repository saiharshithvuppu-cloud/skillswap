
const express = require("express");
const Skill = require("../models/Skill");
const auth = require("../middleware/auth");

const router = express.Router();

// Add a new skill
router.post("/", auth, async (req, res) => {
    try {
        const { title, description, category, level } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const skill = await Skill.create({
            title,
            description,
            category,
            level,
            teacher: req.userId
        });

        res.status(201).json({
            message: "Skill added successfully",
            skill
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Search and explore all skills
router.get("/", async (req, res) => {
    try {
        const { search, category } = req.query;

        const filter = {};

        // Search by title, description or category
        if (search && search.trim()) {
            filter.$or = [
                {
                    title: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                },
                {
                    category: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                }
            ];
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        const skills = await Skill.find(filter)
            .populate("teacher", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(skills);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get skills added by logged-in user
router.get("/my", auth, async (req, res) => {
    try {
        const skills = await Skill.find({
            teacher: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json(skills);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
