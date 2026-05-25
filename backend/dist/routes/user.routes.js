"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const user_validators_1 = require("../validators/user.validators");
const router = (0, express_1.Router)();
// All user routes are protected
router.use(auth_middleware_1.authMiddleware);
router.get('/profile', user_controller_1.getProfile);
router.put('/profile', (0, validate_middleware_1.validate)(user_validators_1.updateProfileSchema), user_controller_1.updateProfile);
router.put('/change-password', (0, validate_middleware_1.validate)(user_validators_1.changePasswordSchema), user_controller_1.changePassword);
router.put('/avatar', (0, validate_middleware_1.validate)(user_validators_1.updateAvatarSchema), user_controller_1.updateAvatar);
router.post('/verify-password', (0, validate_middleware_1.validate)(user_validators_1.verifyPasswordSchema), user_controller_1.verifyPassword);
exports.default = router;
