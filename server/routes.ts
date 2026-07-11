import { Router, Response } from "express";
import { AuthRequest, authenticateToken, hashPassword, comparePasswords, generateToken } from "./auth";
import {
  createUser,
  findUserByEmail,
  findUserById,
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDbStatus,
} from "./db";

const router = Router();

// Validate email format
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// 1. Get Database Status
router.get("/db-status", (req, res) => {
  try {
    const status = getDbStatus();
    res.json(status);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to retrieve DB status", message: err.message });
  }
});

// 2. User Registration
router.post("/auth/register", async (req, res): Promise<any> => {
  const { name, email, password } = req.body;

  // Simple validation
  if (!name || name.trim() === "") {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "A valid email address is required" });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long" });
  }

  try {
    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    // Hash password & save
    const hashedPassword = await hashPassword(password);
    const savedUser = await createUser({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Generate token
    const token = generateToken({
      id: savedUser.id,
      email: savedUser.email,
      name: savedUser.name,
    });

    res.status(201).json({
      user: {
        id: savedUser.id,
        name: savedUser.name,
        email: savedUser.email,
        createdAt: savedUser.createdAt,
      },
      token,
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error during registration", details: error.message });
  }
});

// 3. User Login
router.post("/auth/login", async (req, res): Promise<any> => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await comparePasswords(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error: any) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error during login", details: error.message });
  }
});

// 4. Get Current User Profile (Protected)
router.get("/auth/profile", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthenticated" });
  }
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to load profile", details: error.message });
  }
});

// 5. CRUD: Create Task (Protected)
router.post("/tasks", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

  const { title, description, status, priority, dueDate } = req.body;

  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Task title is required" });
  }
  if (!dueDate) {
    return res.status(400).json({ error: "Task due date is required" });
  }

  try {
    const task = await createTask({
      title,
      description,
      status,
      priority,
      dueDate,
      userId: req.user.id,
    });
    res.status(201).json(task);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to create task", details: error.message });
  }
});

// 6. CRUD: Get All Tasks (Protected)
router.get("/tasks", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

  try {
    const tasks = await getTasks(req.user.id);
    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch tasks", details: error.message });
  }
});

// 7. CRUD: Get Single Task (Protected)
router.get("/tasks/:id", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

  try {
    const task = await getTaskById(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch task", details: error.message });
  }
});

// 8. CRUD: Update Task (Protected)
router.put("/tasks/:id", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

  const { title, description, status, priority, dueDate } = req.body;

  if (title !== undefined && title.trim() === "") {
    return res.status(400).json({ error: "Task title cannot be empty" });
  }

  try {
    const task = await updateTask(req.params.id, req.user.id, {
      title,
      description,
      status,
      priority,
      dueDate,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found or access denied" });
    }

    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to update task", details: error.message });
  }
});

// 9. CRUD: Delete Task (Protected)
router.delete("/tasks/:id", authenticateToken, async (req: AuthRequest, res: Response): Promise<any> => {
  if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

  try {
    const success = await deleteTask(req.params.id, req.user.id);
    if (!success) {
      return res.status(404).json({ error: "Task not found or access denied" });
    }
    res.json({ message: "Task successfully deleted" });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to delete task", details: error.message });
  }
});

export default router;
