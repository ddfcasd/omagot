import axios from "axios";
import { CONFIG } from "@/config";

const paymentBaseUrl = CONFIG.api.payment || CONFIG.api.baseUrl;

export const CreatePublicPremiumRequest = async (payload) => {
  const res = await axios.post(`${paymentBaseUrl}/api/premium-requests/public`, payload);
  return res?.data?.data;
};

export const GetPremiumRequestsAdmin = async (adminKey) => {
  const res = await axios.get(`${paymentBaseUrl}/api/admin/premium-requests`, {
    headers: { "x-admin-key": adminKey },
  });
  return res?.data?.data || [];
};

export const ApprovePremiumRequestAdmin = async (requestId, adminKey, payload = {}) => {
  const res = await axios.post(
    `${paymentBaseUrl}/api/admin/premium-requests/${requestId}/approve`,
    payload,
    { headers: { "x-admin-key": adminKey } },
  );
  return res?.data?.data;
};

export const RejectPremiumRequestAdmin = async (requestId, adminKey, payload = {}) => {
  const res = await axios.post(
    `${paymentBaseUrl}/api/admin/premium-requests/${requestId}/reject`,
    payload,
    { headers: { "x-admin-key": adminKey } },
  );
  return res?.data?.data;
};

export const GetPremiumStatus = async (identifier) => {
  const res = await axios.get(`${paymentBaseUrl}/api/premium-status/${encodeURIComponent(identifier)}`);
  return res?.data?.data;
};
