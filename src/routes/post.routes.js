import { Router } from "express";
import { upload } from '../middlewares/multer.middleware.js'
import { verifyJWT } from '../middlewares/auth.middleware.js'
import { createPost, deletePost, getAllPost, readPostById, togglePublishStatus, updatePost } from "../controllers/post.controllers.js";

const router = Router();
router.use(verifyJWT)

router.route("/")
.post(upload.single("coverImage"),createPost)
.get(getAllPost)

router.route("/:postId")
.get(readPostById)
.patch(upload.single("coverImage"),updatePost)
.delete(deletePost)


router.route("/toggle/publish/:postId").patch(togglePublishStatus)


export default router;