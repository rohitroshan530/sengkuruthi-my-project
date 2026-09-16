import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const dbMocks = vi.hoisted(() => ({
  createBloodRequest: vi.fn(),
  listBloodRequests: vi.fn(),
  updateBloodRequestStatus: vi.fn(),
  upsertDonor: vi.fn(),
  listBloodStock: vi.fn(),
  createSuccessStory: vi.fn(),
  listApprovedStories: vi.fn(),
}));

vi.mock("./db", () => dbMocks);

const baseContext = (user: TrpcContext["user"] = null): TrpcContext => ({
  user,
  req: { protocol: "https", headers: {} } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
});

const admin = {
  id: 7,
  openId: "admin-user",
  name: "Hospital Admin",
  email: "admin@example.com",
  loginMethod: "manus",
  role: "admin" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

beforeEach(() => {
  vi.clearAllMocks();
  dbMocks.createBloodRequest.mockResolvedValue({ id: 11, reference: "SGK-TEST-001", bloodGroup: "O-", urgency: "Emergency", units: 2, locality: "Adyar", phone: "+91 90000 00000", status: "Pending" });
  dbMocks.listBloodRequests.mockResolvedValue([]);
  dbMocks.updateBloodRequestStatus.mockResolvedValue({ reference: "SGK-TEST-001", status: "Fulfilled" });
  dbMocks.upsertDonor.mockResolvedValue({ id: 4, name: "Test Donor", phone: "+91 90000 00001", bloodGroup: "O+", locality: "Chennai" });
  dbMocks.listBloodStock.mockResolvedValue([]);
  dbMocks.createSuccessStory.mockResolvedValue({ id: 3, reference: "SGK-TEST-001" });
  dbMocks.listApprovedStories.mockResolvedValue([]);
});

describe("public tRPC database procedures", () => {
  it("creates a validated emergency blood request through the persistence helper", async () => {
    const caller = appRouter.createCaller(baseContext());
    const result = await caller.requests.create({
      reference: "SGK-TEST-001",
      bloodGroup: "O-",
      urgency: "Emergency",
      units: 2,
      locality: "Adyar",
      phone: "+91 90000 00000",
    });

    expect(result.reference).toBe("SGK-TEST-001");
    expect(dbMocks.createBloodRequest).toHaveBeenCalledWith(expect.objectContaining({
      reference: "SGK-TEST-001",
      bloodGroup: "O-",
      units: 2,
      locality: "Adyar",
    }));
  });

  it("registers a donor only after explicit consent", async () => {
    const caller = appRouter.createCaller(baseContext());
    await caller.donors.register({
      name: "Test Donor",
      phone: "+91 90000 00001",
      bloodGroup: "O+",
      locality: "Chennai",
      consent: 1,
    });

    expect(dbMocks.upsertDonor).toHaveBeenCalledWith(expect.objectContaining({ consent: 1, bloodGroup: "O+" }));
  });
});

describe("admin tRPC database procedures", () => {
  it("rejects request listing for anonymous users", async () => {
    const caller = appRouter.createCaller(baseContext());
    await expect(caller.requests.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(dbMocks.listBloodRequests).not.toHaveBeenCalled();
  });

  it("allows an admin to list and update request status", async () => {
    const caller = appRouter.createCaller(baseContext(admin));
    await caller.requests.list();
    const updated = await caller.requests.updateStatus({ reference: "SGK-TEST-001", status: "Fulfilled" });

    expect(dbMocks.listBloodRequests).toHaveBeenCalledOnce();
    expect(dbMocks.updateBloodRequestStatus).toHaveBeenCalledWith("SGK-TEST-001", "Fulfilled");
    expect(updated.status).toBe("Fulfilled");
  });
});
