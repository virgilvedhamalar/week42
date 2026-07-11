export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface DbStatus {
  isConnected: boolean;
  type: 'mongodb' | 'sandbox';
  uriPresent: boolean;
  connectionString?: string;
}
