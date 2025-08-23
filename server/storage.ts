import { type User, type InsertUser, type Job, type InsertJob, users, jobs } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUsersByRole(role: "parent" | "kid"): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  updateUserBalance(id: string, balance: string): Promise<User | undefined>;
  
  // Job methods
  getJob(id: string): Promise<Job | undefined>;
  getAllJobs(): Promise<Job[]>;
  getJobsByStatus(status: string): Promise<Job[]>;
  getJobsByAssignedTo(userId: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJobStatus(id: string, status: string, assignedTo?: string): Promise<Job | undefined>;
  approveJob(id: string): Promise<Job | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private jobs: Map<string, Job>;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    
    // Initialize with sample family
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create parent
    const parent: User = {
      id: "parent-1",
      name: "Sarah Johnson",
      role: "parent",
      balance: "0.00",
      level: "1",
      achievements: [],
    };
    this.users.set(parent.id, parent);

    // Create kids
    const kids: User[] = [
      {
        id: "kid-1",
        name: "Alex",
        role: "kid",
        balance: "45.50",
        level: "7",
        achievements: ["week-warrior", "speed-demon", "helper-hero"],
      },
      {
        id: "kid-2", 
        name: "Emma",
        role: "kid",
        balance: "32.25",
        level: "5",
        achievements: ["star-helper"],
      },
      {
        id: "kid-3",
        name: "Jake",
        role: "kid", 
        balance: "18.75",
        level: "3",
        achievements: ["little-helper"],
      }
    ];

    kids.forEach(kid => this.users.set(kid.id, kid));

    // Create sample jobs
    const sampleJobs: Job[] = [
      {
        id: "job-1",
        title: "Clean Kitchen Counters",
        description: "Wipe down all kitchen counters and organize items",
        payment: "8.00",
        category: "kitchen",
        status: "completed",
        deadline: new Date(Date.now() + 86400000), // tomorrow
        createdBy: "parent-1",
        assignedTo: "kid-1",
        createdAt: new Date(),
        completedAt: new Date(),
      },
      {
        id: "job-2",
        title: "Water Indoor Plants", 
        description: "Check and water all houseplants in living room and kitchen",
        payment: "5.00",
        category: "other",
        status: "claimed",
        deadline: new Date(Date.now() + 43200000), // today
        createdBy: "parent-1", 
        assignedTo: "kid-2",
        createdAt: new Date(),
        completedAt: null,
      },
      {
        id: "job-3",
        title: "Load Dishwasher",
        description: "Load dirty dishes into dishwasher and start the cycle",
        payment: "6.00",
        category: "kitchen",
        status: "available",
        deadline: new Date(Date.now() + 43200000), // tonight
        createdBy: "parent-1",
        assignedTo: null,
        createdAt: new Date(),
        completedAt: null,
      },
      {
        id: "job-4",
        title: "Feed the Cat",
        description: "Give Whiskers fresh food and water", 
        payment: "3.00",
        category: "pets",
        status: "available",
        deadline: new Date(Date.now() + 86400000), // daily
        createdBy: "parent-1",
        assignedTo: null,
        createdAt: new Date(),
        completedAt: null,
      },
      {
        id: "job-5",
        title: "Sweep Living Room",
        description: "Sweep and tidy up the living room area",
        payment: "8.00", 
        category: "living",
        status: "available",
        deadline: new Date(Date.now() + 86400000), // tomorrow
        createdBy: "parent-1",
        assignedTo: null,
        createdAt: new Date(),
        completedAt: null,
      },
      {
        id: "job-6",
        title: "Fold Laundry",
        description: "Fold clean clothes and put them away",
        payment: "10.00",
        category: "bedroom", 
        status: "available",
        deadline: new Date(Date.now() + 604800000), // this week
        createdBy: "parent-1",
        assignedTo: null,
        createdAt: new Date(),
        completedAt: null,
      }
    ];

    sampleJobs.forEach(job => this.jobs.set(job.id, job));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUsersByRole(role: "parent" | "kid"): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      balance: "0.00",
      level: "1", 
      achievements: [],
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updatedUser = { ...user, ...updates };
      this.users.set(id, updatedUser);
      return updatedUser;
    }
    return undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async updateUserBalance(id: string, balance: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updatedUser = { ...user, balance };
      this.users.set(id, updatedUser);
      return updatedUser;
    }
    return undefined;
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values());
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(job => job.status === status);
  }

  async getJobsByAssignedTo(userId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(job => job.assignedTo === userId);
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = {
      ...insertJob,
      id,
      status: "available",
      assignedTo: null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJobStatus(id: string, status: string, assignedTo?: string): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (job) {
      const updatedJob = { 
        ...job, 
        status: status as "available" | "claimed" | "completed" | "approved",
        assignedTo: assignedTo !== undefined ? assignedTo : job.assignedTo,
        completedAt: status === "completed" ? new Date() : job.completedAt,
      };
      this.jobs.set(id, updatedJob);
      return updatedJob;
    }
    return undefined;
  }

  async approveJob(id: string): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (job && job.status === "completed" && job.assignedTo) {
      // Update job status
      const updatedJob = { ...job, status: "approved" as const };
      this.jobs.set(id, updatedJob);

      // Update user balance
      const user = this.users.get(job.assignedTo);
      if (user) {
        const newBalance = (parseFloat(user.balance || '0') + parseFloat(job.payment)).toFixed(2);
        await this.updateUserBalance(job.assignedTo, newBalance);
      }

      return updatedJob;
    }
    return undefined;
  }
}

// DatabaseStorage implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUsersByRole(role: "parent" | "kid"): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db
      .delete(users)
      .where(eq(users.id, id));
    return (result.rowCount || 0) > 0;
  }

  async updateUserBalance(id: string, balance: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ balance })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getAllJobs(): Promise<Job[]> {
    return await db.select().from(jobs);
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return await db.select().from(jobs).where(eq(jobs.status, status as any));
  }

  async getJobsByAssignedTo(userId: string): Promise<Job[]> {
    return await db.select().from(jobs).where(eq(jobs.assignedTo, userId));
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const [job] = await db
      .insert(jobs)
      .values(insertJob)
      .returning();
    return job;
  }

  async updateJobStatus(id: string, status: string, assignedTo?: string): Promise<Job | undefined> {
    const updateData: any = { 
      status: status as "available" | "claimed" | "completed" | "approved",
      completedAt: status === "completed" ? new Date() : undefined,
    };
    
    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo;
    }

    const [job] = await db
      .update(jobs)
      .set(updateData)
      .where(eq(jobs.id, id))
      .returning();
    return job || undefined;
  }

  async approveJob(id: string): Promise<Job | undefined> {
    const job = await this.getJob(id);
    if (job && job.status === "completed" && job.assignedTo) {
      // Update job status
      const [updatedJob] = await db
        .update(jobs)
        .set({ status: "approved" as const })
        .where(eq(jobs.id, id))
        .returning();

      // Update user balance
      const user = await this.getUser(job.assignedTo);
      if (user) {
        const newBalance = (parseFloat(user.balance || '0') + parseFloat(job.payment)).toFixed(2);
        await this.updateUserBalance(job.assignedTo, newBalance);
      }

      return updatedJob || undefined;
    }
    return undefined;
  }
}

export const storage = new DatabaseStorage();
