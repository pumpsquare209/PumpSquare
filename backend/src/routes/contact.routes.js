import express from "express";
import { sendContactEmails, validateContactPayload } from "../services/contactEmail.service.js";
import { contactRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/contact", contactRateLimiter, async (req, res) => {
  const validation = validateContactPayload(req.body ?? {});
  if (!validation.ok) {
    return res.status(validation.code === "SPAM" ? 422 : 422).json({
      ok: false,
      code: validation.code,
      message: validation.message,
      fields: validation.fields,
    });
  }

  const result = await sendContactEmails(validation.enquiry);
  if (!result.ok) {
    if (result.code === "SEND_FAILED") {
      console.error("Contact email delivery failed:", result.error instanceof Error ? result.error.message : "unknown error");
      return res.status(502).json({ ok: false, code: result.code, message: "We could not send your enquiry. Please try again later." });
    }
    return res.status(503).json({ ok: false, code: result.code, message: result.message });
  }

  return res.json({ ok: true });
});

export default router;
