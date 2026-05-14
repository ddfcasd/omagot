const Router = require("express");
const router = Router();
const premiumController = require("../controllers/premium.controller");
const { verifyIdToken } = require("../middlewares/verifyToken");

// User/app tạo yêu cầu Premium bằng tài khoản đang đăng nhập
router.post("/premium-requests", verifyIdToken, premiumController.createPremiumRequest);

// Web ngoài cho user tự nhập user/email/phone để yêu cầu Premium
router.post("/premium-requests/public", premiumController.createPublicPremiumRequest);

// Admin dashboard
router.get("/admin/premium-requests", premiumController.listPremiumRequests);
router.post("/admin/premium-requests/:id/approve", premiumController.approvePremiumRequest);
router.post("/admin/premium-requests/:id/reject", premiumController.rejectPremiumRequest);

// Kiểm tra trạng thái Premium theo userId/email/phone
router.get("/premium-status/:identifier", premiumController.getPremiumStatus);

module.exports = router;
