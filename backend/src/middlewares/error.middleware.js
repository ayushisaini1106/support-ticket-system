
const errorMiddleware = (err, req, res, next) => {
  console.error(err);

  const statusCode =
    err.statusCode ||
    (err.name === "ValidationError" || err.name === "CastError" ? 400 : 0) ||
    (err.code === 11000 ? 409 : 0) ||
    500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message || "Something went wrong",
  });
};

module.exports = errorMiddleware;
