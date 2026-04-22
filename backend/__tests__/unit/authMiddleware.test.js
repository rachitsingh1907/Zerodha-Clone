jest.mock("../../model/UserModel", () => ({
  UserModel: {
    findById: jest.fn(),
  },
}));

jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

const { userVerification } = require("../../middlewares/authMiddleware");
const { UserModel } = require("../../model/UserModel");
const jwt = require("jsonwebtoken");
const { createMockResponse } = require("../helpers/httpMocks");

describe("authMiddleware.userVerification", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when no token is provided", async () => {
    const req = { cookies: {} };
    const res = createMockResponse();
    const next = jest.fn();

    await userVerification(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      status: false,
      message: "No token, authorization denied",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 when the token is invalid", async () => {
    const req = { cookies: { token: "bad-token" } };
    const res = createMockResponse();
    const next = jest.fn();

    jwt.verify.mockImplementation(() => {
      throw new Error("Invalid token");
    });

    await userVerification(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      status: false,
      message: "Token is not valid",
    });
  });

  it("returns 401 when the user is not found", async () => {
    const req = { cookies: { token: "good-token" } };
    const res = createMockResponse();
    const next = jest.fn();

    jwt.verify.mockReturnValue({ id: "user-id" });
    UserModel.findById.mockResolvedValue(null);

    await userVerification(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      status: false,
      message: "User not found",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches the user to the request and calls next", async () => {
    const user = { _id: "user-id", name: "Rachi" };
    const req = { cookies: { token: "good-token" } };
    const res = createMockResponse();
    const next = jest.fn();

    jwt.verify.mockReturnValue({ id: "user-id" });
    UserModel.findById.mockResolvedValue(user);

    await userVerification(req, res, next);

    expect(req.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
