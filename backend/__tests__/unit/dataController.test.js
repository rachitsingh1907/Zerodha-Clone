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

const {
  getAllHoldings,
  getAllPositions,
  getAllOrders,
  createOrder,
} = require("../../controllers/dataController");
const { HoldingsModel } = require("../../model/HoldingsModel");
const { PositionsModel } = require("../../model/PositionsModel");
const { OrdersModel } = require("../../model/OrdersModel");
const { createMockResponse } = require("../helpers/httpMocks");

describe("dataController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns all holdings", async () => {
    const req = {};
    const res = createMockResponse();
    HoldingsModel.find.mockResolvedValue([{ name: "INFY" }]);

    await getAllHoldings(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ name: "INFY" }]);
  });

  it("returns all positions", async () => {
    const req = {};
    const res = createMockResponse();
    PositionsModel.find.mockResolvedValue([{ name: "TCS" }]);

    await getAllPositions(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ name: "TCS" }]);
  });

  it("returns all orders", async () => {
    const req = {};
    const res = createMockResponse();
    OrdersModel.find.mockResolvedValue([{ name: "RELIANCE" }]);

    await getAllOrders(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ name: "RELIANCE" }]);
  });

  it("returns 400 when an order payload is incomplete", async () => {
    const req = {
      body: { name: "INFY", qty: 1, price: 0 },
    };
    const res = createMockResponse();

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Name, qty, price and mode are required",
    });
  });

  it("returns 400 when qty or price is not positive", async () => {
    const req = {
      body: { name: "INFY", qty: -1, price: 100, mode: "BUY" },
    };
    const res = createMockResponse();

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Qty and price must be greater than zero",
    });
  });

  it("creates an order and returns 201", async () => {
    const req = {
      body: { name: "INFY", qty: "2", price: "1450", mode: "BUY" },
    };
    const res = createMockResponse();
    OrdersModel.__save.mockResolvedValue(undefined);

    await createOrder(req, res);

    expect(OrdersModel).toHaveBeenCalledWith({
      name: "INFY",
      qty: 2,
      price: 1450,
      mode: "BUY",
    });
    expect(OrdersModel.__save).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "Order saved!",
      success: true,
    });
  });
});
