import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../mongo/models/User";

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET ?? "blh-platform-jwt-secret-2026";

router.post("/token", async (req, res) => {
  const { userId } = req.body as { userId?: string };

  let uid = userId;
  if (!uid) {
    const user = await User.findOne().select("_id username").lean();
    if (!user) {
      res.status(404).json({ error: "No users found" });
      return;
    }
    uid = String(user._id);
  }

  const user = await User.findById(uid).select("_id username displayName").lean();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const token = jwt.sign(
    { userId: String(user._id), username: user.username },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    token,
    userId: String(user._id),
    username: user.username,
    displayName: user.displayName,
  });
});

export default router;
