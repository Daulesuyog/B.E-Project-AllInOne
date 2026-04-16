const express = require("express");
const axios = require("axios"); 
const router = express.Router();
const studentController = require("../controllers/studentController");

router.get("/subjects", studentController.getSubjects);
router.get("/attendance-records", studentController.getAttendanceRecords);
router.get("/active-sessions", studentController.getActiveSessions);

router.get("/training-info", async (req, res) => {
  try {
    const response = await axios.get(
      "http://127.0.0.1:8000/predict/training-info"
    );

    res.json(response.data);
  } catch (error) {
    console.error("FULL ERROR:", error.response?.data || error.message);

    res.status(500).json({ error: "Cannot fetch training info" });
  }
});


module.exports = router;
