const express = require("express")

const router = express.Router()

const {
    register,
    login,
    verifyHospitalCode
} = require("../controllers/authController")

router.post("/register",register);

router.post("/login",login);

router.get("/verify-code/:code", verifyHospitalCode);

module.exports = router;