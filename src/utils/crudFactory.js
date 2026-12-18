import mongoose from "mongoose";
import { logActivity } from "./logActivity.js";

/**
 * Build standard list, create, update, and delete handlers for a Mongoose model.
 */
export function createCrudHandlers({
  Model,
  resourceName,
  titleField = "title",
  tone = "blue",
  defaultSort = { createdAt: -1 },
}) {
  return {
    list: async (req, res) => {
      const items = await Model.find().sort(defaultSort).lean();
      return res.status(200).json({ success: true, data: items });
    },

    create: async (req, res) => {
      const item = await Model.create(req.body);
      void logActivity({
        action: `${resourceName} created: ${item[titleField] || item._id}`,
        actor: req.admin?.name || "Admin",
        target: String(item._id),
        tone,
      });
      return res.status(201).json({
        success: true,
        message: `${resourceName} created successfully.`,
        data: item,
      });
    },

    update: async (req, res) => {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${resourceName} ID.` });
      }

      const item = await Model.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      }).lean();

      if (!item) {
        return res.status(404).json({ success: false, message: `${resourceName} not found.` });
      }

      void logActivity({
        action: `${resourceName} updated: ${item[titleField] || item._id}`,
        actor: req.admin?.name || "Admin",
        target: String(item._id),
        tone,
      });

      return res.status(200).json({
        success: true,
        message: `${resourceName} updated successfully.`,
        data: item,
      });
    },

    remove: async (req, res) => {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${resourceName} ID.` });
      }

      const item = await Model.findByIdAndDelete(id).lean();
      if (!item) {
        return res.status(404).json({ success: false, message: `${resourceName} not found.` });
      }

      void logActivity({
        action: `${resourceName} deleted: ${item[titleField] || item._id}`,
        actor: req.admin?.name || "Admin",
        target: String(item._id),
        tone: "orange",
      });

      return res.status(200).json({
        success: true,
        message: `${resourceName} deleted successfully.`,
      });
    },
  };
}
