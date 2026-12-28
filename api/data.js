const data = require("../data.json");
const katalog = require("../katalog.json");
module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=60, must-revalidate");
  res.status(200).json({ ...data, katalog });
};
