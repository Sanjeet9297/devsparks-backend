import Contact from "../models/Contact.js";
import Project from "../models/Project.js";
import Blog from "../models/Blog.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import ActivityLog from "../models/ActivityLog.js";

/**
 * GET /api/v1/admin/dashboard
 * Returns real MongoDB counts, recent enquiries, recent projects, activity logs,
 * and an inquiry-trend series for the analytics chart.
 */
export async function getDashboardOverview(req, res) {
  const [
    totalEnquiries,
    newEnquiries,
    totalProjects,
    totalBlogs,
    totalServices,
    totalUsers,
    recentEnquiries,
    recentProjects,
    activityLogs,
  ] = await Promise.all([
    Contact.countDocuments(),
    Contact.countDocuments({ status: "new" }),
    Project.countDocuments(),
    Blog.countDocuments(),
    Service.countDocuments(),
    User.countDocuments(),
    Contact.find().sort({ createdAt: -1 }).limit(5).lean(),
    Project.find().sort({ createdAt: -1 }).limit(3).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      counts: {
        totalEnquiries,
        newEnquiries,
        totalProjects,
        totalBlogs,
        totalServices,
        totalUsers,
      },
      recentEnquiries,
      recentProjects,
      activityLogs,
    },
  });
}
