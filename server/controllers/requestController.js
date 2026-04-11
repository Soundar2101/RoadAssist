import HelpRequest from "../models/HelpRequest.js";
import Mechanic from "../models/Mechanic.js";
import User from "../models/User.js";
import { computePricing } from "../utils/pricing.js";
import { haversineKm, etaMinutesFromKm } from "../utils/distance.js";

const ISSUES = [
  "flat_tire",
  "no_fuel",
  "engine_failure",
  "battery",
  "accident",
];

function emitToUser(io, userId, event, payload) {
  io.to(`user:${userId}`).emit(event, payload);
}

function emitToMechanic(io, mechanicId, event, payload) {
  io.to(`mechanic:${mechanicId}`).emit(event, payload);
}

function emitToRequestRoom(io, requestId, event, payload) {
  io.to(`request:${requestId}`).emit(event, payload);
}

async function findNearbyMechanics(lng, lat, issueType, radiusKm = 25) {
  const radiusM = radiusKm * 1000;
  const base = {
    isOnline: true,
    isApproved: true,
    location: {
      $nearSphere: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: radiusM,
      },
    },
  };
  let mechanics = await Mechanic.find(base).limit(50).lean();
  mechanics = mechanics.filter((m) => {
    if (!m.specialtyCategories?.length) return true;
    return m.specialtyCategories.includes(issueType);
  });
  return mechanics;
}

export async function createRequest(req, res, next) {
  try {
    const io = req.app.get("io");
    const { issueType, description, lng, lat } = req.body;
    if (!ISSUES.includes(issueType)) {
      return res.status(400).json({ message: "Invalid issue type" });
    }
    if (lng == null || lat == null) {
      return res.status(400).json({ message: "lng and lat required" });
    }
    const coords = [Number(lng), Number(lat)];
    const nearby = await findNearbyMechanics(coords[0], coords[1], issueType);
    const first = nearby[0];
    const pricing = computePricing(
      issueType,
      coords,
      first?.location?.coordinates || [0, 0]
    );
    const etaMinutes = first?.location?.coordinates
      ? etaMinutesFromKm(
          haversineKm(coords, first.location.coordinates)
        )
      : undefined;

    const request = await HelpRequest.create({
      user: req.user.sub,
      issueType,
      description: description || "",
      images: (req.files || []).map(
        (f) => `/uploads/${f.filename}`
      ),
      userLocation: { type: "Point", coordinates: coords },
      status: "searching",
      pricing: {
        baseFee: pricing.baseFee,
        distanceKm: pricing.distanceKm,
        perKm: pricing.perKm,
        travelCharge: pricing.travelCharge,
        estimatedRepair: pricing.estimatedRepair,
        totalEstimated: pricing.totalEstimated,
      },
      etaMinutes,
      notifiedMechanics: nearby.map((m) => m._id),
    });

    const populated = await HelpRequest.findById(request._id)
      .populate("user", "name phone")
      .lean();

    for (const m of nearby) {
      emitToMechanic(io, m._id.toString(), "request:new", populated);
    }

    res.status(201).json({
      ...populated,
      notifiedMechanicsCount: nearby.length,
    });
  } catch (e) {
    next(e);
  }
}

