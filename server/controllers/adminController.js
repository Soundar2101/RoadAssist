import User from "../models/User.js";
import Mechanic from "../models/Mechanic.js";
import HelpRequest from "../models/HelpRequest.js";

export async function stats(req, res, next) {
  try {
    const [users, mechanics, requests, pendingMechanics] = await Promise.all([
      User.countDocuments(),
      Mechanic.countDocuments(),
      HelpRequest.countDocuments(),
      Mechanic.countDocuments({ isApproved: false }),
    ]);
    const byStatus = await HelpRequest.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    res.json({
      users,
      mechanics,
      requests,
      pendingMechanics,
      byStatus: byStatus.reduce((acc, x) => {
        acc[x._id] = x.count;
        return acc;
      }, {}),
    });
  } catch (e) {
    next(e);
  }
}

export async function listUsers(req, res, next) {
  try {
    const list = await User.find()
      .select("name email phone createdAt")
      .limit(200)
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function listMechanics(req, res, next) {
  try {
    const list = await Mechanic.find()
      .select(
        "name email shopName isApproved isOnline rating reviewCount createdAt"
      )
      .limit(200)
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function listAllRequests(req, res, next) {
  try {
    const list = await HelpRequest.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("user", "name email")
      .populate("mechanic", "name shopName")
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function approveMechanic(req, res, next) {
  try {
    const m = await Mechanic.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select("-passwordHash");
    if (!m) return res.status(404).json({ message: "Not found" });
    res.json(m);
  } catch (e) {
    next(e);
  }
}
