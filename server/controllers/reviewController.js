import Review from "../models/Review.js";
import HelpRequest from "../models/HelpRequest.js";
import Mechanic from "../models/Mechanic.js";

export async function createReview(req, res, next) {
  try {
    const { rating, comment } = req.body;
    const request = await HelpRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: "Not found" });
    if (request.user.toString() !== req.user.sub) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (request.status !== "completed") {
      return res.status(400).json({ message: "Job must be completed" });
    }
    if (!request.mechanic) {
      return res.status(400).json({ message: "No mechanic assigned" });
    }

    const existing = await Review.findOne({ request: request._id });
    if (existing) {
      return res.status(400).json({ message: "Already reviewed" });
    }

    const r = Math.min(5, Math.max(1, Number(rating) || 5));
    const review = await Review.create({
      request: request._id,
      user: request.user,
      mechanic: request.mechanic,
      rating: r,
      comment: comment || "",
    });

    const mechanic = await Mechanic.findById(request.mechanic);
    const n = (mechanic.reviewCount || 0) + 1;
    const avg =
      ((mechanic.rating || 0) * (mechanic.reviewCount || 0) + r) / n;
    mechanic.rating = Math.round(avg * 10) / 10;
    mechanic.reviewCount = n;
    await mechanic.save();

    res.status(201).json(review);
  } catch (e) {
    next(e);
  }
}

export async function listMechanicReviews(req, res, next) {
  try {
    const list = await Review.find({ mechanic: req.params.mechanicId })
      .sort({ createdAt: -1 })
      .populate("user", "name")
      .limit(50)
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
}
