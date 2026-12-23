"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Users, RefreshCw, Plus, Power, Trash2, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { AdminUserDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";

const ROLES = ["ADMIN", "EVM_STAFF", "SC_STAFF", "SC_TECHNICIAN", "FLEET_MANAGER", "DISPATCHER", "CLIENT"];

export default function AdminUsersPage() {
  const { lang } = useLanguage();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ username: "", fullName: "", email: "", password: "Password@123", phone: "", serviceCenter: "SC-HANOI-01", role: "SC_STAFF" });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<unknown>("/admin/users?page=0&size=50");
      setUsers(extractArray<AdminUserDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách người dùng.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadUsers(); }, 0);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/admin/users?roleNames=${encodeURIComponent(form.role)}`, {
        username: form.username.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        serviceCenter: form.serviceCenter,
        active: true,
      });
      setModalOpen(false);
      setForm({ ...form, username: "", fullName: "", email: "" });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo tài khoản.");
    }
  };

  const handleToggle = async (id: number) => {
    setError(null);
    try {
      await api.post(`/admin/users/${id}/toggle`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại.");
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/admin/users/${id}`);
      setConfirmDeleteId(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xóa tài khoản thất bại.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center"><Users className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Quản lý Người dùng" : "User Management"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Phân quyền RBAC và kích hoạt/khóa tài khoản hệ thống." : "RBAC role assignment and account controls."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadUsers()} className="p-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-4 h-4" /></button>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm tài khoản" : "Add User"}</button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadUsers()} />}

      {loading ? <LoadingSkeleton rows={6} /> : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">Username</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Họ tên" : "Full Name"}</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Vai trò" : "Roles"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{u.username}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{u.fullName}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                  <td className="py-3 px-4">{(u.roles || []).join(", ")}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${u.active ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/40" : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700/40"}`}>
                      {u.active ? "ACTIVE" : "LOCKED"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <button type="button" onClick={() => void handleToggle(u.id)} aria-label="Toggle active" className="p-1.5 rounded-lg border border-slate-200 dark:border-[#3a3a3a] text-slate-700 dark:text-slate-200 cursor-pointer"><Power className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setConfirmDeleteId(u.id)} aria-label="Delete user" className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tạo tài khoản mới" : "Create User"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required placeholder={lang === "vi" ? "Họ tên" : "Full name"} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{lang === "vi" ? "Lưu" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={confirmDeleteId !== null}
        title={lang === "vi" ? "Xóa tài khoản người dùng?" : "Delete user account?"}
        description={lang === "vi" ? "Hành động này sẽ gỡ bỏ tài khoản khỏi hệ thống và không thể hoàn tác." : "This action removes the account permanently and cannot be undone."}
        confirmLabel={lang === "vi" ? "Xóa tài khoản" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => { if (confirmDeleteId !== null) void handleDelete(confirmDeleteId); }}
      />
    </div>
  );
}
