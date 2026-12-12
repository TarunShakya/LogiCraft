import Notification from "../models/Notification.js";

// Helper - Kahi se bhi notification banao + Socket se bhejo!
export const createNotification = async (req, { title, message, type = "shipment", link = "" }) => {
  try {
    const notif = await Notification.create({ title, message, type, link });
    const io = req?.app?.get("io");
    if (io) io.emit("notification:new", notif);
    return notif;
  } catch (e) { console.log("Notif fail", e.message); }
};

export const getNotifications = async (req, res) => {
  try {
    const list = await Notification.find().sort({ createdAt: -1 }).limit(20);
    const unreadCount = await Notification.countDocuments({ isRead: false });
    res.json({ success: true, data: { notifications: list, unreadCount } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

export const markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true, message: "Marked read" });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

export const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true, message: "All marked read" });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};