export async function listMyRequests(req, res, next) {
  try {
    const list = await HelpRequest.find({ user: req.user.sub })
      .sort({ createdAt: -1 })
      .populate("mechanic", "name shopName phone rating")
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function getRequest(req, res, next) {
  try {
    const r = await HelpRequest.findById(req.params.id)
      .populate("user", "name phone")
      .populate("mechanic", "name shopName phone rating location")
      .lean();
    if (!r) return res.status(404).json({ message: "Not found" });
    const uid = req.user.sub;
    const ok =
      r.user?._id?.toString() === uid ||
      r.mechanic?._id?.toString() === uid ||
      req.user.role === "admin";
    if (!ok) return res.status(403).json({ message: "Forbidden" });
    res.json(r);
  } catch (e) {
    next(e);
  }
}

/** Mechanic: incoming jobs near them */
export async function listIncomingForMechanic(req, res, next) {
  try {
    const { lng, lat, category } = req.query;
    if (lng == null || lat == null) {
      return res.status(400).json({ message: "lng and lat required" });
    }
    const coords = [Number(lng), Number(lat)];
    const mechanic = await Mechanic.findById(req.user.sub).lean();
    if (!mechanic?.isOnline) {
      return res.json([]);
    }

    const radiusKm = 30;
    const radiusM = radiusKm * 1000;
    const filter = {
      status: "searching",
      notifiedMechanics: mechanic._id,
      userLocation: {
        $nearSphere: {
          $geometry: { type: "Point", coordinates: coords },
          $maxDistance: radiusM,
        },
      },
    };
    if (category && ISSUES.includes(category)) {
      filter.issueType = category;
    }

    let list = await HelpRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name phone")
      .limit(30)
      .lean();

    if (mechanic.specialtyCategories?.length) {
      list = list.filter((j) =>
        mechanic.specialtyCategories.includes(j.issueType)
      );
    }

    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function acceptRequest(req, res, next) {
  try {
    const io = req.app.get("io");
    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Not found" });
    if (request.status !== "searching") {
      return res.status(400).json({ message: "Request no longer available" });
    }

    const mechanic = await Mechanic.findById(req.user.sub);
    const userCoords = request.userLocation.coordinates;
    const mechCoords = mechanic.location?.coordinates || userCoords;
    const pricing = computePricing(
      request.issueType,
      userCoords,
      mechCoords
    );
    const dist = haversineKm(userCoords, mechCoords);
    const etaMinutes = etaMinutesFromKm(dist);

    request.mechanic = mechanic._id;
    request.status = "accepted";
    request.pricing = {
      baseFee: pricing.baseFee,
      distanceKm: pricing.distanceKm,
      perKm: pricing.perKm,
      travelCharge: pricing.travelCharge,
      estimatedRepair: pricing.estimatedRepair,
      totalEstimated: pricing.totalEstimated,
    };
    request.etaMinutes = etaMinutes;
    if (mechCoords?.length === 2) {
      request.mechanicLiveLocation = {
        type: "Point",
        coordinates: [...mechCoords],
      };
    }
    await request.save();

    const populated = await HelpRequest.findById(request._id)
      .populate("mechanic", "name shopName phone rating location")
      .populate("user", "name phone")
      .lean();

    emitToUser(io, request.user.toString(), "request:accepted", populated);
    emitToRequestRoom(io, request._id.toString(), "request:update", populated);

    res.json(populated);
  } catch (e) {
    next(e);
  }
}

export async function rejectRequest(req, res, next) {
  try {
    res.json({ ok: true, message: "Ignored locally; no server state change" });
  } catch (e) {
    next(e);
  }
}

const STATUS_FLOW = ["accepted", "on_the_way", "reached", "completed"];

export async function updateJobStatus(req, res, next) {
  try {
    const io = req.app.get("io");
    const { status } = req.body;
    if (!STATUS_FLOW.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Not found" });
    if (request.mechanic?.toString() !== req.user.sub) {
      return res.status(403).json({ message: "Forbidden" });
    }

    request.status = status;
    await request.save();

    if (status === "completed") {
      const mechanic = await Mechanic.findById(req.user.sub);
      const fee = request.pricing?.travelCharge || 0;
      mechanic.earningsDaily = (mechanic.earningsDaily || 0) + fee;
      mechanic.earningsWeekly = (mechanic.earningsWeekly || 0) + fee;
      await mechanic.save();
    }

    const populated = await HelpRequest.findById(request._id)
      .populate("mechanic", "name shopName phone rating")
      .populate("user", "name phone")
      .lean();

    emitToUser(io, request.user.toString(), "request:status", {
      status,
      request: populated,
    });
    emitToRequestRoom(
      io,
      request._id.toString(),
      "request:update",
      populated
    );

    res.json(populated);
  } catch (e) {
    next(e);
  }
}

export async function updateMechanicLocation(req, res, next) {
  try {
    const io = req.app.get("io");
    const { lng, lat } = req.body;
    if (lng == null || lat == null) {
      return res.status(400).json({ message: "lng and lat required" });
    }
    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Not found" });
    if (request.mechanic?.toString() !== req.user.sub) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const coords = [Number(lng), Number(lat)];
    request.mechanicLiveLocation = { type: "Point", coordinates: coords };

    const userCoords = request.userLocation.coordinates;
    const dist = haversineKm(userCoords, coords);
    request.etaMinutes = etaMinutesFromKm(dist);
    await request.save();

    const payload = {
      requestId: request._id.toString(),
      coordinates: coords,
      etaMinutes: request.etaMinutes,
    };
    emitToUser(io, request.user.toString(), "mechanic:location", payload);
    emitToRequestRoom(
      io,
      request._id.toString(),
      "mechanic:location",
      payload
    );

    res.json(payload);
  } catch (e) {
    next(e);
  }
}

export async function cancelRequest(req, res, next) {
  try {
    const io = req.app.get("io");
    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Not found" });
    if (request.user.toString() !== req.user.sub) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (["completed", "cancelled"].includes(request.status)) {
      return res.status(400).json({ message: "Cannot cancel" });
    }
    request.status = "cancelled";
    await request.save();
    if (request.mechanic) {
      emitToMechanic(
        io,
        request.mechanic.toString(),
        "request:cancelled",
        { requestId: request._id }
      );
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

export async function sosAlert(req, res, next) {
  try {
    const io = req.app.get("io");
    const { lng, lat, note } = req.body;
    const coords =
      lng != null && lat != null
        ? [Number(lng), Number(lat)]
        : (
            await User.findById(req.user.sub).select("currentLocation")
          )?.currentLocation?.coordinates;
    if (!coords || coords.length !== 2) {
      return res.status(400).json({ message: "Location required" });
    }
    const nearby = await findNearbyMechanics(
      coords[0],
      coords[1],
      "accident",
      40
    );
    const payload = {
      type: "sos",
      userId: req.user.sub,
      note: note || "",
      coordinates: coords,
      at: new Date().toISOString(),
    };
    for (const m of nearby) {
      emitToMechanic(io, m._id.toString(), "sos:alert", payload);
    }
    res.json({ ok: true, notified: nearby.length });
  } catch (e) {
    next(e);
  }
}
