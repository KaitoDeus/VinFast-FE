"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Send,
  Plus,
  Paperclip,
  Trash2,
  Download,
  UserPlus,
  Wrench,
  X,
} from "lucide-react";
import { api, API_BASE_URL, getAccessToken } from "@/lib/api/client";
import { downloadProtectedPdf } from "@/lib/api/download";
import {
  AdminUserDto,
  ClaimAttachmentDto,
  ClaimStatus,
  VehicleDto,
  WarrantyClaimDto,
} from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";
import { PromptModal } from "@/components/dashboard/common/PromptModal";

const STATUS_FILTERS: Array<"ALL" | ClaimStatus> = [
  "ALL",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "IN_PROGRESS",
  "COMPLETED",
];

function badgeClass(status: string) {
  switch (status) {
    case "APPROVED":
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/40";
    case "REJECTED":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700/40";
    case "SUBMITTED":
    case "UNDER_REVIEW":
    case "IN_PROGRESS":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/40";
    default:
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700/40";
  }
}

export default function WarrantyClaimsPage() {
  const { lang } = useLanguage();
  const { hasRole } = useAuth();
  const canReview = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF");
  const isEvmView = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "FLEET_MANAGER");
  const canCreateOrAssign = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "SC_STAFF", "FLEET_MANAGER");

  const [claims, setClaims] = useState<WarrantyClaimDto[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | ClaimStatus>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    vehicleId: "",
    failureDescription: "",
    diagnosisNotes: "",
    mileageAtClaim: "10000",
    serviceCenter: "SC-HANOI-01",
    laborCost: "500000",
    partsCost: "0",
  });

  // Detail & attachments modal
  const [selectedClaim, setSelectedClaim] = useState<WarrantyClaimDto | null>(null);
  const [attachments, setAttachments] = useState<ClaimAttachmentDto[]>([]);
  const [techId, setTechId] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadClaims = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter === "ALL" ? "" : `&status=${statusFilter}`;
      const claimsEndpoint = isEvmView
        ? `/evm/claims?page=0&size=50${qs}`
        : `/sc/claims?page=0&size=50`;
      const [cRes, vRes] = await Promise.all([
        api.get<unknown>(claimsEndpoint),
        api.get<unknown>("/vehicles?page=0&size=50"),
      ]);
      const loaded = extractArray<WarrantyClaimDto>(cRes);
      setClaims(
        !isEvmView && statusFilter !== "ALL"
          ? loaded.filter((c) => c.status === statusFilter)
          : loaded
      );
      setVehicles(extractArray<VehicleDto>(vRes, ["vehicles"]));
      if (canCreateOrAssign) {
        api.get<unknown>("/sc/claims/technicians").then((uRes) => setUsers(extractArray<AdminUserDto>(uRes))).catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách yêu cầu bảo hành.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, isEvmView, canCreateOrAssign]);

  useEffect(() => {
    const t = setTimeout(() => { void loadClaims(); }, 0);
    return () => clearTimeout(t);
  }, [loadClaims]);

  const openDetail = async (claim: WarrantyClaimDto) => {
    setSelectedClaim(claim);
    setTechId(claim.technician?.id ? String(claim.technician.id) : "");
    try {
      const res = await api.get<ClaimAttachmentDto[]>(`/claims/${claim.id}/attachments`);
      setAttachments(extractArray<ClaimAttachmentDto>(res));
    } catch {
      setAttachments([]);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicleId) return;
    setSaving(true);
    setError(null);
    try {
      const laborCost = Number(form.laborCost || 0);
      const partsCost = Number(form.partsCost || 0);
      await api.post(`/sc/claims?vehicleId=${form.vehicleId}`, {
        failureDescription: form.failureDescription,
        diagnosisNotes: form.diagnosisNotes,
        mileageAtClaim: Number(form.mileageAtClaim || 0),
        serviceCenter: form.serviceCenter,
        laborCost,
        partsCost,
        totalCost: laborCost + partsCost,
      });
      setCreateOpen(false);
      setForm({ ...form, failureDescription: "", diagnosisNotes: "" });
      await loadClaims();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo yêu cầu bảo hành.");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id: number, action: "submit" | "approve" | "reject" | "complete") => {
    setActionId(id);
    setError(null);
    try {
      if (action === "submit") await api.post(`/sc/claims/${id}/submit`);
      else if (action === "approve") await api.post(`/evm/claims/${id}/approve`);
      else if (action === "complete") await api.post(`/sc/claims/${id}/complete`);
      else {
        setRejectTargetId(id);
        setActionId(null);
        return;
      }
      await loadClaims();
      if (selectedClaim?.id === id) setSelectedClaim(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thao tác thất bại.");
    } finally {
      setActionId(null);
    }
  };

  const confirmReject = async (reason: string) => {
    if (rejectTargetId == null) return;
    const id = rejectTargetId;
    setActionId(id);
    setError(null);
    try {
      await api.post(`/evm/claims/${id}/reject?rejectionReason=${encodeURIComponent(reason)}`);
      setRejectTargetId(null);
      await loadClaims();
      if (selectedClaim?.id === id) setSelectedClaim(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Từ chối yêu cầu thất bại.");
    } finally {
      setActionId(null);
    }
  };

  const handleAssignTech = async () => {
    if (!selectedClaim || !techId) return;
    setError(null);
    try {
      await api.post(`/sc/claims/${selectedClaim.id}/assign?technicianId=${techId}`);
      await loadClaims();
      setSelectedClaim(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Phân công kỹ thuật viên thất bại.");
    }
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedClaim) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("attachmentType", "DIAGNOSTIC_REPORT");
      fd.append("description", file.name);
      await api.post(`/claims/${selectedClaim.id}/attachments`, fd);
      const res = await api.get<ClaimAttachmentDto[]>(`/claims/${selectedClaim.id}/attachments`);
      setAttachments(extractArray<ClaimAttachmentDto>(res));
      await loadClaims();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải tệp đính kèm thất bại.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDownloadAttachment = async (att: ClaimAttachmentDto) => {
    const token = getAccessToken();
    const res = await fetch(`${API_BASE_URL}/attachments/${att.id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = att.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAttachment = async (attId: number) => {
    if (!selectedClaim) return;
    try {
      await api.delete(`/attachments/${attId}`);
      setAttachments((prev) => prev.filter((a) => a.id !== attId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xóa tệp thất bại.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Quản lý Yêu cầu Bảo hành" : "Warranty Claims Management"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Tạo hồ sơ, đính kèm chẩn đoán, phân công KTV và xét duyệt." : "Create claims, attach diagnostics, assign technicians, and review."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadClaims()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
          {canCreateOrAssign && (
            <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer">
              <Plus className="w-4 h-4" /> {lang === "vi" ? "Tạo claim" : "New Claim"}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              statusFilter === s
                ? "bg-sky-50 text-sky-700 border-sky-300 dark:bg-[#38bdf8]/15 dark:text-[#38bdf8] dark:border-[#38bdf8]/40"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-[#262626] dark:text-slate-300 dark:border-[#333333]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadClaims()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[820px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã claim" : "Claim #"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Xe / VIN" : "Vehicle / VIN"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trung tâm" : "Center"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mô tả lỗi" : "Issue"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Chi phí (VNĐ)" : "Cost"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {claims.length === 0 ? (
                  <tr><td colSpan={7} className="py-10 text-center text-slate-600 dark:text-slate-400">{lang === "vi" ? "Không có hồ sơ bảo hành nào." : "No warranty claims found."}</td></tr>
                ) : (
                  claims.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        <button type="button" onClick={() => void openDetail(c)} className="hover:underline text-[#1464f4] dark:text-[#38bdf8] cursor-pointer">
                          {c.claimNumber || `#${c.id}`}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{c.vehicle?.model || "VinFast"}</div>
                        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">{c.vehicle?.vin || "—"}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">{c.serviceCenter || "—"}</td>
                      <td className="py-3 px-4 max-w-[200px] truncate text-slate-600 dark:text-slate-400">{c.failureDescription || "—"}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">{c.totalCost != null ? formatVND(c.totalCost, lang) : "—"}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${badgeClass(c.status)}`}>{c.status}</span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button type="button" onClick={() => void openDetail(c)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#3a3a3a] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer">
                          <Paperclip className="w-3 h-3" /> {c.attachmentCount ?? 0}
                        </button>
                        {c.status === "DRAFT" && (
                          <button type="button" disabled={actionId === c.id} onClick={() => void handleAction(c.id, "submit")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-700 text-white font-semibold hover:bg-sky-600 cursor-pointer"><Send className="w-3 h-3" /> {lang === "vi" ? "Gửi" : "Submit"}</button>
                        )}
                        {canReview && (c.status === "SUBMITTED" || c.status === "UNDER_REVIEW") && (
                          <>
                            <button type="button" disabled={actionId === c.id} onClick={() => void handleAction(c.id, "approve")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-600 cursor-pointer"><CheckCircle2 className="w-3 h-3" /> {lang === "vi" ? "Duyệt" : "Approve"}</button>
                            <button type="button" disabled={actionId === c.id} onClick={() => void handleAction(c.id, "reject")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-700 text-white font-semibold hover:bg-rose-600 cursor-pointer"><XCircle className="w-3 h-3" /> {lang === "vi" ? "Từ chối" : "Reject"}</button>
                          </>
                        )}
                        {(c.status === "APPROVED" || c.status === "IN_PROGRESS") && (
                          <button type="button" disabled={actionId === c.id} onClick={() => void handleAction(c.id, "complete")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-700 text-white font-semibold hover:bg-indigo-600 cursor-pointer"><Wrench className="w-3 h-3" /> {lang === "vi" ? "Hoàn tất" : "Complete"}</button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Claim Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-lg bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tạo yêu cầu bảo hành mới" : "Create Warranty Claim"}</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                <option value="">-- {lang === "vi" ? "Chọn xe cần bảo hành" : "Select vehicle"} --</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.modelName || v.model} ({v.vin})</option>)}
              </select>
              <textarea required rows={3} placeholder={lang === "vi" ? "Mô tả hiện tượng lỗi..." : "Failure description..."} value={form.failureDescription} onChange={(e) => setForm({ ...form, failureDescription: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Ghi chú chẩn đoán (tùy chọn)" : "Diagnosis notes (optional)"} value={form.diagnosisNotes} onChange={(e) => setForm({ ...form, diagnosisNotes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Km" value={form.mileageAtClaim} onChange={(e) => setForm({ ...form, mileageAtClaim: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input placeholder={lang === "vi" ? "Trung tâm DV" : "Service center"} value={form.serviceCenter} onChange={(e) => setForm({ ...form, serviceCenter: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input type="number" placeholder={lang === "vi" ? "Chi phí nhân công (VNĐ)" : "Labor cost (VND)"} value={form.laborCost} onChange={(e) => setForm({ ...form, laborCost: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input type="number" placeholder={lang === "vi" ? "Chi phí linh kiện (VNĐ)" : "Parts cost (VND)"} value={form.partsCost} onChange={(e) => setForm({ ...form, partsCost: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{saving ? "..." : lang === "vi" ? "Tạo hồ sơ" : "Create"}</button>
            </div>
          </form>
        </div>
      )}

      {/* Detail / Attachments / Technician Assignment Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-sky-700 dark:text-[#38bdf8]">{selectedClaim.claimNumber}</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedClaim.vehicle?.model || "VinFast"} — {selectedClaim.vehicle?.vin}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void downloadProtectedPdf(`/reports/claims/${selectedClaim.id}/pdf`, `${selectedClaim.claimNumber || `claim-${selectedClaim.id}`}.pdf`).catch(() => setError(lang === "vi" ? "Không thể tải biên bản PDF." : "Failed to download claim PDF."))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <button type="button" onClick={() => setSelectedClaim(null)} className="text-slate-600 dark:text-slate-400 cursor-pointer" aria-label="Close"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="text-xs space-y-2 p-4 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333]">
              <p className="text-slate-900 dark:text-white"><strong>{lang === "vi" ? "Lỗi:" : "Issue:"}</strong> {selectedClaim.failureDescription}</p>
              {selectedClaim.diagnosisNotes && <p className="text-slate-700 dark:text-slate-300"><strong>{lang === "vi" ? "Chẩn đoán:" : "Diagnosis:"}</strong> {selectedClaim.diagnosisNotes}</p>}
              <p className="text-slate-700 dark:text-slate-300"><strong>{lang === "vi" ? "KTV phụ trách:" : "Technician:"}</strong> {selectedClaim.technician?.fullName || "—"}</p>
            </div>

            {/* Assign Technician */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><UserPlus className="w-4 h-4 text-[#1464f4]" /> {lang === "vi" ? "Phân công Kỹ thuật viên" : "Assign Technician"}</label>
              <div className="flex gap-2">
                {users.length > 0 ? (
                  <select value={techId} onChange={(e) => setTechId(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs text-slate-900 dark:text-white">
                    <option value="">-- {lang === "vi" ? "Chọn kỹ thuật viên" : "Select technician"} --</option>
                    {users.map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.username})</option>)}
                  </select>
                ) : (
                  <input type="number" placeholder="Technician User ID" value={techId} onChange={(e) => setTechId(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs text-slate-900 dark:text-white" />
                )}
                <button type="button" onClick={() => void handleAssignTech()} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">
                  {lang === "vi" ? "Phân công" : "Assign"}
                </button>
              </div>
            </div>

            {/* Attachments */}
            <div className="space-y-3 border-t border-slate-200 dark:border-[#333333] pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Paperclip className="w-4 h-4" /> {lang === "vi" ? "Tệp đính kèm chẩn đoán" : "Diagnostic Attachments"} ({attachments.length})</h4>
                <label className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer">
                  {uploading ? "..." : lang === "vi" ? "+ Tải tệp lên" : "+ Upload"}
                  <input type="file" onChange={handleUploadAttachment} className="hidden" />
                </label>
              </div>
              {attachments.length === 0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có tệp đính kèm nào." : "No attachments yet."}</p>
              ) : (
                <div className="space-y-2">
                  {attachments.map((att) => (
                    <div key={att.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333] text-xs">
                      <span className="truncate font-medium text-slate-900 dark:text-white">{att.fileName}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => void handleDownloadAttachment(att)} className="p-1.5 rounded-lg text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"><Download className="w-4 h-4" /></button>
                        <button type="button" onClick={() => void handleDeleteAttachment(att.id)} className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <PromptModal
        open={rejectTargetId !== null}
        title={lang === "vi" ? "Từ chối yêu cầu bảo hành" : "Reject Warranty Claim"}
        description={lang === "vi" ? "Nhập lý do để lưu vào lịch sử xét duyệt và thông báo cho trung tâm dịch vụ." : "Provide a reason recorded in the review history and sent to the service center."}
        label={lang === "vi" ? "Lý do từ chối" : "Rejection reason"}
        placeholder={lang === "vi" ? "Ví dụ: Hết hạn bảo hành hoặc hư hỏng do tác động ngoài..." : "e.g., Out of warranty or external impact..."}
        confirmLabel={lang === "vi" ? "Từ chối hồ sơ" : "Reject Claim"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        requiredMessage={lang === "vi" ? "Vui lòng nhập lý do từ chối." : "Rejection reason is required."}
        destructive
        multiline
        loading={rejectTargetId !== null && actionId === rejectTargetId}
        onSubmit={(reason) => void confirmReject(reason)}
        onCancel={() => setRejectTargetId(null)}
      />
    </div>
  );
}
