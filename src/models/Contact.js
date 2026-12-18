import mongoose from "mongoose";

export const SERVICE_OPTIONS = [
  "Website design & development",
  "Mobile app development",
  "AI & automation",
  "Custom software / API",
  "E-commerce",
  "SaaS / MVP",
  "Something else",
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
