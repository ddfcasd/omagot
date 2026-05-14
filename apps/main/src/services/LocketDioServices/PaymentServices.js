import axios from "axios";
import api from "@/libs/axios";
import { CONFIG } from "@/config";

export const CreateNewOrder = async (planId, price, coupon) => {
  try {
    const res = await api.post(`${CONFIG.api.payment}/api/orders`, {
      planId,
      price,
      coupon,
    });

    const orderData = res?.data?.data;
    return orderData;
  } catch (err) {
    console.warn("❌ React Failed", err);
  }
};

export const CreatePremiumRequest = async (
  planId,
  price,
  coupon,
) => {
  try {
    const res = await api.post(
      `${CONFIG.api.payment}/api/premium-requests`,
      {
        planId,
        price,
        coupon,
      }
    );

    const requestData = res?.data?.data;
    return requestData;
  } catch (err) {
    console.warn("❌ Premium Request Failed", err);
  }
};

export const GetInfoOrder = async (orderId) => {
  try {
    const res = await axios.post(`${CONFIG.api.payment}/api/od`, {
      id: orderId,
    });

    const orderData = res?.data?.data;
    return orderData;
  } catch (err) {
    console.warn("❌ React Failed", err);
  }
};

export const CancelToOrder = async (orderId) => {
  try {
    const res = await axios.post(
      `${CONFIG.api.payment}/api/orders/cancel`,
      {
        orderId,
      }
    );

    const orderData = res?.data?.data;
    return orderData;
  } catch (err) {
    console.warn("❌ React Failed", err);
  }
};