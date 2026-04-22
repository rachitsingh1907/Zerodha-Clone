const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");

const getAllHoldings = async (req, res) => {
  try {
    const allHoldings = await HoldingsModel.find({});
    res.status(200).json(allHoldings);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch holdings", error: error.message });
  }
};

const getAllPositions = async (req, res) => {
  try {
    const allPositions = await PositionsModel.find({});
    res.status(200).json(allPositions);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch positions", error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const allOrders = await OrdersModel.find({});
    res.status(200).json(allOrders);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch orders", error: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const { name, qty, price, mode } = req.body;

    if (!name || !qty || !price || !mode) {
      return res.status(400).json({
        message: "Name, qty, price and mode are required",
      });
    }

    if (Number(qty) <= 0 || Number(price) <= 0) {
      return res.status(400).json({
        message: "Qty and price must be greater than zero",
      });
    }

    const newOrder = new OrdersModel({
      name,
      qty: Number(qty),
      price: Number(price),
      mode,
    });

    await newOrder.save();
    res.status(201).json({ message: "Order saved!", success: true });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to save order", error: error.message });
  }
};

module.exports = {
  getAllHoldings,
  getAllPositions,
  getAllOrders,
  createOrder,
};
