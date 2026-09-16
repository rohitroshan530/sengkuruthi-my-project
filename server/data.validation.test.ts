import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function caller() {
  const ctx: TrpcContext = {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
  return appRouter.createCaller(ctx);
}

describe("persistent data procedure contracts", () => {
  it("rejects unsupported blood groups before database access", async () => {
    await expect(caller().requests.create({
      reference: "SGK-TEST-INVALID",
      bloodGroup: "X+" as never,
      urgency: "Emergency",
      units: 1,
      locality: "Adyar",
      phone: "+91 90000 00000",
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rejects donor registration without consent", async () => {
    await expect(caller().donors.register({
      name: "Test Donor",
      phone: "+91 90000 00001",
      bloodGroup: "O+",
      locality: "Chennai",
      consent: 0 as never,
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
