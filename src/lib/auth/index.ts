export {
  auth,
  handlers,
  signIn,
  signOut,
} from "./auth";

export {
  currentUser,
  getAuthenticatedSessionOrNull,
  getRequestMeta,
  requireRole,
  requireVerifiedUser,
} from "./guards";

export {
  issueTrustedDeviceCookie,
  isCurrentDeviceTrusted,
  parseDeviceLabel,
  recordAndNotifyLoginAlert,
  TRUSTED_DEVICE_COOKIE,
  TRUSTED_DEVICE_MAX_AGE_SECONDS,
} from "./device";
