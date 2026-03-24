import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware";
import { getFollowers, getFollowing, toggleFollow } from "../controllers/follow.controller";

const router = Router();
router.use(verifyJWT)

router.route("/toggle/:userId").post(toggleFollow)
router.route("/followers").get(getFollowers)
router.route("/following").get(getFollowing)


export default router;