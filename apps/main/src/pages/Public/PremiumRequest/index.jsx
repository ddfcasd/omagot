import React, { useState } from "react";
import { SonnerInfo } from "@/components/ui/SonnerToast";
import * as services from "@/services";

export default function PremiumRequestPage() {
  const [form, setForm] = useState({
    userIdentifier: "",
    userEmail: "",
    userPhone: "",
    displayName: "",
    planId: "premium",
    note: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.userIdentifier && !form.userEmail && !form.userPhone) {
      alert("Vui lòng nhập userId, email hoặc số điện thoại để admin xác định tài khoản.");
      return;
    }

    try {
      setLoading(true);
      const data = await services.CreatePublicPremiumRequest({
        ...form,
        price: 0,
      });
      setResult(data);
      SonnerInfo("Đã gửi yêu cầu Premium. Vui lòng chờ admin duyệt.");
    } catch (error) {
      console.error("Premium request error:", error);
      alert(error?.response?.data?.message || "Không thể gửi yêu cầu Premium.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-3xl bg-base-200 p-6 shadow-xl">
        <h1 className="text-3xl font-bold text-base-content">Gửi yêu cầu Premium</h1>
        <p className="mt-2 text-base-content/70">
          Nhập thông tin tài khoản của bạn. Admin sẽ kiểm tra và duyệt Premium thủ công.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block font-semibold">User ID / Username</label>
            <input
              className="input input-bordered w-full"
              value={form.userIdentifier}
              onChange={(e) => updateField("userIdentifier", e.target.value)}
              placeholder="Ví dụ: user_123 hoặc username"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Email</label>
            <input
              className="input input-bordered w-full"
              type="email"
              value={form.userEmail}
              onChange={(e) => updateField("userEmail", e.target.value)}
              placeholder="email@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Số điện thoại</label>
            <input
              className="input input-bordered w-full"
              value={form.userPhone}
              onChange={(e) => updateField("userPhone", e.target.value)}
              placeholder="Số điện thoại tài khoản"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Tên hiển thị</label>
            <input
              className="input input-bordered w-full"
              value={form.displayName}
              onChange={(e) => updateField("displayName", e.target.value)}
              placeholder="Tên của bạn"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Gói muốn yêu cầu</label>
            <select
              className="select select-bordered w-full"
              value={form.planId}
              onChange={(e) => updateField("planId", e.target.value)}
            >
              <option value="premium">Premium</option>
              <option value="vip">VIP</option>
              <option value="gold">Gold</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Ghi chú</label>
            <textarea
              className="textarea textarea-bordered w-full"
              value={form.note}
              onChange={(e) => updateField("note", e.target.value)}
              placeholder="Lý do yêu cầu, mã tester, thông tin bổ sung..."
            />
          </div>

          <button className="btn btn-primary w-full rounded-2xl" disabled={loading}>
            {loading ? "Đang gửi..." : "🚀 Gửi yêu cầu Premium"}
          </button>
        </form>

        {result && (
          <div className="mt-6 rounded-2xl border border-success/40 bg-success/10 p-4 text-success-content">
            <p className="font-semibold">Gửi yêu cầu thành công!</p>
            <p className="mt-1 text-sm">Mã yêu cầu: {result.id}</p>
            <p className="text-sm">Trạng thái: {result.status}</p>
          </div>
        )}
      </div>
    </div>
  );
}
