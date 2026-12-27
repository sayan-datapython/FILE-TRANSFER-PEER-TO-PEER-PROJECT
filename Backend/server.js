import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import connectDB from "./config/db.js"; // adjust path if db.js is in the root Backend folder

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());


app.get("/", (req, res) => {
  res.send("API running");
});


app.use("/api", authRoutes)

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`server started on ${PORT}`);
  });
});