import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsersByRole("kid");
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get user by ID
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Create new user (kid)
  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // Update user
  app.patch("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.updateUser(req.params.id, req.body);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Delete user
  app.delete("/api/users/:id", async (req, res) => {
    try {
      const success = await storage.deleteUser(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Get all jobs
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  // Get jobs by status
  app.get("/api/jobs/status/:status", async (req, res) => {
    try {
      const jobs = await storage.getJobsByStatus(req.params.status);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs by status" });
    }
  });

  // Get jobs assigned to user
  app.get("/api/jobs/user/:userId", async (req, res) => {
    try {
      const jobs = await storage.getJobsByAssignedTo(req.params.userId);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user jobs" });
    }
  });

  // Create new job
  app.post("/api/jobs", async (req, res) => {
    try {
      // Transform deadline string to Date before validation
      const jobData = {
        ...req.body,
        deadline: typeof req.body.deadline === 'string' ? new Date(req.body.deadline) : req.body.deadline
      };
      
      const validatedData = insertJobSchema.parse(jobData);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  // Claim a job
  app.patch("/api/jobs/:id/claim", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      const job = await storage.updateJobStatus(req.params.id, "claimed", userId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to claim job" });
    }
  });

  // Mark job as complete
  app.patch("/api/jobs/:id/complete", async (req, res) => {
    try {
      const job = await storage.updateJobStatus(req.params.id, "completed");
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to complete job" });
    }
  });

  // Approve job (parent only)
  app.patch("/api/jobs/:id/approve", async (req, res) => {
    try {
      const job = await storage.approveJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found or cannot be approved" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to approve job" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
