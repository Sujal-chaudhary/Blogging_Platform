import { Router } from "express";
import { upload } from '../middlewares/multer.middleware.js'
import { verifyJWT } from '../middlewares/auth.middleware.js'
import { changePassword, getBookmark, getUserProfile, login, logout, refreshAccessToken, register, updateAccountDetails, updateUserAvatar } from "../controllers/user.controllers.js";

const router = Router();

router.route("/register")
.post(
upload.fields([
    {
            name: "avatar", // field name
            maxCount: 1
    }
]),register
);

router.route("/login").post(login);


//Secured routes:(auth is used here):

router.route("/logout").post(verifyJWT,logout)

router.route("/refresh-Token").post(refreshAccessToken)

router.route("/password").patch(verifyJWT, changePassword)

router.route("/update-account-details").patch(verifyJWT, updateAccountDetails)

router.route("/update-User-Avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)

router.route("/user-profile").get(getUserProfile)

router.route("/bookmark").get(verifyJWT,getBookmark)





export default router;