import { Router } from "express";
import * as controller from "../controllers/searchController.ts";

const router = Router();

// Portfolio (MySQL)
router.get("/GetED_User_Ptf", controller.getEDUserPtf);
router.post("/InsertED_User_Ptf", controller.insertEDUserPtf);
router.post("/UpdateED_User_Ptf", controller.updateEDUserPtf);
router.post("/DeleteED_User_Ptf", controller.deleteEDUserPtf);

// Company data
router.post("/GetAllEdEsCpy", controller.getAllEdEsCpy);
router.post("/GetLatestEDCpyInfo", controller.getLatestEDCpyInfo);
router.post("/GetLatestPRIInfo", controller.getLatestPRIInfo);

// Risk / Indicators
router.post("/GetLatestESProbability", controller.getLatestESProbability);
router.post("/GetLatestESDetails", controller.getLatestESDetails);
router.post("/GetLatestEDIndicators", controller.getLatestEDIndicators);
router.post("/GetEDAuditTrails", controller.getEDAuditTrails);

// News
router.post("/GetLatestCPYEDNews", controller.getLatestCPYEDNews);
router.post("/GetLatestCPYEDNewsRecaps", controller.getLatestCPYEDNewsRecaps);

// Search
router.post("/SearchCounterPartyByRicos", controller.searchCounterPartyByRicos);
router.post("/SearchCounterParty", controller.searchCounterParty);

// Metadata
router.get("/GetCurrentAsOfDate", controller.getCurrentAsOfDate);

export default router;
