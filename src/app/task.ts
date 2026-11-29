export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  dueDate: string;
}

export type NewTask = Omit<Task,'id'|'done'>;