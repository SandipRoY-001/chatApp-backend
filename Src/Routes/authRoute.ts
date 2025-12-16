import { Router } from "express";
import * as authController from "../Controller/authController";

const router = Router();

router.post("/sendOtp", authController.sendOtp);
router.post("/verifyOtp", authController.verifyOtp);

export default router;
