const express = require("express");
const { getMegaMenu } = require("../../Controllers/website/megaMenuController");

const megaMenuRoutes = express.Router();



megaMenuRoutes.get("/view", getMegaMenu);


module.exports = megaMenuRoutes;
