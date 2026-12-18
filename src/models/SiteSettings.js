import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      trim: true,
      default: "DevSparks",
    },
    tagline: {
      type: String,
      trim: true,
      default: "Build. Innovate. Grow.",
    },
    contactEmail: {
      type: String,
      trim: true,
      default: "hello@devsparks.in",
    },
    instagram: {
      type: String,
      trim: true,
      default: "https://www.instagram.com/devsparks.in/",
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
export default SiteSettings;
