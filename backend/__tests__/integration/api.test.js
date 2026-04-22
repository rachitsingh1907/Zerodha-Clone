jest.mock("../../model/UserModel", () => ({
  UserModel: {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  },
}));

jest.mock("../../model/HoldingsModel", () => ({
  HoldingsModel: {
    find: jest.fn(),
  },
}));

jest.mock("../../model/PositionsModel", () => ({
  PositionsModel: {
    find: jest.fn(),
  },
}));

jest.mock("../../model/OrdersModel", () => {
  const save = jest.fn();

  const OrdersModel = jest.fn().mockImplementation((payload) => ({
    ...payload,
    save,
  }));

  OrdersModel.find = jest.fn();
  OrdersModel.__save = save;

  return { OrdersModel };
});

jest.mock("bcrypt", () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(),
  verify: jest.fn(),
}));

const request = require("supertest");
const app = require("../../app");
const { UserModel } = require("../../model/UserModel");
const { HoldingsModel } = require("../../model/HoldingsModel");
const { PositionsModel } = require("../../model/PositionsModel");
const { OrdersModel } = require("../../model/OrdersModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

describe("API integration tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /signup", () => {
    it("returns 400 for invalid signup payload", async () => {
      const response = await request(app).post("/signup").send({
        name: "Rachi",
        email: "rachi@example.com",
        phone: "9999999999",
        password: "123",
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    });

    it("returns 201 for successful signup", async () => {
      UserModel.findOne.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue("salt");
      bcrypt.hash.mockResolvedValue("hashed");
      UserModel.create.mockResolvedValue({
        _id: "user-id",
        name: "Rachi",
        email: "rachi@example.com",
      });
      jwt.sign.mockReturnValue("signed-token");

      const response = await request(app).post("/signup").send({
        name: "Rachi",
        email: "rachi@example.com",
        phone: "9999999999",
        password: "secret123",
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.headers["set-cookie"][0]).toContain("token=signed-token");
    });
  });

  describe("POST /login", () => {
    it("returns 401 for invalid credentials", async () => {
      UserModel.findOne.mockResolvedValue(null);

      const response = await request(app).post("/login").send({
        email: "rachi@example.com",
        password: "wrongpass",
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        message: "Incorrect email or password",
      });
    });

    it("returns 200 for valid credentials", async () => {
      UserModel.findOne.mockResolvedValue({
        _id: "user-id",
        name: "Rachi",
        email: "rachi@example.com",
        password: "stored-hash",
      });
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue("signed-token");

      const response = await request(app).post("/login").send({
        email: "rachi@example.com",
        password: "secret123",
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.headers["set-cookie"][0]).toContain("token=signed-token");
    });
  });

  describe("GET collection APIs", () => {
    it("returns holdings with 200", async () => {
      HoldingsModel.find.mockResolvedValue([{ name: "INFY" }]);

      const response = await request(app).get("/allHoldings");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ name: "INFY" }]);
    });

    it("returns positions with 200", async () => {
      PositionsModel.find.mockResolvedValue([{ name: "TCS" }]);

      const response = await request(app).get("/allPositions");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ name: "TCS" }]);
    });

    it("returns orders with 200", async () => {
      OrdersModel.find.mockResolvedValue([{ name: "RELIANCE" }]);

      const response = await request(app).get("/allOrders");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ name: "RELIANCE" }]);
    });
  });

  describe("POST /newOrder", () => {
    it("returns 401 when no token is provided", async () => {
      const response = await request(app).post("/newOrder").send({
        name: "INFY",
        qty: 1,
        price: 1500,
        mode: "BUY",
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: false,
        message: "No token, authorization denied",
      });
    });

    it("returns 400 for an invalid order payload", async () => {
      jwt.verify.mockReturnValue({ id: "user-id" });
      UserModel.findById.mockResolvedValue({ _id: "user-id", name: "Rachi" });

      const response = await request(app)
        .post("/newOrder")
        .set("Cookie", ["token=valid-token"])
        .send({
          name: "INFY",
          qty: 0,
          price: 1500,
          mode: "BUY",
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Name, qty, price and mode are required",
      });
    });

    it("returns 201 for a successful authorized order", async () => {
      jwt.verify.mockReturnValue({ id: "user-id" });
      UserModel.findById.mockResolvedValue({ _id: "user-id", name: "Rachi" });
      OrdersModel.__save.mockResolvedValue(undefined);

      const response = await request(app)
        .post("/newOrder")
        .set("Cookie", ["token=valid-token"])
        .send({
          name: "INFY",
          qty: 2,
          price: 1500,
          mode: "BUY",
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        message: "Order saved!",
        success: true,
      });
    });
  });
});
