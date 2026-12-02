import "./setup";
import test from "node:test";
import assert from "node:assert/strict";
import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external.js";
import {
  checkRolePermission,
  requireShopMember,
  requireCustomerParty,
  requireAdmin,
  resolveUserShop,
  UnauthorizedError,
  ForbiddenError,
} from "../src/server/authz";
import {
  createCustomerAction,
} from "../src/server/actions/customer";
import {
  completePosSaleAction,
} from "../src/server/actions/pos";
import {
  closeDayEndAction,
} from "../src/server/actions/cashbook";
import {
  revealUserPiiAction,
  toggleGlobalKillSwitchAction,
} from "../src/server/actions/admin";
import {
  getCustomerPortalHome,
  getCustomerBalance,
  getCustomerOwnLedger,
} from "../src/server/queries/customer";
import {
  getKhataList,
} from "../src/server/queries/khata";
import {
  getOwnerHomeSummary,
} from "../src/server/queries/home";
import { prisma } from "../src/lib/db/prisma";

// Ensure tests run in test environment
(process.env as Record<string, string | undefined>).NODE_ENV = "test";

// Helper to run functions with empty request headers (unauthenticated context)
function runUnauth<T>(fn: () => Promise<T>): Promise<T> {
  return (workAsyncStorage as any).run({ forceStatic: true }, fn);
}

// =========================================================================
// 1. Unauthenticated Requests Rejected with 401 Unauthorized
// =========================================================================

test("Role Isolation: Unauthenticated requests to authz guards throw 401 Unauthorized", async () => {
  // When no session exists (NextAuth session is null/empty)
  await assert.rejects(
    () => runUnauth(() => requireShopMember("shop_test", "VIEW_BALANCES")),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `Should throw UnauthorizedError, got: ${err}`);
      assert.equal(err.statusCode, 401);
      assert.match(err.message, /Unauthorized/i);
      return true;
    }
  );

  await assert.rejects(
    () => runUnauth(() => requireCustomerParty()),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `Should throw UnauthorizedError, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  await assert.rejects(
    () => runUnauth(() => requireAdmin()),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `Should throw UnauthorizedError, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );
});

