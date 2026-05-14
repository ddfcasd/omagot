const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const DATA_DIR = path.join(__dirname, "..", "data");
const REQUESTS_FILE = path.join(DATA_DIR, "premium-requests.json");
const PREMIUM_USERS_FILE = path.join(DATA_DIR, "premium-users.json");

function ensureFile(filePath, fallback) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), "utf-8");
  }
}

function readJson(filePath, fallback) {
  ensureFile(filePath, fallback);
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (error) {
    return fallback;
  }
}

function writeJson(filePath, data) {
  ensureFile(filePath, Array.isArray(data) ? [] : {});
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function listRequests() {
  return readJson(REQUESTS_FILE, []);
}

function listPremiumUsers() {
  return readJson(PREMIUM_USERS_FILE, []);
}

function createRequest(payload) {
  const requests = listRequests();
  const now = new Date().toISOString();

  const request = {
    id: randomUUID(),
    status: "pending",
    source: payload.source || "app",
    userId: payload.userId || null,
    userIdentifier: payload.userIdentifier || payload.userId || null,
    userEmail: payload.userEmail || null,
    userPhone: payload.userPhone || null,
    displayName: payload.displayName || null,
    planId: payload.planId || null,
    price: Number(payload.price || 0),
    coupon: payload.coupon || "",
    note: payload.note || "",
    createdAt: now,
    updatedAt: now,
    approvedAt: null,
    rejectedAt: null,
    adminNote: "",
    expiresAt: null,
  };

  requests.unshift(request);
  writeJson(REQUESTS_FILE, requests);
  return request;
}

function updateRequestStatus(id, status, options = {}) {
  const requests = listRequests();
  const index = requests.findIndex((item) => item.id === id);

  if (index === -1) {
    const error = new Error("Không tìm thấy yêu cầu Premium");
    error.statusCode = 404;
    throw error;
  }

  const now = new Date().toISOString();
  const request = requests[index];

  request.status = status;
  request.updatedAt = now;
  request.adminNote = options.adminNote || request.adminNote || "";

  if (status === "approved") {
    request.approvedAt = now;
    request.rejectedAt = null;
    request.expiresAt = options.expiresAt || buildExpiresAt(options.durationDays || 30);

    upsertPremiumUser({
      userId: request.userId,
      userIdentifier: request.userIdentifier,
      userEmail: request.userEmail,
      userPhone: request.userPhone,
      displayName: request.displayName,
      planId: request.planId,
      requestId: request.id,
      expiresAt: request.expiresAt,
      approvedAt: request.approvedAt,
    });
  }

  if (status === "rejected") {
    request.rejectedAt = now;
    request.approvedAt = null;
  }

  requests[index] = request;
  writeJson(REQUESTS_FILE, requests);
  return request;
}

function buildExpiresAt(durationDays) {
  const date = new Date();
  date.setDate(date.getDate() + Number(durationDays || 30));
  return date.toISOString();
}

function upsertPremiumUser(payload) {
  const users = listPremiumUsers();
  const userKey = payload.userId || payload.userIdentifier || payload.userEmail || payload.userPhone;
  const index = users.findIndex((item) => {
    const itemKey = item.userId || item.userIdentifier || item.userEmail || item.userPhone;
    return itemKey && itemKey === userKey;
  });

  const record = {
    id: userKey || randomUUID(),
    userId: payload.userId || null,
    userIdentifier: payload.userIdentifier || null,
    userEmail: payload.userEmail || null,
    userPhone: payload.userPhone || null,
    displayName: payload.displayName || null,
    planId: payload.planId || "premium",
    requestId: payload.requestId,
    isPremium: true,
    approvedAt: payload.approvedAt,
    expiresAt: payload.expiresAt,
    updatedAt: new Date().toISOString(),
  };

  if (index >= 0) {
    users[index] = { ...users[index], ...record };
  } else {
    users.unshift(record);
  }

  writeJson(PREMIUM_USERS_FILE, users);
  return record;
}

function getPremiumStatus(identifier) {
  const users = listPremiumUsers();
  const user = users.find((item) => {
    return [item.userId, item.userIdentifier, item.userEmail, item.userPhone].filter(Boolean).includes(identifier);
  });

  if (!user) {
    return { isPremium: false, planId: null, expiresAt: null };
  }

  const isExpired = user.expiresAt ? new Date(user.expiresAt).getTime() < Date.now() : false;
  return {
    ...user,
    isPremium: Boolean(user.isPremium && !isExpired),
    isExpired,
  };
}

module.exports = {
  listRequests,
  createRequest,
  updateRequestStatus,
  getPremiumStatus,
  listPremiumUsers,
};
