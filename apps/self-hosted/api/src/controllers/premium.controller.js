const premiumRequestService = require("../services/premiumRequest.service");

function checkAdminKey(req, res) {
  const configuredKey = process.env.ADMIN_PREMIUM_KEY || "admin123";
  const adminKey = req.headers["x-admin-key"] || req.body?.adminKey || req.query?.adminKey;

  if (!adminKey || adminKey !== configuredKey) {
    res.status(403).json({ success: false, message: "Admin key không hợp lệ" });
    return false;
  }

  return true;
}

class PremiumController {
  async createPremiumRequest(req, res, next) {
    try {
      const { planId, price, coupon, note } = req.body;
      const user = req.user || {};

      const request = premiumRequestService.createRequest({
        source: "app",
        userId: user.uid || user.localId,
        userIdentifier: user.uid || user.localId || user.email || user.phone,
        userEmail: user.email,
        userPhone: user.phone,
        displayName: user.name,
        planId,
        price,
        coupon,
        note,
      });

      return res.status(201).json({
        success: true,
        message: "Đã gửi yêu cầu Premium. Vui lòng chờ admin duyệt.",
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  async createPublicPremiumRequest(req, res, next) {
    try {
      const { userIdentifier, userEmail, userPhone, displayName, planId, price, coupon, note } = req.body;

      if (!userIdentifier && !userEmail && !userPhone) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập userId, email hoặc số điện thoại.",
        });
      }

      const request = premiumRequestService.createRequest({
        source: "public-web",
        userIdentifier,
        userEmail,
        userPhone,
        displayName,
        planId,
        price,
        coupon,
        note,
      });

      return res.status(201).json({
        success: true,
        message: "Đã gửi yêu cầu Premium. Vui lòng chờ admin duyệt.",
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  async listPremiumRequests(req, res, next) {
    try {
      if (!checkAdminKey(req, res)) return;
      const requests = premiumRequestService.listRequests();
      return res.status(200).json({ success: true, data: requests });
    } catch (error) {
      next(error);
    }
  }

  async approvePremiumRequest(req, res, next) {
    try {
      if (!checkAdminKey(req, res)) return;

      const { id } = req.params;
      const { durationDays, adminNote, expiresAt } = req.body;
      const request = premiumRequestService.updateRequestStatus(id, "approved", {
        durationDays,
        adminNote,
        expiresAt,
      });

      return res.status(200).json({
        success: true,
        message: "Đã duyệt Premium cho user.",
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  async rejectPremiumRequest(req, res, next) {
    try {
      if (!checkAdminKey(req, res)) return;

      const { id } = req.params;
      const { adminNote } = req.body;
      const request = premiumRequestService.updateRequestStatus(id, "rejected", { adminNote });

      return res.status(200).json({
        success: true,
        message: "Đã từ chối yêu cầu Premium.",
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPremiumStatus(req, res, next) {
    try {
      const identifier = req.params.identifier || req.user?.uid || req.user?.localId || req.user?.email || req.user?.phone;
      const status = premiumRequestService.getPremiumStatus(identifier);
      return res.status(200).json({ success: true, data: status });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PremiumController();
