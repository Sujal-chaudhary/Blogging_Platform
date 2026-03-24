import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware";
import { createComment, deleteComment, getpostComments, updateComment } from "../controllers/comment.controller";

const router = Router()
router.use(verifyJWT)

router.route("/:postId")
.post(createComment)
.get(getpostComments)

router.route("/:commentId")
.patch(updateComment)
.delete(deleteComment)


export default router