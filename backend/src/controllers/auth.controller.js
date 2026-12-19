
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
};

const validateAccount = (body) => {
  const { name, email, password } =
    body && typeof body === "object" ? body : {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return { error: "Name, email and password are required" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: "A valid email address is required" };
  }

  if (name.trim().length > 80) {
    return { error: "Name must not exceed 80 characters" };
  }

  if (password.length < 8) {
    return { error: "Password must contain at least 8 characters" };
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  };
};

const validateEmail = (email) => {
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return { error: "A valid email address is required" };
  }
  return { email: email.trim().toLowerCase() };
};

const getAgentCreationSecretError = (providedSecret) => {
  const configuredSecret = process.env.AGENT_CREATION_SECRET;
  if (!configuredSecret || configuredSecret.length < 32) {
    return {
      statusCode: 503,
      message: "Agent account creation is not securely configured",
    };
  }
  if (typeof providedSecret !== "string") {
    return { statusCode: 401, message: "Invalid agent creation secret" };
  }

  const providedHash = crypto.createHash("sha256").update(providedSecret).digest();
  const configuredHash = crypto
    .createHash("sha256")
    .update(configuredSecret)
    .digest();

  return crypto.timingSafeEqual(providedHash, configuredHash)
    ? null
    : { statusCode: 401, message: "Invalid agent creation secret" };
};

const respondWithAccountError = (res, error) =>
  res.status(400).json({ success: false, message: error });

exports.register = async (req, res) => {
  const account = validateAccount(req.body);
  if (account.error) return respondWithAccountError(res, account.error);

  const existingUser = await User.findOne({ email: account.email });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  // Public registration always creates a USER.
  // Never accept role from the request body.
  const user = await User.create({ ...account, role: "USER" });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};

exports.createAgent = async (req, res) => {
  const secretError = getAgentCreationSecretError(
    req.get("x-agent-creation-secret")
  );
  if (secretError) {
    return res
      .status(secretError.statusCode)
      .json({ success: false, message: secretError.message });
  }

  const emailResult = validateEmail(req.body && req.body.email);
  if (emailResult.error) return respondWithAccountError(res, emailResult.error);

  const existingUser = await User.findOne({ email: emailResult.email });
  if (existingUser) {
    if (existingUser.role === "AGENT") {
      return res.status(409).json({
        success: false,
        message: "This account is already an agent",
      });
    }

    existingUser.role = "AGENT";
    await existingUser.save();
    return res.status(200).json({
      success: true,
      message: "Existing account promoted to AGENT. Sign in again to refresh your role.",
      data: {
        user: {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
        },
      },
    });
  }

  const account = validateAccount(req.body);
  if (account.error) return respondWithAccountError(res, account.error);

  const user = await User.create({ ...account, role: "AGENT" });
  res.status(201).json({
    success: true,
    message: "Agent account created successfully",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};

exports.registerAgent = async (req, res) => {
  const configuredSecret = process.env.AGENT_CREATION_SECRET;
  if (configuredSecret && configuredSecret.length >= 32) {
    const providedSecret =
      req.get("x-agent-creation-secret") ||
      (req.body && typeof req.body.agentSecret === "string"
        ? req.body.agentSecret.trim()
        : "");
    const secretError = getAgentCreationSecretError(providedSecret);
    if (secretError) {
      return res
        .status(secretError.statusCode)
        .json({ success: false, message: secretError.message });
    }
  }

  const account = validateAccount(req.body);
  if (account.error) return respondWithAccountError(res, account.error);

  const existingUser = await User.findOne({ email: account.email });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  const user = await User.create({ ...account, role: "AGENT" });

  res.status(201).json({
    success: true,
    message: "Agent registration successful",
    data: {
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};

exports.login = async (req, res) => {
  const { email, password } =
    req.body && typeof req.body === "object" ? req.body : {};

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: "A valid email address is required",
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  res.json({
    success: true,
    message: "Login successful",
    data: {
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    },
  });
};
