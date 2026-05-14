import React, { useEffect, useMemo, useState } from "react";
import * as services from "@/services";
import { SonnerInfo } from "@/components/ui/SonnerToast";

const statusClass = {
  pending: "badge-warning",
  approved: "badge-success",
  rejected: "badge-error",
};

export default function AdminPremiumRequestsPage() {
  const [adminKey, setAdminKey] = useState(() => localStorage.getItem("premiumAdminKey") || "");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [durationDays, setDurationDays] = useState(30);
  const [filter, setFilter] = useState("all");

  const filteredRequests = useMemo(() => {
    if (filter === "all") return requests;
    return requests.filter((item) => item.status === filter);
  }, [requests, filter]);

  const loadRequests = async () => {
    if (!adminKey) {
      alert("Vui lòng nhập Admin Key.");
      return;
    }

    try {
      setLoading(true);
      localStorage.setItem("premiumAdminKey", adminKey);
      const data = await services.GetPremiumRequestsAdmin(adminKey);
      setRequests(data);
    } catch (error) {
      console.error("Load premium requests error:", error);
      alert(error?.response?.data?.message || "Không thể tải danh sách yêu cầu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminKey) loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approveRequest = async (requestId) => {
    try {
      await services.ApprovePremiumRequestAdmin(requestId, adminKey, {
        durationDays: Number(durationDays || 30),
        adminNote: `Duyệt ${durationDays || 30} ngày`,
      });
      SonnerInfo("Đã duyệt Premium cho user.");
      await loadRequests();
    } catch (error) {
      console.error("Approve error:", error);
      alert(error?.response?.data?.message || "Không thể duyệt yêu cầu.");
    }
  };

  const rejectRequest = async (requestId) => {
    const adminNote = window.prompt("Lý do từ chối?", "Không đủ thông tin");
    if (adminNote === null) return;

    try {
      await services.RejectPremiumRequestAdmin(requestId, adminKey, { adminNote });
      SonnerInfo("Đã từ chối yêu cầu Premium.");
      await loadRequests();
    } catch (error) {
      console.error("Reject error:", error);
      alert(error?.response?.data?.message || "Không thể từ chối yêu cầu.");
    }
  };

  return (
    <div className="min-h-screen bg-base-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl bg-base-200 p-6 shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold">Admin duyệt Premium</h1>
              <p className="mt-2 text-base-content/70">
                Quản lý các yêu cầu Premium từ app và web ngoài.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[560px]">
              <input
                className="input input-bordered"
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Admin Key"
              />
              <input
                className="input input-bordered"
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                placeholder="Số ngày Premium"
              />
              <button className="btn btn-primary" onClick={loadRequests} disabled={loading}>
                {loading ? "Đang tải..." : "Tải yêu cầu"}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              ["all", "Tất cả"],
              ["pending", "Chờ duyệt"],
              ["approved", "Đã duyệt"],
              ["rejected", "Từ chối"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={`btn btn-sm ${filter === value ? "btn-primary" : "btn-outline"}`}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-3xl bg-base-200 shadow-xl">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Trạng thái</th>
                <th>User</th>
                <th>Gói</th>
                <th>Giá</th>
                <th>Nguồn</th>
                <th>Ngày tạo</th>
                <th>Hết hạn</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <span className={`badge ${statusClass[request.status] || "badge-ghost"}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>
                    <div className="font-semibold">
                      {request.displayName || request.userIdentifier || request.userId || "Không rõ"}
                    </div>
                    <div className="text-xs opacity-70">{request.userEmail || request.userPhone}</div>
                    <div className="text-xs opacity-50">{request.id}</div>
                  </td>
                  <td>{request.planId || "premium"}</td>
                  <td>{Number(request.price || 0).toLocaleString()}đ</td>
                  <td>{request.source}</td>
                  <td>{new Date(request.createdAt).toLocaleString()}</td>
                  <td>{request.expiresAt ? new Date(request.expiresAt).toLocaleString() : "-"}</td>
                  <td>
                    {request.status === "pending" ? (
                      <div className="flex gap-2">
                        <button className="btn btn-success btn-xs" onClick={() => approveRequest(request.id)}>
                          Duyệt
                        </button>
                        <button className="btn btn-error btn-xs" onClick={() => rejectRequest(request.id)}>
                          Từ chối
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs opacity-60">Đã xử lý</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-10 text-center opacity-70">
                    Chưa có yêu cầu Premium nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
