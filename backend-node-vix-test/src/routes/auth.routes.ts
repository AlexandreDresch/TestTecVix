import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { authUser } from "../middlewares/authMiddleware";

const authRoutes = Router();
const authController = new AuthController();

authRoutes.post("/login", authController.login.bind(authController));
authRoutes.post("/register", authController.register.bind(authController));
authRoutes.post("/logout", authController.logout.bind(authController));

authRoutes.get("/profile", authUser, authController.getProfile.bind(authController));
authRoutes.put("/profile", authUser, authController.updateProfile.bind(authController));
authRoutes.put("/change-password", authUser, authController.changePassword.bind(authController));

export default authRoutes;