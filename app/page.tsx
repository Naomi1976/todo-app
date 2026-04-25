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

const priorityStyles: Record<Priority, string> = {
  high: "bg-rose-50 text-rose-700 border-rose-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-sky-50 text-sky-700 border-sky-200",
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

const categoryStyles: Record<Category, string> = {
  work: "bg-violet-50 text-violet-700 border-violet-200",
  personal: "bg-pink-50 text-pink-700 border-pink-200",
  other: "bg-slate-50 text-slate-700 border-slate-200",
};

const priorityFilterOptions: Array<{ value: Priority | "all"; label: string }> = [
  { value: "all", label: "すべて" },
  { value: "high", label: "高" },
  { value: "medium", label: "中" },
  { value: "low", label: "低" },
];

const categoryFilterOptions: Array<{ value: Category | "all"; label: string }> = [
  { value: "all", label: "すべて" },
  { value: "personal", label: "プライベート" },
  { value: "work", label: "仕事" },
  { value: "other", label: "その他" },
];

function makeId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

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
            id: t.id ?? makeId(),
            text: t.text ?? "",
            done: !!t.done,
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
        id: makeId(),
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
    setPriority("medium");
    setCategory("personal");
  };

  const toggleTodo = (id: string) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const removeTodo = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const filteredTodos = todos.filter((t) => {
    if (filterCategory !== "all" && t.category !== filterCategory) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    return true;
  });

  const totalAll = todos.length;
  const doneAll = todos.filter((t) => t.done).length;
  const remainingAll = totalAll - doneAll;
  const progress = totalAll === 0 ? 0 : Math.round((doneAll / totalAll) * 100);

  const isOverdue = (d: string | null) => {
    if (!d) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(d) < today;
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-stone-900">
            ToDo
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {hydrated
              ? totalAll === 0
                ? "新しいタスクを追加してください"
                : remainingAll === 0
                ? "すべて完了しました 🎉"
                : `残り ${remainingAll} 件 / 全 ${totalAll} 件`
              : " "}
          </p>
          {hydrated && totalAll > 0 && (
            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-1 text-right text-xs text-stone-500">
                {progress}%
              </div>
            </div>
          )}
        </header>

        <form
          onSubmit={addTodo}
          className="mb-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="タスクを入力..."
            className="w-full rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
          />
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-500">優先度</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-500">カテゴリ</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900"
              >
                <option value="personal">プライベート</option>
                <option value="work">仕事</option>
                <option value="other">その他</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-500">期限</span>
              <input
                type="date"
                value={dueDate}
                min={today}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900"
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 active:bg-black disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!input.trim()}
          >
            追加
          </button>
        </form>

        <div className="mb-4 space-y-2">
          <FilterRow
            label="カテゴリ"
            options={categoryFilterOptions}
            value={filterCategory}
            onChange={(v) => setFilterCategory(v)}
          />
          <FilterRow
            label="優先度"
            options={priorityFilterOptions}
            value={filterPriority}
            onChange={(v) => setFilterPriority(v)}
          />
        </div>

        <ul className="space-y-2">
          {filteredTodos.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-stone-300 bg-white/60 py-12 text-center text-sm text-stone-500">
              {totalAll === 0
                ? "タスクはまだありません"
                : "条件に合うタスクがありません"}
            </li>
          ) : (
            filteredTodos.map((todo) => {
              const overdue = !todo.done && isOverdue(todo.dueDate);
              return (
                <li
                  key={todo.id}
                  className="todo-item group rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-stone-300 hover:shadow"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={todo.done}
                      onChange={() => toggleTodo(todo.id)}
                      aria-label="完了"
                      className="mt-1 h-5 w-5 cursor-pointer rounded-md border-stone-300 accent-emerald-600 focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`break-words font-medium leading-snug transition ${
                          todo.done
                            ? "text-stone-400 line-through"
                            : "text-stone-900"
                        }`}
                      >
                        {todo.text}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Tag className={priorityStyles[todo.priority]}>
                          優先度: {priorityLabels[todo.priority]}
                        </Tag>
                        <Tag className={categoryStyles[todo.category]}>
                          {categoryLabels[todo.category]}
                        </Tag>
                        {todo.dueDate && (
                          <Tag
                            className={
                              overdue
                                ? "border-red-300 bg-red-50 text-red-700"
                                : "border-stone-200 bg-stone-50 text-stone-700"
                            }
                          >
                            {overdue ? "期限切れ・" : ""}
                            {new Date(todo.dueDate).toLocaleDateString("ja-JP")}
                          </Tag>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeTodo(todo.id)}
                      aria-label="削除"
                      className="shrink-0 rounded-lg p-1.5 text-stone-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 focus:opacity-100 group-hover:opacity-100"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>

        {hydrated && totalAll > 0 && (
          <footer className="mt-8 flex items-center justify-between text-xs text-stone-500">
            <span>
              完了 {doneAll} / 全 {totalAll}
            </span>
            {doneAll > 0 && (
              <button
                onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
                className="rounded-md px-2 py-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
              >
                完了済みをクリア
              </button>
            )}
          </footer>
        )}
      </div>
    </main>
  );
}

function Tag({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  );
}

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-16 shrink-0 text-xs font-medium text-stone-500">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
