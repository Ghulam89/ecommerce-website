import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    // Single document - use key 'global' for easy upsert
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    logo: {
      type: String,
      default: '',
    },
    banners: [
      {
        url: String,
        order: { type: Number, default: 0 },
      },
    ],
    staticContent: {
      footerText: { type: String, default: 'All rights reserved' },
      copyright: { type: String, default: '@almustafa developer' },
      tagline: { type: String, default: '' },
      deliveryLabel: { type: String, default: 'Delivery to' },
      deliveryPlace: { type: String, default: 'USA' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
