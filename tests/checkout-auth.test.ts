import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";

const functions = readFileSync(new URL("../src/lib/store.functions.ts", import.meta.url), "utf8");
const orderMigration = readFileSync(
  new URL("../drizzle/migrations/0003_atomic_checkout_stock_reservations.sql", import.meta.url),
  "utf8",
);

describe("checkout requires authenticated order creation", () => {
  for (const action of ["placeOrder", "startCardPayment", "startPaystackPayment"]) {
    test(`${action} verifies the signed-in customer`, () => {
      const start = functions.indexOf(`export const ${action} = createServerFn`);
      expect(start).toBeGreaterThanOrEqual(0);
      const end = functions.indexOf("\nexport const ", start + 1);
      const source = functions.slice(start, end === -1 ? functions.length : end);
      expect(source).toContain(".middleware([requireSupabaseAuth])");
    });
  }

  test("direct database order creation remains service-role-only", () => {
    expect(orderMigration).toContain(
      "REVOKE ALL ON FUNCTION public.create_store_order(jsonb, text, jsonb) FROM PUBLIC, anon, authenticated",
    );
    expect(orderMigration).toContain(
      "GRANT EXECUTE ON FUNCTION public.create_store_order(jsonb, text, jsonb) TO service_role",
    );
  });
});