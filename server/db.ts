import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { User, Task, DbStatus } from "../src/types";

// Setup Sandbox Database path
const SANDBOX_DB_PATH = path.join(process.cwd(), "db_sandbox.json");

// Define Mongoose Schemas (if MONGODB_URI is provided)
let mongooseUserModel: any = null;
let mongooseTaskModel: any = null;

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  status: { type: String, enum: ["pending", "in_progress", "completed"], default: "pending" },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  dueDate: { type: String, required: true },
  userId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Database state
let dbType: "mongodb" | "sandbox" = "sandbox";
let isConnected = false;

// Sandbox state memory
interface SandboxSchema {
  users: Array<any>;
  tasks: Array<any>;
}

function initSandboxFile() {
  if (!fs.existsSync(SANDBOX_DB_PATH)) {
    const initialData: SandboxSchema = { users: [], tasks: [] };
    fs.writeFileSync(SANDBOX_DB_PATH, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function readSandboxData(): SandboxSchema {
  initSandboxFile();
  try {
    const data = fs.readFileSync(SANDBOX_DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading sandbox database file:", err);
    return { users: [], tasks: [] };
  }
}

function writeSandboxData(data: SandboxSchema) {
  try {
    fs.writeFileSync(SANDBOX_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing sandbox database file:", err);
  }
}

export async function connectDB(): Promise<DbStatus> {
  const mongoUri = process.env.MONGODB_URI;

  if (mongoUri) {
    try {
      console.log("Attempting to connect to MongoDB Atlas...");
      // Avoid re-connecting if already connected
      if (mongoose.connection.readyState === 1) {
        dbType = "mongodb";
        isConnected = true;
        return { isConnected: true, type: "mongodb", uriPresent: true };
      }

      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });

      dbType = "mongodb";
      isConnected = true;
      console.log("Successfully connected to MongoDB Atlas!");

      // Initialize models
      mongooseUserModel = mongoose.models.User || mongoose.model("User", UserSchema);
      mongooseTaskModel = mongoose.models.Task || mongoose.model("Task", TaskSchema);

      return { isConnected: true, type: "mongodb", uriPresent: true };
    } catch (error) {
      console.error("MongoDB Atlas connection failed. Falling back to local Sandbox DB.", error);
      dbType = "sandbox";
      isConnected = true; // Sandbox is always operational
      initSandboxFile();
      return { isConnected: true, type: "sandbox", uriPresent: true };
    }
  } else {
    console.log("No MONGODB_URI found in environment variables. Running in local Sandbox mode.");
    dbType = "sandbox";
    isConnected = true;
    initSandboxFile();
    return { isConnected: true, type: "sandbox", uriPresent: false };
  }
}

export function getDbStatus(): DbStatus {
  const mongoUri = process.env.MONGODB_URI;
  return {
    isConnected: isConnected,
    type: dbType,
    uriPresent: !!mongoUri,
    connectionString: mongoUri ? mongoUri.replace(/\/\/.*@/, "//****:****@") : undefined, // Hide password
  };
}

// User CRUD Repository methods
export async function createUser(userData: any): Promise<any> {
  await connectDB();
  if (dbType === "mongodb") {
    const user = new mongooseUserModel(userData);
    const saved = await user.save();
    return {
      id: saved._id.toString(),
      name: saved.name,
      email: saved.email,
      password: saved.password,
      createdAt: saved.createdAt.toISOString(),
    };
  } else {
    const db = readSandboxData();
    const newUser = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      ...userData,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    writeSandboxData(db);
    return newUser;
  }
}

export async function findUserByEmail(email: string): Promise<any | null> {
  await connectDB();
  if (dbType === "mongodb") {
    const user = await mongooseUserModel.findOne({ email });
    if (!user) return null;
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      password: user.password,
      createdAt: user.createdAt.toISOString(),
    };
  } else {
    const db = readSandboxData();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }
}

export async function findUserById(id: string): Promise<any | null> {
  await connectDB();
  if (dbType === "mongodb") {
    try {
      const user = await mongooseUserModel.findById(id);
      if (!user) return null;
      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        password: user.password,
        createdAt: user.createdAt.toISOString(),
      };
    } catch {
      return null;
    }
  } else {
    const db = readSandboxData();
    const user = db.users.find((u) => u.id === id);
    return user || null;
  }
}

// Task CRUD Repository methods
export async function createTask(taskData: any): Promise<Task> {
  await connectDB();
  if (dbType === "mongodb") {
    const task = new mongooseTaskModel({
      ...taskData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const saved = await task.save();
    return {
      id: saved._id.toString(),
      title: saved.title,
      description: saved.description,
      status: saved.status,
      priority: saved.priority,
      dueDate: saved.dueDate,
      userId: saved.userId,
      createdAt: saved.createdAt.toISOString(),
      updatedAt: saved.updatedAt.toISOString(),
    };
  } else {
    const db = readSandboxData();
    const now = new Date().toISOString();
    const newTask: Task = {
      id: "tsk_" + Math.random().toString(36).substr(2, 9),
      title: taskData.title,
      description: taskData.description || "",
      status: taskData.status || "pending",
      priority: taskData.priority || "medium",
      dueDate: taskData.dueDate,
      userId: taskData.userId,
      createdAt: now,
      updatedAt: now,
    };
    db.tasks.push(newTask);
    writeSandboxData(db);
    return newTask;
  }
}

export async function getTasks(userId: string): Promise<Task[]> {
  await connectDB();
  if (dbType === "mongodb") {
    const tasks = await mongooseTaskModel.find({ userId }).sort({ createdAt: -1 });
    return tasks.map((t: any) => ({
      id: t._id.toString(),
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      userId: t.userId,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }));
  } else {
    const db = readSandboxData();
    return db.tasks
      .filter((t) => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export async function getTaskById(id: string, userId: string): Promise<Task | null> {
  await connectDB();
  if (dbType === "mongodb") {
    try {
      const t = await mongooseTaskModel.findOne({ _id: id, userId });
      if (!t) return null;
      return {
        id: t._id.toString(),
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
        userId: t.userId,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      };
    } catch {
      return null;
    }
  } else {
    const db = readSandboxData();
    const t = db.tasks.find((task) => task.id === id && task.userId === userId);
    return t || null;
  }
}

export async function updateTask(id: string, userId: string, updateData: any): Promise<Task | null> {
  await connectDB();
  if (dbType === "mongodb") {
    try {
      const updated = await mongooseTaskModel.findOneAndUpdate(
        { _id: id, userId },
        { ...updateData, updatedAt: new Date() },
        { new: true }
      );
      if (!updated) return null;
      return {
        id: updated._id.toString(),
        title: updated.title,
        description: updated.description,
        status: updated.status,
        priority: updated.priority,
        dueDate: updated.dueDate,
        userId: updated.userId,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    } catch {
      return null;
    }
  } else {
    const db = readSandboxData();
    const index = db.tasks.findIndex((t) => t.id === id && t.userId === userId);
    if (index === -1) return null;

    const existingTask = db.tasks[index];
    const updatedTask: Task = {
      ...existingTask,
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    db.tasks[index] = updatedTask;
    writeSandboxData(db);
    return updatedTask;
  }
}

export async function deleteTask(id: string, userId: string): Promise<boolean> {
  await connectDB();
  if (dbType === "mongodb") {
    try {
      const result = await mongooseTaskModel.deleteOne({ _id: id, userId });
      return result.deletedCount > 0;
    } catch {
      return false;
    }
  } else {
    const db = readSandboxData();
    const initialLength = db.tasks.length;
    db.tasks = db.tasks.filter((t) => !(t.id === id && t.userId === userId));
    writeSandboxData(db);
    return db.tasks.length < initialLength;
  }
}
