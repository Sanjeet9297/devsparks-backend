import mongoose from "mongoose";

export const SERVICE_OPTIONS = [
  "Web Development",
  "Mobile App Development",
  "Custom Software Development",
  "AI Development & Automation",
  "SaaS Development",
  "E-commerce Development",
  "Website design & development",
  "Mobile app development",
  "AI & automation",
  "Custom software / API",
  "E-commerce",
  "SaaS / MVP",
  "Something else",
];

export const BUDGET_OPTIONS = [
  "₹0 – ₹5,000",
  "₹5,000 – ₹10,000",
  "₹10,000 – ₹20,000",
  "₹20,000 – ₹50,000",
  "₹50,000 – ₹1,00,000",
  "₹1,00,000 – ₹3,00,000",
  "Above ₹3,00,000",
  "Not Decided Yet",
];

export const TIMELINE_OPTIONS = [
  "Immediately",
  "Within 2–4 Weeks",
  "Within 1–3 Months",
  "Just Exploring",
];

export const STATUS_OPTIONS = ["new", "read", "replied", "archived"];

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must be at most 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    service: {
      type: String,
      required: [true, "Service is required"],
      enum: {
        values: SERVICE_OPTIONS,
        message: "Please select a valid service option",
      },
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, "Phone number must be at most 30 characters"],
      default: "",
    },
    company: {
      type: String,
      trim: true,
      maxlength: [120, "Company name must be at most 120 characters"],
      default: "",
    },
    budget: {
      type: String,
      trim: true,
      maxlength: [80, "Budget must be at most 80 characters"],
      default: "",
    },
    timeline: {
      type: String,
      trim: true,
      maxlength: [80, "Timeline must be at most 80 characters"],
      default: "",
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      minlength: [10, "Message must be at least 10 characters"],
      maxlength: [2000, "Message must be at most 2000 characters"],
    },
    status: {
      type: String,
      enum: STATUS_OPTIONS,
      default: "new",
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [2000, "Admin notes must be at most 2000 characters"],
      default: "",
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

contactSchema.index({ createdAt: -1 });

const Contact = mongoose.model("Contact", contactSchema);

export default Contact;
