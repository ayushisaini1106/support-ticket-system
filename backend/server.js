// require('dotenv').config();
// const express = require('express');

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.get('/health', (req, res) => {
//   res.status(200).json({ status: 'ok', message: 'Backend initialized' });
// });

// if (require.main === module) {
//   app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//   });
// }

// module.exports = app;




const express = require("express");
const cors = require("cors");

const app = express();

const allowedOrigins = [
  "https://support-ticket-system-r4bi.vercel.app",
  "https://support-ticket-system-r4bi-bgonru9dj.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/support-ticket-system-r4bi-[a-z0-9-]+\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Keep your existing routes below this line.
// Example:
// app.use("/api/auth", authRoutes);
// app.use("/api/tickets", ticketRoutes);

module.exports = app;
