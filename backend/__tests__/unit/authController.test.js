jest.mock("../../model/UserModel", () => ({
  UserModel: {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  },
}));

jest.mock("bcrypt", () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(),
  verify: jest.fn(),
}));

const { Signup, Login, Logout } = require("../../controllers/authController");
const { UserModel } = require("../../model/UserModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createMockResponse } = require("../helpers/httpMocks");

describe("authController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Signup", () => {
    it("returns 400 when required fields are missing", async () => {
      const req = { body: { email: "", password: "" } };
      const res = createMockResponse();

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Name, email, phone and password are required",
        success: false,
      });
    });

    it("returns 400 when password is too short", async () => {
      const req = {
        body: {
          name: "Rachi",
          email: "rachi@example.com",
          phone: "9999999999",
          password: "123",
        },
      };
      const res = createMockResponse();

      await Signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(UserModel.findOne).not.toHaveBeenCalled();
    });

    it("returns 409 when user already exists", async () => {
      const req = {
        body: {
          name: "Rachi",
          email: "rachi@example.com",
          phone: "9999999999",
          password: "secret123",
        },
      };
      const res = createMockResponse();

      UserModel.findOne.mockResolvedValue({ _id: "existing-user" });

      await Signup(req, res);

      expect(UserModel.findOne).toHaveBeenCalledWith({
        email: "rachi@example.com",
      });
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "User already exists",
        success: false,
      });
    });

    it("creates a user, sets a cookie, and returns 201", async () => {
      const req = {
        body: {
          name: "Rachi",
          email: "rachi@example.com",
          phone: "9999999999",
          password: "secret123",
        },
      };
      const res = createMockResponse();

      UserModel.findOne.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue("salt");
      bcrypt.hash.mockResolvedValue("hashed-password");
      UserModel.create.mockResolvedValue({
        _id: "new-user-id",
        name: "Rachi",
        email: "rachi@example.com",
      });
      jwt.sign.mockReturnValue("signed-token");

      await Signup(req, res);

      expect(UserModel.create).toHaveBeenCalledWith({
        name: "Rachi",
        email: "rachi@example.com",
        password: "hashed-password",
        phone: "9999999999",
      });
      expect(res.cookie).toHaveBeenCalledWith(
        "token",
        "signed-token",
        expect.objectContaining({
          httpOnly: true,
          maxAge: 24 * 60 * 60 * 1000,
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "User registered successfully",
        success: true,
        user: { name: "Rachi", email: "rachi@example.com" },
      });
    });
  });

  describe("Login", () => {
    it("returns 400 when email or password is missing", async () => {
      const req = { body: { email: "", password: "" } };
      const res = createMockResponse();

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "All fields are required",
      });
    });

    it("returns 401 when the user does not exist", async () => {
      const req = {
        body: { email: "rachi@example.com", password: "secret123" },
      };
      const res = createMockResponse();

      UserModel.findOne.mockResolvedValue(null);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Incorrect email or password",
      });
    });

    it("returns 401 when the password is invalid", async () => {
      const req = {
        body: { email: "rachi@example.com", password: "wrongpass" },
      };
      const res = createMockResponse();

      UserModel.findOne.mockResolvedValue({
        _id: "user-id",
        password: "stored-hash",
      });
      bcrypt.compare.mockResolvedValue(false);

      await Login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Incorrect email or password",
      });
    });

    it("sets a cookie and returns 200 on successful login", async () => {
      const req = {
        body: { email: "rachi@example.com", password: "secret123" },
      };
      const res = createMockResponse();

      UserModel.findOne.mockResolvedValue({
        _id: "user-id",
        name: "Rachi",
        email: "rachi@example.com",
        password: "stored-hash",
      });
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue("signed-token");

      await Login(req, res);

      expect(res.cookie).toHaveBeenCalledWith(
        "token",
        "signed-token",
        expect.objectContaining({ httpOnly: true })
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "User logged in successfully",
        success: true,
        user: { name: "Rachi", email: "rachi@example.com" },
      });
    });
  });

  describe("Logout", () => {
    it("clears the auth cookie and returns 200", async () => {
      const req = {};
      const res = createMockResponse();

      await Logout(req, res);

      expect(res.cookie).toHaveBeenCalledWith(
        "token",
        "",
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        })
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
