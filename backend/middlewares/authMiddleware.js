require("dotenv").config();
const jwt = require("jsonwebtoken");
const { UserModel } = require("../model/UserModel");

const JWT_SECRET = process.env.JWT_SECRET || "fallback_super_secret_key";

module.exports.userVerification = async (req, res, next) => {
  const token = req.cookies.token;
  
  if (!token) {
    return res.status(401).json({ status: false, message: "No token, authorization denied" });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded.id);
    
    if (user) {
      req.user = user;
      next();
    } else {
      return res.status(401).json({ status: false, message: "User not found" });
    }
  } catch (err) {
    return res.status(401).json({ status: false, message: "Token is not valid" });
  }
};
