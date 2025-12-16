import { Router } from "express";
import * as userCountroller from "../Controller/userController";
const router = Router();

router.post("/", userCountroller.createUser);

export default router;
