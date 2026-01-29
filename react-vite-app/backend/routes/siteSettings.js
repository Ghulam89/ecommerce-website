import express from 'express';
import SiteSettings from '../models/SiteSettings.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/site-settings
// @desc    Get public site settings (logo, banners, static content)
// @access  Public
router.get('/', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'global' });
    if (!settings) {
      settings = await SiteSettings.create({ key: 'global' });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/site-settings
// @desc    Update site settings (Admin only)
// @access  Private/Admin
router.put('/', protect, admin, async (req, res) => {
  try {
    const { logo, banners, staticContent } = req.body;
    const update = {};
    if (logo !== undefined) update.logo = logo;
    if (banners !== undefined) update.banners = banners;
    if (staticContent !== undefined) update.staticContent = staticContent;

    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
