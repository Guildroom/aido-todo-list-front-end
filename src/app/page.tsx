"use client";

import { useState, useEffect } from "react";

interface Todo {
  id: number;
  title: string;
  status: "pending" | "done";
  createdAt: string;
  updatedAt?: string;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/todos";

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError("");
      const url = filter !== "all" ? `${API_URL}?status=${filter}` : API_URL;
      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setTodos(result.data);
      } else {
        setError(result.message || "Failed to fetch todos");
      }
    } catch (err) {
      setError(
        "Failed to connect to server. Make sure the backend is running on port 3000."
      );
    } finally {
      setLoading(false);
    }
  };

  const createTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      setError("");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTodoTitle, status: "pending" }),
      });

      const result = await response.json();

      if (result.success) {
        setNewTodoTitle("");
        fetchTodos();
      } else {
        setError(result.message || "Failed to create todo");
      }
    } catch (err) {
      setError("Failed to create todo");
    }
  };

  const updateTodoStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "pending" ? "done" : "pending";

    try {
      setError("");
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (result.success) {
        fetchTodos();
      } else {
        setError(result.message || "Failed to update todo");
      }
    } catch (err) {
      setError("Failed to update todo");
    }
  };

  const deleteTodo = async (id: number) => {
    if (!confirm("Are you sure you want to delete this todo?")) return;

    try {
      setError("");
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        fetchTodos();
      } else {
        setError(result.message || "Failed to delete todo");
      }
    } catch (err) {
      setError("Failed to delete todo");
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [filter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800 dark:text-white">
          📝 Todo List
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={createTodo} className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="Add a new todo..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
            >
              Add
            </button>
          </div>
        </form>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "all"
                ? "bg-blue-500 text-white"
                : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "pending"
                ? "bg-blue-500 text-white"
                : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter("done")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "done"
                ? "bg-blue-500 text-white"
                : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
            }`}
          >
            Done
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-600 dark:text-gray-400">
            Loading...
          </div>
        ) : todos.length === 0 ? (
          <div className="text-center py-8 text-gray-600 dark:text-gray-400">
            No todos found. Add one to get started!
          </div>
        ) : (
          <div className="space-y-3">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
              >
                <div className="flex items-center gap-3 flex-1">
                  <input
                    type="checkbox"
                    checked={todo.status === "done"}
                    onChange={() => updateTodoStatus(todo.id, todo.status)}
                    className="w-5 h-5 rounded border-gray-300 text-blue-500 focus:ring-blue-500 cursor-pointer"
                  />
                  <div className="flex-1">
                    <p
                      className={`text-lg ${
                        todo.status === "done"
                          ? "line-through text-gray-500 dark:text-gray-400"
                          : "text-gray-800 dark:text-white"
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(todo.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Total: {todos.length} {filter !== "all" && `(${filter})`}
        </div>
      </div>
    </div>
  );
}
