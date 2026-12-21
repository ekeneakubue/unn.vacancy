"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../_components/icons";
import type { StaffUser } from "@/lib/users";
import { createStaffUser, deleteStaffUser, updateStaffUser } from "./actions";

const roles = ["Super Admin", "Registrar", "Reviewer", "Viewer"];

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15";

type StaffUserForm = Pick<StaffUser, "id" | "name" | "email" | "phone" | "department" | "role">;

export function AddUserButton() {
  return (
    <UserDialog
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700"
        >
          <Icon name="plus" className="size-4" />
          Add user
        </button>
      )}
    />
  );
}

export function EditUserButton({ user }: { user: StaffUserForm }) {
  return (
    <UserDialog
      user={user}
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          aria-label={`Edit ${user.name}`}
          className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-unn-600/10 hover:text-unn-700"
        >
          <Icon name="pencil" className="size-4" />
        </button>
      )}
    />
  );
}

export function DeleteUserButton({ user }: { user: StaffUserForm }) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setError(null);
        setSubmitting(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  function close() {
    setOpen(false);
    setError(null);
    setSubmitting(false);
  }

  async function confirmDelete() {
    setError(null);
    setSubmitting(true);
    const result = await deleteStaffUser(user.id);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    close();
    router.refresh();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        aria-label={`Delete ${user.name}`}
        className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Icon name="trash" className="size-4" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label="Close delete user dialog"
            onClick={close}
            className="absolute inset-0 bg-unn-950/50"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-700">
                <Icon name="trash" className="size-5" />
              </span>
              <div>
                <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
                  Delete user
                </h2>
                <p className="mt-1 text-sm text-unn-950/60">
                  Delete {user.name} ({user.email})? This removes the staff account from the admin dashboard.
                </p>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                onClick={close}
                className="inline-flex h-10 items-center rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={submitting}
                className="inline-flex h-10 items-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function UserDialog({
  user,
  trigger,
}: {
  user?: StaffUserForm;
  trigger: (open: () => void, triggerRef: RefObject<HTMLButtonElement | null>) => ReactNode;
}) {
  const editing = Boolean(user);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    nameRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
        ),
      ];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  function close() {
    setOpen(false);
    setError(null);
    setShowPassword(false);
    setSubmitting(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const department = String(data.get("department") ?? "").trim();
    const role = String(data.get("role") ?? "");
    const password = String(data.get("password") ?? "");

    if (!name || !email || !role || (!editing && !password)) {
      setError(
        editing
          ? "Enter the staff member's name, email and role."
          : "Enter the staff member's name, email, role and password.",
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid staff email address.");
      return;
    }
    if ((!editing || password) && password.length < 8) {
      setError("Use a password of at least 8 characters.");
      return;
    }

    setError(null);
    setSubmitting(true);

    const result = editing && user
      ? await updateStaffUser({ id: user.id, name, email, phone, department, role, password })
      : await createStaffUser({ name, email, phone, department, role, password });

    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    close();
    router.refresh();
  }

  return (
    <>
      {trigger(() => {
        setError(null);
        setShowPassword(false);
        setOpen(true);
      }, triggerRef)}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label={editing ? "Close edit user dialog" : "Close add user dialog"}
            onClick={close}
            className="absolute inset-0 bg-unn-950/50"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-unn-950/10 px-5 py-4 sm:px-6">
              <div>
                <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
                  {editing ? "Edit User" : "Add New User"}
                </h2>
                <p className="mt-1 text-sm text-unn-950/55">
                  {editing
                    ? "Update this staff account for the admin dashboard."
                    : "Create a staff account for the admin dashboard."}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-unn-950/55 hover:bg-unn-950/5 hover:text-unn-950"
              >
                <Icon name="close" className="size-5" />
              </button>
            </div>

            <form
              key={user?.id ?? "new"}
              noValidate
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="grid gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-2 sm:px-6">
                <label className="text-sm font-medium sm:col-span-2">
                  Full name
                  <input
                    ref={nameRef}
                    name="name"
                    autoComplete="name"
                    defaultValue={user?.name}
                    placeholder="e.g. Ada Okonkwo"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Staff email
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    defaultValue={user?.email}
                    placeholder="name@unn.edu.ng"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  Phone number
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    defaultValue={user?.phone}
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  Department
                  <input
                    name="department"
                    defaultValue={user?.department}
                    placeholder="Office of the Registrar"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Role
                  <select name="role" defaultValue={user?.role ?? ""} className={`${inputClass} bg-white`}>
                    <option value="" disabled>
                      Select a role
                    </option>
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Password
                  <span className="relative mt-2 block">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder={editing ? "Leave blank to keep the current password" : "At least 8 characters"}
                      className="h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 pr-12 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-unn-950/45 transition-colors hover:bg-unn-950/5 hover:text-unn-950"
                    >
                      <Icon name={showPassword ? "eyeOff" : "eye"} className="size-4.5" />
                    </button>
                  </span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 sm:col-span-2"
                  >
                    <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                    {error}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-unn-950/10 px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex h-10 items-center rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
                >
                  {submitting
                    ? editing
                      ? "Saving…"
                      : "Adding…"
                    : editing
                      ? "Save changes"
                      : "Add user"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
