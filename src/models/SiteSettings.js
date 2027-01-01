import mongoose from "mongoose";

const faqItemSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, required: true },
    answer: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const statItemSchema = new mongoose.Schema(
  {
    value: { type: String, trim: true, required: true },
    label: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, trim: true, default: "DevSparks" },
    tagline: { type: String, trim: true, default: "Innovate • Build • Grow" },
    contactEmail: { type: String, trim: true, default: "hello@devsparks.in" },
    contactPhone: { type: String, trim: true, default: "+91 92976 16440" },
    contactLocation: { type: String, trim: true, default: "New Delhi, India" },
    instagram: {
      type: String,
      trim: true,
      default: "https://www.instagram.com/devsparks.in/",
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: "https://www.linkedin.com/company/devsparks-in/",
    },
    githubUrl: { type: String, trim: true, default: "" },
    maintenanceMode: { type: Boolean, default: false },

    // Hero Section
    heroTitle: {
      type: String,
      trim: true,
      default: "Affordable Website Development",
    },
    heroHighlight: {
      type: String,
      trim: true,
      default: "for Startups & Small Businesses.",
    },
    heroSubtitle: {
      type: String,
      trim: true,
      default:
        "We help businesses build professional websites, e-commerce stores and custom web applications at affordable prices.",
    },
    heroImageUrl: {
      type: String,
      trim: true,
      default: "/images/Innovate Build Grow_ Neon Coding Laptop.png",
    },
    heroPrimaryCta: {
      type: String,
      trim: true,
      default: "Let's Discuss Your Project",
    },
    heroSecondaryCta: { type: String, trim: true, default: "View Our Work" },

    // Stats Strip
    stats: {
      type: [statItemSchema],
      default: [
        { value: "100%", label: "Client Satisfaction" },
        { value: "50+", label: "Projects Delivered" },
        { value: "1.6+ Years", label: "Of Experience" },
        { value: "24/7", label: "Support" },
      ],
    },

    // About Section
    aboutTitle: { type: String, trim: true, default: "About DevSparks" },
    aboutSubtitle: {
      type: String,
      trim: true,
      default:
        "We are a passionate team of developers dedicated to delivering innovative and scalable solutions.",
    },
    aboutStory: {
      type: String,
      trim: true,
      default:
        "DevSparks was born from a simple idea — to make digital innovation accessible for every business. What started as a passion project has grown into a trusted development partner for clients across India and worldwide.",
    },
    aboutImageUrl: { type: String, trim: true, default: "/images/devsparks.jpg" },
    missionText: {
      type: String,
      trim: true,
      default:
        "To deliver high-quality, scalable, and innovative software solutions that empower businesses to grow.",
    },
    visionText: {
      type: String,
      trim: true,
      default:
        "To become a trusted global partner in modern web, mobile, and AI-driven digital transformation.",
    },

    // FAQs
    faqs: {
      type: [faqItemSchema],
      default: [
        {
          question: "What services does DevSparks provide?",
          answer:
            "We build custom websites, Next.js & React web applications, mobile apps (React Native), MERN & Laravel backends, e-commerce stores, and AI workflow automations.",
        },
        {
          question: "Do you work with international clients?",
          answer:
            "Yes! While we are based in India, we collaborate with startups, agencies, and businesses worldwide with clear async communication and milestone-based delivery.",
        },
        {
          question: "What technologies do you use?",
          answer:
            "Our core stack includes React.js, Next.js, TypeScript, Node.js, Express, MongoDB, PostgreSQL, Laravel, PHP, React Native, and Tailwind CSS.",
        },
        {
          question: "How long does a typical project take?",
          answer:
            "A business website usually takes 1–3 weeks, while custom web apps, SaaS MVPs, or mobile apps typically take 4–8 weeks depending on scope.",
        },
        {
          question: "Do you provide post-launch support?",
          answer:
            "Yes, we offer ongoing maintenance, performance monitoring, feature updates, and deployment support after launch.",
        },
      ],
    },
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
export default SiteSettings;
