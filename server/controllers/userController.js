import User from "../models/User.js";
import Mechanic from "../models/Mechanic.js";
import { haversineKm } from "../utils/distance.js";

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.sub).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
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
    const user = await User.findByIdAndUpdate(
      req.user.sub,
      {
        currentLocation: {
          type: "Point",
          coordinates: [Number(lng), Number(lat)],
        },
      },
      { new: true }
    ).select("-passwordHash");
    res.json(user);
  } catch (e) {
    next(e);
  }
}

/** Nearby mechanic shops for map (online + within radius km) */
export async function nearbyMechanics(req, res, next) {
  try {
    const lng = Number(req.query.lng);
    const lat = Number(req.query.lat);
    const radiusKm = Math.min(Number(req.query.radius) || 15, 50);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
      return res.status(400).json({ message: "lng and lat query params required" });
    }
    const radiusM = radiusKm * 1000;
    const mechanics = await Mechanic.find({
      isOnline: true,
      isApproved: true,
      location: {
        $nearSphere: {
          $geometry: { type: "Point", coordinates: [lng, lat] },
          $maxDistance: radiusM,
        },
      },
    })
      .select(
        "name shopName rating reviewCount location specialtyCategories services"
      )
      .limit(40)
      .lean();

    const withDistance = mechanics.map((m) => ({
      ...m,
      distanceKm:
        m.location?.coordinates?.length === 2
          ? Math.round(
              haversineKm([lng, lat], m.location.coordinates) * 100
            ) / 100
          : null,
    }));
    withDistance.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
    res.json(withDistance);
  } catch (e) {
    next(e);
  }
}
