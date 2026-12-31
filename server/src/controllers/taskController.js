import mongoose from "mongoose";
import Task from "../models/Task.js";

const allowedStatuses = ["todo", "in-progress", "completed"];
const allowedPriorities = ["low", "medium", "high"];

export async function getTasks(req, res, next) {
  try {
    const { search = "", status, priority } = req.query;
    const filter = {};

    if (status && allowedStatuses.includes(status)) filter.status = status;
    if (priority && allowedPriorities.includes(priority)) filter.priority = priority;

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } }
      ];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, priority, status, dueDate } = req.body;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ success: false, message: "A task title is required" });
    }
    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({ success: false, message: "Priority must be low, medium or high" });
    }
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be todo, in-progress or completed" });
    }
    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ success: false, message: "Due date is invalid" });
    }

    const task = await Task.create({ title, description, priority, status, dueDate: dueDate || null });
    res.status(201).json({ success: true, message: "Task created", data: task });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const updates = {};
    for (const key of ["title", "description", "priority", "status", "dueDate"]) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (updates.title !== undefined && (typeof updates.title !== "string" || !updates.title.trim())) {
      return res.status(400).json({ success: false, message: "Task title cannot be empty" });
    }
    if (updates.priority && !allowedPriorities.includes(updates.priority)) {
      return res.status(400).json({ success: false, message: "Invalid priority" });
    }
    if (updates.status && !allowedStatuses.includes(updates.status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }
    if (updates.dueDate && Number.isNaN(Date.parse(updates.dueDate))) {
      return res.status(400).json({ success: false, message: "Due date is invalid" });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true
    });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task updated", data: task });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task deleted" });
  } catch (error) {
    next(error);
  }
}
