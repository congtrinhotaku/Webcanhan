const express = require('express');
const router = express.Router();

// Import controller functions
const { loginUser } = require('../controller/authController');
const index  = require('../controller/indexController');
const shortLinkController = require('../controller/shortLinkController');
const uploadSecret = require('../middlewares/uploadSecret');
const adminRoutes = require('./admin');

// Define API routes

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/auth/login', loginUser);

// @route   GET /api/projects
// @desc    Get all projects
// @access  Public
router.get('/projects', index.getProjects);

// @route   GET /api/projects/search
// @desc    Search projects with filters
// @access  Public
router.get('/projects/search', index.searchProjects);

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Public
router.get('/projects/:id', index.getProjectById);

// @route   GET /api/tags
// @desc    Get all tags
// @access  Public
router.get('/tags', index.getTags);

// @route   GET /api/tags/:id
// @desc    Get tag by ID
// @access  Public
router.get('/tags/:id', index.getTagById);

// @route   POST /api/shortlinks
// @desc    Create a new short link
// @access  Public
router.post('/shortlinks', uploadSecret.array('secretFiles', 10), shortLinkController.createShortLink);

// @route   GET /:shortCode
// @desc    Get short link info by code
// @access  Public
router.post('/s', shortLinkController.getShortLinkByCode);

// @route   /api/admin/*
// @desc    Admin routes (protected)
// @access  Private - Admin only
router.use('/admin', adminRoutes);



module.exports = router;
