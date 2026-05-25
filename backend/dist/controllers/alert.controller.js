"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAlert = exports.getAlerts = exports.createAlert = void 0;
const alertService = __importStar(require("../services/alert.service"));
const errors_1 = require("../utils/errors");
const createAlert = async (req, res) => {
    try {
        const userId = req.user.id;
        const { ticker, targetPrice, condition } = req.body;
        const alert = await alertService.createAlert(userId, ticker, targetPrice, condition);
        res.status(201).json({ message: 'Alert created', alert });
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.createAlert = createAlert;
const getAlerts = async (req, res) => {
    try {
        const userId = req.user.id;
        const alerts = await alertService.getUserAlerts(userId);
        res.json(alerts);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getAlerts = getAlerts;
const deleteAlert = async (req, res) => {
    try {
        const userId = req.user.id;
        const { alertId } = req.params;
        const result = await alertService.deleteAlert(userId, alertId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.deleteAlert = deleteAlert;
