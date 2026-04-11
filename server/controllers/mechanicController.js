import Mechanic from "../models/Mechanic.js";
import HelpRequest from "../models/HelpRequest.js";

export async function getProfile(req, res, next) {
  try {
    const mechanic = await Mechanic.findById(req.user.sub).select(
      "-passwordHash"
    );
    if (!mechanic) return res.status(404).json({ message: "Mechanic not found" });
    res.json(mechanic);
  } catch (e) {
    next(e);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const allowed = [
      "name",
      "phone",
      "shopName",
      "services",
      "specialtyCategories",
    ];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    const mechanic = await Mechanic.findByIdAndUpdate(req.user.sub, updates, {
      new: true,
    }).select("-passwordHash");
    res.json(mechanic);
  } catch (e) {
    next(e);
  }
}

export async function updateLocation(req, res, next) {
  try {
    const { lng, lat } = req.body;
    if (lng == null || lat == null) {
      return res.status(400).json({ message: "lng and lat required" });
    }
    const mechanic = await Mechanic.findByIdAndUpdate(
      req.user.sub,
      {
        location: {
          type: "Point",
          coordinates: [Number(lng), Number(lat)],
        },
      },
      { new: true }
    ).select("-passwordHash");
    res.json(mechanic);
  } catch (e) {
    next(e);
  }
}

export async function setOnline(req, res, next) {
  try {
    const { isOnline } = req.body;
    const current = await Mechanic.findById(req.user.sub);
    if (!current?.isApproved && isOnline) {
      return res
        .status(403)
        .json({ message: "Account must be approved before going online" });
    }
    const mechanic = await Mechanic.findByIdAndUpdate(
      req.user.sub,
      { isOnline: Boolean(isOnline) },
      { new: true }
    ).select("-passwordHash");
    res.json(mechanic);
  } catch (e) {
    next(e);
  }
}

export async function earnings(req, res, next) {
  try {
    const mechanic = await Mechanic.findById(req.user.sub).select(
      "earningsDaily earningsWeekly lastEarningsReset"
    );
    const completed = await HelpRequest.countDocuments({
      mechanic: req.user.sub,
      status: "completed",
    });
    res.json({
      daily: mechanic?.earningsDaily ?? 0,
      weekly: mechanic?.earningsWeekly ?? 0,
      jobsCompleted: completed,
      lastReset: mechanic?.lastEarningsReset,
    });
  } catch (e) {
    next(e);
  }
}
