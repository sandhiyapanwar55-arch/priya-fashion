const express = require("express");
const Terms = require("../../Models/termsModel");
const { requestError } = require("../../Services/inventory");

const router = express.Router();
function fields(body) {
    const { title, description, active = true } = body || {};
    if (typeof title !== "string" || typeof description !== "string" || typeof active !== "boolean") {
        throw requestError(400, "Enter a title and description");
    }
    return { title, description, active };
}
router.get("/", async (req, res) => res.json({ status: 1, data: await Terms.find().sort({ createdAt: -1 }) }));
router.post("/", async (req, res) => res.status(201).json({ status: 1, data: await Terms.create(fields(req.body)) }));
router.put("/:id", async (req, res) => {
    const data = await Terms.findByIdAndUpdate(req.params.id, fields(req.body), { returnDocument: "after", runValidators: true });
    if (!data) throw requestError(404, "Terms record not found");
    res.json({ status: 1, data });
});
router.delete("/:id", async (req, res) => {
    if (!(await Terms.deleteOne({ _id: req.params.id })).deletedCount) throw requestError(404, "Terms record not found");
    res.json({ status: 1 });
});
module.exports = router;
