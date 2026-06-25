const express = require("express");
const service = require("../services/financeService");

const router = express.Router();

router.get("/fee-structures", async (req, res, next) => {
  try { res.json(await service.listFeeStructures()); } catch (err) { next(err); }
});

router.get("/fee-structures/:id", async (req, res, next) => {
  try { res.json(await service.getFeeStructure(req.params.id)); } catch (err) { next(err); }
});

router.post("/fee-structures", async (req, res, next) => {
  try { res.status(201).json(await service.createFeeStructure(req.body)); } catch (err) { next(err); }
});

router.put("/fee-structures/:id", async (req, res, next) => {
  try { res.json(await service.updateFeeStructure(req.params.id, req.body)); } catch (err) { next(err); }
});

router.get("/fee-demands", async (req, res, next) => {
  try { res.json(await service.listFeeDemands()); } catch (err) { next(err); }
});

router.get("/fee-demands/:id", async (req, res, next) => {
  try { res.json(await service.getFeeDemand(req.params.id)); } catch (err) { next(err); }
});

router.post("/fee-demands", async (req, res, next) => {
  try { res.status(201).json(await service.createFeeDemand(req.body)); } catch (err) { next(err); }
});

router.put("/fee-demands/:id", async (req, res, next) => {
  try { res.json(await service.updateFeeDemand(req.params.id, req.body)); } catch (err) { next(err); }
});

router.get("/payments", async (req, res, next) => {
  try { res.json(await service.listPayments(req.query.tenantId)); } catch (err) { next(err); }
});

router.get("/payments/:id", async (req, res, next) => {
  try { res.json(await service.getPayment(req.query.tenantId, req.params.id)); } catch (err) { next(err); }
});

router.get("/refunds", async (req, res, next) => {
  try { res.json(await service.listRefunds()); } catch (err) { next(err); }
});

router.get("/refunds/:id", async (req, res, next) => {
  try { res.json(await service.getRefund(req.params.id)); } catch (err) { next(err); }
});

router.post("/refunds", async (req, res, next) => {
  try { res.status(201).json(await service.createRefund(req.body)); } catch (err) { next(err); }
});

router.put("/refunds/:id", async (req, res, next) => {
  try { res.json(await service.updateRefund(req.params.id, req.body)); } catch (err) { next(err); }
});

router.get("/reconciliations", async (req, res, next) => {
  try { res.json(await service.listReconciliations()); } catch (err) { next(err); }
});

router.post("/reconciliations", async (req, res, next) => {
  try { res.status(201).json(await service.createReconciliation(req.body)); } catch (err) { next(err); }
});

router.get("/settings/:key", async (req, res, next) => {
  try { res.json(await service.getSetting(req.query.tenantId, req.params.key)); } catch (err) { next(err); }
});

router.put("/settings/:key", async (req, res, next) => {
  try { res.json(await service.saveSetting(req.query.tenantId, req.params.key, req.body)); } catch (err) { next(err); }
});

router.get("/cashier/class-fees", async (req, res, next) => {
  try { res.json(await service.classFeeStatus(req.query.tenantId, req.query)); } catch (err) { next(err); }
});

router.get("/reports/:id", async (req, res, next) => {
  try { res.json(await service.report(req.params.id, req.query)); } catch (err) { next(err); }
});

module.exports = router;
