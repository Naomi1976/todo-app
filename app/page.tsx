"use client";

import { useEffect, useState, type FormEvent } from "react";

type Priority = "high" | "medium" | "low";
type Category = "work" | "personal" | "other";

type Todo = {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  dueDate: string | null;
  category: Category;
  createdAt: number;
};

const STORAGE_KEY = "todo-app:todos";

const priorityColors: Record<Priority, string> = {
  high: "bg-red-100 text-red-800 border-red-300",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
  low: "bg-blue-100 text-blue-800 border-blue-300",
};

const priorityLabels: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const categoryLabels: Record<Category, string> = {
  work: "仕事",
  personal: "プライベート",
  other: "その他",
};

const categoryColors: Record<Category, string> = {
  work: "bg-purple-100 text-purple-800 border-purple-300",
  personal: "bg-pink-100 text-pink-800 border-pink-300",
  other: "bg-gray-100 text-gray-800 border-gray-300",
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState<Category>("personal");
  const [hydrated, setHydrated] = useState(false);
  const [filterCategory, setFilterCategory] = useState<Category | "all">("all");
  const [filterPriority, setFilterPriority] = useState<Priority | "all">("all");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setTodos(
          parsed.map((t: any) => ({
            ...t,
            priority: t.priority || "medium",
            dueDate: t.dueDate || null,
            category: t.category || "personal",
            createdAt: t.createdAt || Date.now(),
          }))
        );
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, hydrated]);

  const addTodo = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        done: false,
        priority,
        dueDate: dueDate || null,
        category,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput("");
    setDueDate("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos.filter((t) => {
    if (filterCategory !== "all" && t.category !== filterCategory) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    return true;
  });

  const completedCount = filteredTodos.filter((t) => t.done).length;
  const totalCount = filteredTodos.length;
  const completionRate =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const remaining = filteredTodos.filter((t) => !t.done).length;

  const priorityStats = {
    high: todos.filter((t) => t.priority === "high" && !t.done).length,
    medium: todos.filter((t) => t.priority === "medium" && !t.done).length,
    low: todos.filter((t) => t.priority === "low" && !t.done).length,
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <main className="min-h-screen flex justify-center px-4 py-16 sm:py-24">
      <div className="w-full max-w-md">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
            ToDo
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {hydrated
              ? remaining === 0
                ? "すべて完了しました"
                : `残り ${remaining} 件`
              : " "}
          </p>
        </header>

        <form
          onSubmit={addTodo}
          className="mb-6 space-y-3 bg-white rounded-xl border border-emerald-100 p-4 shadow-sm"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="タスクを追加..."
            className="w-full px-4 py-2.5 rounded-lg bg-white border border-stone-200 text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-900 focus:ring-2 focus:ring-stone-900/5 transition"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-stone-900 text-sm outline-none focus:border-stone-900"
            >
              <option value="high">優先度: 高</option>
              <option value="medium">優先度: 中</option>
              <option value="low">優先度: 低</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="px-3 py-2 rounded-lg bg-white border border-stone-200 text-stone-900 text-sm outline-none focus:border-stone-900"
            >
              <option value="personal">プライベート</option>
              <option value="work">仕事</option>
              <option value="other">その他</option>
            </select>
          </div>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-stone-900 text-sm outline-none focus:border-stone-900"
          />
          <button
            type="submit"
            className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:from-emerald-600 hover:to-emerald-700 active:from-emerald-700 active:to-emerald-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!input.trim()}
          >
            タスクを追加
          </button>
        </form>

        <div className="mb-4 grid grid-cols-2 gap-2">
          <select
            value={filterCategory}
            onChange={(e) =>
              setFilterCategory(e.target.value as Category | "all")
            }
            className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">すべてのカテゴリ</option>
            <option value="personal">プライベート</option>
            <option value="work">仕事</option>
            <option value="other">その他</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) =>
              setFilterPriority(e.target.value as Priority | "all")
            }
            className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">すべての優先度</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div className="space-y-2 mb-6">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-emerald-600">タスクはまだありません</p>
            </div>
          ) : (
            filteredTodos.map((todo, index) => (
              <div
                key={todo.id}
                className="todo-item group bg-white rounded-xl shadow-sm border border-emerald-100 hover:border-emerald-300 hover:shadow-md p-4 transition"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => toggleTodo(todo.id)}
                    className="w-5 h-5 rounded-md border-emerald-300 text-emerald-600 cursor-pointer mt-0.5 focus:ring-emerald-500 focus:ring-offset-0 accent-emerald-600"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium transition-all ${
                        todo.done
                          ? "line-through text-emerald-400"
                          : "text-emerald-900"
                      }`}
                    >
                      {todo.text}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full border ${priorityColors[todo.priority]}`}
                      >
                        {priorityLabels[todo.priority]}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full border ${categoryColors[todo.category]}`}
                      >
                        {categoryLabels[todo.category]}
                      </span>
                      {todo.dueDate && (
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-full border ${
                            !todo.done && isOverdue(todo.dueDate)
                              ? "bg-red-100 text-red-800 border-red-300"
                              : "bg-blue-100 text-blue-800 border-blue-300"
                          }`}
                        >
                          {new Date(todo.dueDate).toLocaleDateString("ja-JP")}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => removeTodo(todo.id)}
                    aria-label="削除"
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-emerald-400 hover:text-red-500 transition text-xl leading-none px-2 py-1 hover:bg-red-50 rounded"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-emerald-100">
          <h3 className="text-lg font-semibold text-emerald-900 mb-4">統計</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-emerald-700">全タスク</span>
              <span className="font-bold text-emerald-600">{todos.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-emerald-700">完了</span>
              <span className="font-bold text-emerald-600">
                {todos.filter((t) => t.done).length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-emerald-700">未完了</span>
              <span className="font-bold text-emerald-600">
                {todos.filter((t) => !t.done).length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-emerald-700">完了率</span>
              <span className="font-bold text-emerald-600">
                {completionRate}%
              </span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-emerald-100 space-y-2">
            <p className="text-xs font-medium text-emerald-600 mb-2">
              優先度別（未完了）
            </p>
            <div className="text-xs text-emerald-600 space-y-1">
              <div className="flex justify-between">
                <span>高:</span>
                <span className="font-bold">{priorityStats.high}</span>
              </div>
              <div className="flex justify-between">
                <span>中:</span>
                <span className="font-bold">{priorityStats.medium}</span>
              </div>
              <div className="flex justify-between">
                <span>低:</span>
                <span className="font-bold">{priorityStats.low}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
