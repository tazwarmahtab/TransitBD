import express from "express";
import { z } from "zod";
import { storage } from "../storage";
import { insertWaitlistSchema } from "@shared/schema";

const router = express.Router();

// Endpoint to join the waitlist
router.post("/", async (req, res) => {
  try {
    // Validate the request body using the schema
    const schema = insertWaitlistSchema;
    const validatedData = schema.parse(req.body);
    
    // Check if email already exists in waitlist
    const emailExists = await storage.checkWaitlistEmail(validatedData.email);
    if (emailExists) {
      return res.status(400).json({ error: "Email already registered in waitlist" });
    }
    
    // Add to waitlist
    await storage.addToWaitlist(validatedData);
    
    res.status(201).json({ success: true, message: "Successfully joined the waitlist" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    console.error("Waitlist error:", error);
    res.status(500).json({ error: "Failed to join waitlist" });
  }
});

// Endpoint to check if email exists in waitlist
router.get("/check", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: "Email parameter is required" });
    }
    
    const exists = await storage.checkWaitlistEmail(email);
    res.json({ exists });
  } catch (error) {
    console.error("Email check error:", error);
    res.status(500).json({ error: "Failed to check email status" });
  }
});

// Endpoint to get waitlist entries (admin only)
router.get("/", async (req, res) => {
  try {
    // Check if user is authenticated and has admin role
    if (!req.isAuthenticated() || req.user?.role !== "ADMIN") {
      return res.status(403).json({ error: "Not authorized" });
    }
    
    const waitlist = await storage.getWaitlist();
    res.json(waitlist);
  } catch (error) {
    console.error("Get waitlist error:", error);
    res.status(500).json({ error: "Failed to get waitlist" });
  }
});

export default router;