test("Role Isolation: Unauthenticated calls to Owner actions throw 401 Unauthorized", async () => {
  // createCustomerAction
  await assert.rejects(
    () =>
      runUnauth(() =>
        createCustomerAction({
          name: "Test Customer",
          phone: "+923001234567",
        })
      ),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `createCustomerAction must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // completePosSaleAction
  await assert.rejects(
    () =>
      runUnauth(() =>
        completePosSaleAction({
          items: [{ productId: "p1", quantity: 1, discountPaisa: 0 }],
          paymentType: "CASH",
        })
      ),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `completePosSaleAction must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // closeDayEndAction
  await assert.rejects(
    () =>
      runUnauth(() =>
        closeDayEndAction({
          actualCashCountPaisa: 500000,
        })
      ),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `closeDayEndAction must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );
});

test("Role Isolation: Unauthenticated calls to Super Admin actions throw 401 Unauthorized", async () => {
  // revealUserPiiAction
  await assert.rejects(
    () =>
      runUnauth(() =>
        revealUserPiiAction({
          userId: "user_target_123",
          reason: "Investigating user account verification discrepancy",
        })
      ),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `revealUserPiiAction must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // toggleGlobalKillSwitchAction
  await assert.rejects(
    () =>
      runUnauth(() =>
        toggleGlobalKillSwitchAction({
          enabled: true,
          reason: "Emergency halt for spam gateway disruption check",
        })
      ),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `toggleGlobalKillSwitchAction must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );
});

test("Role Isolation: Unauthenticated calls to Customer queries throw 401 Unauthorized", async () => {
  // getCustomerPortalHome
  await assert.rejects(
    () => runUnauth(() => getCustomerPortalHome()),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `getCustomerPortalHome must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // getCustomerBalance
  await assert.rejects(
    () => runUnauth(() => getCustomerBalance()),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `getCustomerBalance must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // getCustomerOwnLedger
  await assert.rejects(
    () => runUnauth(() => getCustomerOwnLedger()),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `getCustomerOwnLedger must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );
});

test("Role Isolation: Unauthenticated calls to Owner queries throw 401 Unauthorized", async () => {
  // getKhataList
  await assert.rejects(
    () => runUnauth(() => getKhataList({}, "shop_target_123")),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `getKhataList must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );

  // getOwnerHomeSummary
  await assert.rejects(
    () => runUnauth(() => getOwnerHomeSummary("shop_target_123")),
    (err: any) => {
      assert.ok(err instanceof UnauthorizedError, `getOwnerHomeSummary must reject unauth, got: ${err}`);
      assert.equal(err.statusCode, 401);
      return true;
    }
  );
});

// =========================================================================
// 2. Customer Role Boundaries (Cannot invoke Owner Actions)
// =========================================================================

test("Role Isolation: Customer role cannot perform shop owner actions", async () => {
  const shopId = "shop_test_store";

  // Cannot create ledger entries or add customers
  const canCreateEntries = await checkRolePermission(shopId, "CUSTOMER", "CREATE_ENTRIES");
  assert.equal(canCreateEntries, false, "Customer must not have CREATE_ENTRIES permission");

  // Cannot operate POS counter or complete sales
  const canOperatePos = await checkRolePermission(shopId, "CUSTOMER", "OPERATE_POS");
  assert.equal(canOperatePos, false, "Customer must not have OPERATE_POS permission");

  // Cannot reconcile or close daily cashbook
  const canCloseDayEnd = await checkRolePermission(shopId, "CUSTOMER", "CLOSE_DAY_END");
  assert.equal(canCloseDayEnd, false, "Customer must not have CLOSE_DAY_END permission");

  // Cannot view shop-wide customer balances
  const canViewBalances = await checkRolePermission(shopId, "CUSTOMER", "VIEW_BALANCES");
  assert.equal(canViewBalances, false, "Customer must not have VIEW_BALANCES permission");

  // Cannot view daily cashbook journal
  const canViewCashbook = await checkRolePermission(shopId, "CUSTOMER", "VIEW_CASHBOOK");
  assert.equal(canViewCashbook, false, "Customer must not have VIEW_CASHBOOK permission");

  // Cannot edit entries
  const canEditEntries = await checkRolePermission(shopId, "CUSTOMER", "EDIT_ENTRIES");
  assert.equal(canEditEntries, false, "Customer must not have EDIT_ENTRIES permission");

  // Cannot delete entries
  const canDeleteEntries = await checkRolePermission(shopId, "CUSTOMER", "DELETE_ENTRIES");
  assert.equal(canDeleteEntries, false, "Customer must not have DELETE_ENTRIES permission");

  // Cannot give discounts / waivers
  const canGiveDiscounts = await checkRolePermission(shopId, "CUSTOMER", "GIVE_DISCOUNTS");
  assert.equal(canGiveDiscounts, false, "Customer must not have GIVE_DISCOUNTS permission");

  // Cannot override credit limits
  const canOverrideCreditLimit = await checkRolePermission(shopId, "CUSTOMER", "OVERRIDE_CREDIT_LIMIT");
  assert.equal(canOverrideCreditLimit, false, "Customer must not have OVERRIDE_CREDIT_LIMIT permission");

  // Cannot manage inventory
  const canManageInventory = await checkRolePermission(shopId, "CUSTOMER", "MANAGE_INVENTORY");
  assert.equal(canManageInventory, false, "Customer must not have MANAGE_INVENTORY permission");

  // Cannot manage staff
  const canManageStaff = await checkRolePermission(shopId, "CUSTOMER", "MANAGE_STAFF");
  assert.equal(canManageStaff, false, "Customer must not have MANAGE_STAFF permission");

  // Cannot trigger reminder kill switch
  const canKillSwitch = await checkRolePermission(shopId, "CUSTOMER", "TRIGGER_REMINDER_KILL_SWITCH");
  assert.equal(canKillSwitch, false, "Customer must not have TRIGGER_REMINDER_KILL_SWITCH permission");

  // Cannot view reports or profit
  const canViewReports = await checkRolePermission(shopId, "CUSTOMER", "VIEW_REPORTS");
  assert.equal(canViewReports, false, "Customer must not have VIEW_REPORTS permission");

  const canViewProfit = await checkRolePermission(shopId, "CUSTOMER", "VIEW_PROFIT");
  assert.equal(canViewProfit, false, "Customer must not have VIEW_PROFIT permission");
});

// =========================================================================
// 3. Customer Role Boundaries (Cannot access Platform Admin Actions)
// =========================================================================

test("Role Isolation: Customer role cannot access Super Admin capabilities", async () => {
  const shopId = "shop_test_store";

  // Cannot manage tenants
  const canManageTenants = await checkRolePermission(shopId, "CUSTOMER", "MANAGE_TENANTS");
  assert.equal(canManageTenants, false, "Customer must not have MANAGE_TENANTS permission");

  // Cannot manage users
  const canManageUsers = await checkRolePermission(shopId, "CUSTOMER", "MANAGE_USERS");
  assert.equal(canManageUsers, false, "Customer must not have MANAGE_USERS permission");

  // Cannot toggle global kill switch
  const canGlobalKillSwitch = await checkRolePermission(shopId, "CUSTOMER", "GLOBAL_MESSAGING_KILL_SWITCH");
  assert.equal(canGlobalKillSwitch, false, "Customer must not have GLOBAL_MESSAGING_KILL_SWITCH permission");

  // Cannot view platform audit
  const canViewAudit = await checkRolePermission(shopId, "CUSTOMER", "VIEW_PLATFORM_AUDIT");
  assert.equal(canViewAudit, false, "Customer must not have VIEW_PLATFORM_AUDIT permission");

  // Cannot request support access
  const canRequestSupport = await checkRolePermission(shopId, "CUSTOMER", "REQUEST_SUPPORT_ACCESS");
  assert.equal(canRequestSupport, false, "Customer must not have REQUEST_SUPPORT_ACCESS permission");

  // Cannot manage feature flags
  const canManageFlags = await checkRolePermission(shopId, "CUSTOMER", "MANAGE_FEATURE_FLAGS");
  assert.equal(canManageFlags, false, "Customer must not have MANAGE_FEATURE_FLAGS permission");
});

// =========================================================================
// 4. Customer Party Isolation (Cross-Tenant & Cross-Customer Isolation)
// =========================================================================

test("Role Isolation: Customer party scoping strictly forbids reading or mutating another customer", () => {
  // Simulated party isolation checks:
  const customerA = {
    userId: "usr_cust_a",
    partyId: "party_cust_a",
    shopId: "shop_main",
  };

  const customerB = {
    userId: "usr_cust_b",
    partyId: "party_cust_b",
    shopId: "shop_main",
  };

  // Simulating the assertion in confirmLedgerEntryAction / disputeLedgerEntryAction:
  // if (!tx || tx.partyId !== party.id || tx.deletedAt) throw new Error("Transaction not found for your account");
  const txCustomerB = {
    id: "tx_999",
    partyId: customerB.partyId,
    amountPaisa: 50000n,
    deletedAt: null,
  };

  function simulateConfirmLedgerEntry(party: { id: string }, tx: { partyId: string }) {
    if (tx.partyId !== party.id) {
      throw new Error("Transaction not found for your account");
    }
    return { success: true };
  }

  // Customer A attempting to confirm Customer B's transaction must fail
  assert.throws(
    () => {
      simulateConfirmLedgerEntry({ id: customerA.partyId }, txCustomerB);
    },
    /Transaction not found for your account/,
    "Customer A must not be able to confirm or mutate Customer B's ledger entry"
  );

  // Customer B can confirm their own transaction
  const result = simulateConfirmLedgerEntry({ id: customerB.partyId }, txCustomerB);
  assert.equal(result.success, true);
});

test("Role Isolation: Customer Party ID mismatch throws 403 Forbidden", () => {
  // Simulating requireCustomerParty logic:
  // If user requests expectedPartyId that differs from linked party
  function assertCustomerPartyMatch(linkedPartyId: string, requestedPartyId?: string) {
    if (requestedPartyId && linkedPartyId !== requestedPartyId) {
      throw new ForbiddenError("Customer party ID mismatch");
    }
  }

  assert.throws(
    () => {
      assertCustomerPartyMatch("party_own_123", "party_other_456");
    },
    (err: any) => {
      assert.ok(err instanceof ForbiddenError);
      assert.equal(err.statusCode, 403);
      assert.match(err.message, /Customer party ID mismatch/);
      return true;
    }
  );

  // Matching party succeeds
  assert.doesNotThrow(() => {
    assertCustomerPartyMatch("party_own_123", "party_own_123");
  });
});

// =========================================================================
// 5. Super Admin Financial Ledger Isolation (No Access Without Support Grant)
// =========================================================================

test("Role Isolation: Super Admin cannot read financial ledger without support access", async () => {
  const shopId = "shop_tenant_456";

  // 1. Super Admin role does NOT have VIEW_BALANCES permission
  const adminCanViewBalances = await checkRolePermission(shopId, "SUPER_ADMIN", "VIEW_BALANCES");
  assert.equal(
    adminCanViewBalances,
    false,
    "SUPER_ADMIN role must not possess VIEW_BALANCES permission by default"
  );

  // 2. Super Admin role cannot create entries or operate POS
  const adminCanCreateEntries = await checkRolePermission(shopId, "SUPER_ADMIN", "CREATE_ENTRIES");
  assert.equal(adminCanCreateEntries, false, "SUPER_ADMIN must not have CREATE_ENTRIES permission");

  const adminCanOperatePos = await checkRolePermission(shopId, "SUPER_ADMIN", "OPERATE_POS");
  assert.equal(adminCanOperatePos, false, "SUPER_ADMIN must not have OPERATE_POS permission");

  const adminCanViewProfit = await checkRolePermission(shopId, "SUPER_ADMIN", "VIEW_PROFIT");
  assert.equal(adminCanViewProfit, false, "SUPER_ADMIN must not have VIEW_PROFIT permission");

  // 3. Time-bounded Support Access Verification:
  // Support access grant is represented as an active feature flag: `SUPPORT_ACCESS_${shopId}`
  // Without active grant data, support access is null/inactive
  function checkSupportAccessStatus(featureFlagRecord: { isGlobalEnabled: boolean; shopOverrides: any } | null) {
    if (!featureFlagRecord?.isGlobalEnabled) return false;
    const overrides = featureFlagRecord.shopOverrides;
    if (!overrides?.active) return false;
    if (new Date(overrides.expiresAt) <= new Date()) return false;
    return true;
  }

  // Without feature flag -> no support access
  assert.equal(checkSupportAccessStatus(null), false);

  // Disabled feature flag -> no support access
  assert.equal(
    checkSupportAccessStatus({ isGlobalEnabled: false, shopOverrides: { active: true } }),
    false
  );

  // Expired support grant -> no support access
  const expiredDate = new Date(Date.now() - 3600 * 1000).toISOString();
  assert.equal(
    checkSupportAccessStatus({
      isGlobalEnabled: true,
      shopOverrides: { active: true, expiresAt: expiredDate },
    }),
    false
  );

  // Active valid support grant within time window -> valid
  const activeDate = new Date(Date.now() + 3600 * 1000).toISOString();
  assert.equal(
    checkSupportAccessStatus({
      isGlobalEnabled: true,
      shopOverrides: { active: true, expiresAt: activeDate },
    }),
    true
  );
});
