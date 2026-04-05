import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { User, ProfileType } from "../src/models/Users";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

describe("Auth Endpoints", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/signup/", () => {
    it("should return 409 if user already exists", async () => {
      const findOneSpy = vi.spyOn(User, "findOne");

      findOneSpy.mockResolvedValue({ email: "test@example.com" } as any);

      const res = await request(app).post("/api/signup/").send({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toContain("already exists");
      expect(findOneSpy).toHaveBeenCalledTimes(1);
    });

    it("should create a new user and return 201", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);
      const createSpy = vi.spyOn(User, "create").mockResolvedValue({
        email: "new@example.com",
        profileType: ProfileType.Student,
      } as any);

      const res = await request(app).post("/api/signup/").send({
        name: "New User",
        email: "new@example.com",
        password: "password123",
        profileType: ProfileType.Student,
      });

      expect(res.status).toBe(201);
      expect(res.body.email).toBe("new@example.com");
      expect(createSpy).toHaveBeenCalled();
    });

    it("should return 400 if Sequelize validation fails", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);

      const validationError = new Error("Validation Error");
      validationError.name = "SequelizeValidationError";
      (validationError as any).errors = [
        { message: "Please enter a valid email address." },
      ];

      vi.spyOn(User, "create").mockRejectedValue(validationError);

      const res = await request(app).post("/api/signup/").send({
        name: "Test User",
        email: "invalid-email",
        password: "password123",
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Please provide a valid email address");
    });
  });

  describe("POST /api/signin/", () => {
    it("should return 200 for valid credentials", async () => {
      const realHash = await bcrypt.hash("password123", 10);

      const mockUser = {
        email: "test@example.com",
        passwordHash: realHash,
        profileType: ProfileType.Working,
        update: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(User, "findOne").mockResolvedValue(mockUser as any);

      const res = await request(app)
        .post("/api/signin/")
        .send({ email: "test@example.com", password: "password123" });

      expect(res.status).toBe(200);

      expect(mockUser.update).toHaveBeenCalledWith(
        expect.objectContaining({
          refreshToken: expect.any(String),
        }),
      );

      const cookieHeader = res.header["set-cookie"];
      const cookies = Array.isArray(cookieHeader)
        ? cookieHeader
        : [cookieHeader];

      const hasAccessToken = cookies.some((c: string) => c.includes("token="));
      const hasRefreshToken = cookies.some((c: string) =>
        c.includes("refresh_token="),
      );

      expect(hasAccessToken).toBe(true);
      expect(hasRefreshToken).toBe(true);
    });

    it("should return 401 if account does not exist", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);

      const res = await request(app)
        .post("/api/signin/")
        .send({ email: "nonexistent@example.com", password: "password123" });

      expect(res.status).toBe(401);
      expect(res.body.error).toContain("does not exist");
    });
  });

  describe("GET /api/user", () => {
    it("should return user details if authenticated", async () => {
      const mockToken = jwt.sign(
        { email: "test@example.com", profileType: ProfileType.Student },
        process.env.JWT_SECRET || "default_secret",
      );

      vi.spyOn(User, "findOne").mockResolvedValue({
        fullName: "Test User",
        email: "test@example.com",
        profileType: ProfileType.Student,
      } as any);

      const res = await request(app)
        .get("/api/user")
        .set("Cookie", [`token=${mockToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.username).toBe("Test User");
    });

    it("should return 401 if the token is malformed or invalid", async () => {
      const res = await request(app)
        .get("/api/user")
        .set("Cookie", ["token=not-a-valid-jwt"]);

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/signout/", () => {
    it("should clear the token cookie and return 200", async () => {
      const res = await request(app).get("/api/signout/");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.header["set-cookie"][0]).toContain("token=;");
      expect(res.header["set-cookie"][0]).toContain("Max-Age=-1");
    });
  });

  describe("PUT /api/user/profile-type", () => {
    const mockToken = jwt.sign(
      { email: "test@example.com", profileType: ProfileType.Student },
      process.env.JWT_SECRET || "default_secret",
    );

    it("should update profile type successfully", async () => {
      const mockSave = vi.fn().mockResolvedValue(true);
      vi.spyOn(User, "findOne").mockResolvedValue({
        email: "test@example.com",
        profileType: ProfileType.Student,
        save: mockSave,
      } as any);

      const res = await request(app)
        .put("/api/user/profile-type")
        .set("Cookie", [`token=${mockToken}`])
        .send({ profileType: ProfileType.Working });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.profileType).toBe(ProfileType.Working);
      expect(mockSave).toHaveBeenCalled();
    });

    it("should return 400 for an invalid profile type", async () => {
      const res = await request(app)
        .put("/api/user/profile-type")
        .set("Cookie", [`token=${mockToken}`])
        .send({ profileType: "InvalidType" });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Invalid profile type");
    });

    it("should return 400 if profileType is missing", async () => {
      const res = await request(app)
        .put("/api/user/profile-type")
        .set("Cookie", [`token=${mockToken}`])
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("profileType is required");
    });
  });
});
