"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const alert_controller_1 = require("../controllers/alert.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const alert_validators_1 = require("../validators/alert.validators");
const router = (0, express_1.Router)();
// All alert routes are protected
router.use(auth_middleware_1.authMiddleware);
router.post('/', (0, validate_middleware_1.validate)(alert_validators_1.createAlertSchema), alert_controller_1.createAlert);
router.get('/', alert_controller_1.getAlerts);
router.delete('/:alertId', alert_controller_1.deleteAlert);
exports.default = router;
