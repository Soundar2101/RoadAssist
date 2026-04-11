import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import User from "../models/User.js";
import Mechanic from "../models/Mechanic.js";
import Admin from "../models/Admin.js";

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export async function registerCustomer(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { name, email, password, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, phone });
    const token = signToken({ sub: user._id.toString(), role: "customer" });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (e) {
    next(e);
  }
}

export async function registerMechanic(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const {
      name,
      email,
      password,
      phone,
      shopName,
      services,
      specialtyCategories,
      lng,
      lat,
    } = req.body;
    const exists = await Mechanic.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const coords =
      lng != null && lat != null ? [Number(lng), Number(lat)] : [0, 0];
    const mechanic = await Mechanic.create({
      name,
      email,
      passwordHash,
      phone,
      shopName,
      services: Array.isArray(services) ? services : [],
      specialtyCategories: Array.isArray(specialtyCategories)
        ? specialtyCategories
        : [],
      location: { type: "Point", coordinates: coords },
    });
    const token = signToken({ sub: mechanic._id.toString(), role: "mechanic" });
    res.status(201).json({
      token,
      mechanic: {
        id: mechanic._id,
        name: mechanic.name,
        email: mechanic.email,
        shopName: mechanic.shopName,
        isApproved: mechanic.isApproved,
        isOnline: mechanic.isOnline,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function loginCustomer(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = signToken({ sub: user._id.toString(), role: "customer" });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (e) {
    next(e);
  }
}

export async function loginMechanic(req, res, next) {
  try {
    const { email, password } = req.body;
    const mechanic = await Mechanic.findOne({ email });
    if (
      !mechanic ||
      !(await bcrypt.compare(password, mechanic.passwordHash))
    ) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = signToken({ sub: mechanic._id.toString(), role: "mechanic" });
    res.json({
      token,
      mechanic: {
        id: mechanic._id,
        name: mechanic.name,
        email: mechanic.email,
        shopName: mechanic.shopName,
        isOnline: mechanic.isOnline,
        isApproved: mechanic.isApproved,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = signToken({ sub: admin._id.toString(), role: "admin" });
    res.json({
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (e) {
    next(e);
  }
}
