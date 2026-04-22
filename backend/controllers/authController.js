const { UserModel } = require("../model/UserModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "fallback_super_secret_key";
const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = () => ({
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
});

module.exports.Signup = async (req, res, next) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Name, email, phone and password are required",
        success: false,
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    }
    
    // Check if user already exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists", success: false });
    }
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new user
    const newUser = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      phone
    });
    
    // Create token
    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, {
      expiresIn: "1d",
    });
    
    res.cookie("token", token, getCookieOptions());
    
    res.status(201).json({ 
      message: "User registered successfully", 
      success: true, 
      user: { name: newUser.name, email: newUser.email }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error during signup", error: error.message });
  }
};

module.exports.Login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }
    
    // Compare password
    const auth = await bcrypt.compare(password, user.password);
    if (!auth) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }
    
    // Create token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, {
      expiresIn: "1d",
    });
    
    res.cookie("token", token, getCookieOptions());
    
    res.status(200).json({ 
      message: "User logged in successfully", 
      success: true,
      user: { name: user.name, email: user.email }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error during login", error: error.message });
  }
};

module.exports.Logout = async (req, res, next) => {
  try {
    res.cookie("token", "", {
      ...getCookieOptions(),
      expires: new Date(0),
      maxAge: 0,
    });
    
    res.status(200).json({ message: "Logged out successfully", success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error during logout", error: error.message });
  }
};
