import { verifyJWT } from "../middlewares/auth.middleware";
import { Router } from "express"
import { toggleCommentLike, togglePostLike } from "../controllers/like.controller";

const router = Router();
router.use(verifyJWT)

router.route("/toggle/p/:postId").patch(togglePostLike)
router.route("/toggle/c/:commentId").patch(toggleCommentLike)


export default router;