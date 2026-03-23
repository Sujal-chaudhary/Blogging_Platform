import { Router } from 'express'
import { verifyJWT } from '../middlewares/auth.middleware.js'
import { upload } from '../middlewares/multer.middleware.js'
import { toggleBookmark } from '../controllers/bookmark.controller.js'

const router = Router()
router.use(verifyJWT)

router.route("/toggle/bookmark/:postId").patch(toggleBookmark)


export default router;