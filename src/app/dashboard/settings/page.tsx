"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { UserCog, KeyRound, CheckCircle2, Shield } from "lucide-react";
import { api } from "@/lib/api/client";
import { UserSummary } from "@/lib/api/types";
import { safeAvatar } from "@/lib/format";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";

export default function SettingsPage() {
  const { lang } = useLanguage();
  const { user, refreshUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(() => {
      setFullName(user.fullName || "");
      setPhone(user.phone || "");
      setAvatarUrl(user.avatar || user.avatarUrl || "");
    }, 0);
    return () => clearTimeout(t);
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setError(null);
    try {
      const updated = await api.put<UserSummary>("/auth/me", {
        fullName: fullName.trim(),
        phone: phone.trim(),
        avatarUrl: avatarUrl.trim(),
      });
      await refreshUser(updated);
      setProfileMsg(lang === "vi" ? "Đã cập nhật hồ sơ thành công." : "Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật hồ sơ.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setError(null);
    if (newPassword !== confirmPassword) {
      setError(lang === "vi" ? "Mật khẩu xác nhận không khớp." : "Passwords do not match.");
      return;
    }
    setSavingPwd(true);
    try {
      await api.post("/auth/me/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwdMsg(lang === "vi" ? "Đổi mật khẩu thành công." : "Password changed successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đổi mật khẩu thất bại.");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {error && <ApiErrorBanner message={error} />}

      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <UserCog className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Hồ sơ cá nhân" : "Profile Information"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Cập nhật họ tên, số điện thoại và ảnh đại diện" : "Update your display name, phone, and avatar"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Image
            src={safeAvatar(avatarUrl, fullName || user?.fullName)}
            alt={fullName || "Avatar"}
            width={64}
            height={64}
            unoptimized
            className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-[#3a3a3a]"
          />
          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-900 dark:text-white">{user?.email}</p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40 font-bold text-[11px]">
              <Shield className="w-3 h-3" /> {user?.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Họ và tên" : "Full name"}</span>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Số điện thoại" : "Phone"}</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+84..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Đường dẫn ảnh đại diện (URL)" : "Avatar URL"}</span>
            <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://... hoặc /cars/vf8.jpg" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
        </div>

        {profileMsg && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> {profileMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="px-5 py-2.5 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer disabled:opacity-60">
            {savingProfile ? "..." : lang === "vi" ? "Lưu thay đổi" : "Save Profile"}
          </button>
        </div>
      </form>

      <form onSubmit={handleChangePassword} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Đổi mật khẩu" : "Change Password"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Xác thực mật khẩu hiện tại trước khi cập nhật" : "Verify your current password before changing"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Mật khẩu hiện tại" : "Current password"}</span>
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Mật khẩu mới" : "New password"}</span>
            <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Xác nhận mật khẩu" : "Confirm password"}</span>
            <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </label>
        </div>

        {pwdMsg && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> {pwdMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={savingPwd} className="px-5 py-2.5 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer disabled:opacity-60">
            {savingPwd ? "..." : lang === "vi" ? "Cập nhật mật khẩu" : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
