const { transporter } = require("../../config/helper");
const contactEnquiryModel = require("../../Models/contactEnquiryModel")

let saveEnquiry = async (req, res) => {

  const contectRes = await contactEnquiryModel.insertOne(req.body)

  try {
    const receiverEmail = process.env.NEWSLETTER_RECEIVER || process.env.ADMINEMAIL;
    await transporter.sendMail({
      to: receiverEmail, // list of recipients
      subject: "Priya Fashion | Contact Enquiry", // subject line
      text: "Priya Fashion | Contact Enquiry", // plain text body
      html: `<html>
    <head>
      <title>Priya Fashion | Contact Enquiry</title>
    </head>
    <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
      <div style="width:100%;padding:30px 0;background:#f3f4f6;">
        <div style="max-width:650px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 18px 45px rgba(17,24,39,0.12);">
          <div style="background:#111827;padding:26px 30px;">
            <h1 style="margin:0;color:#ffffff;font-size:26px;line-height:34px;font-weight:700;">Priya Fashion | Contact Enquiry</h1>
            <p style="margin:8px 0 0;color:#d1d5db;font-size:14px;line-height:22px;">New customer enquiry received from website contact form.</p>
          </div>

          <div style="padding:28px 30px;">
            <div style="margin-bottom:14px;padding:16px 18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;">
              <p style="margin:0 0 5px;color:#6b7280;font-size:12px;font-weight:700;text-transform:uppercase;">Name</p>
              <p style="margin:0;color:#111827;font-size:17px;font-weight:700;">${req.body.name}</p>
            </div>

            <div style="margin-bottom:14px;padding:16px 18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;">
              <p style="margin:0 0 5px;color:#6b7280;font-size:12px;font-weight:700;text-transform:uppercase;">Email</p>
              <p style="margin:0;color:#2563eb;font-size:16px;font-weight:700;">${req.body.email}</p>
            </div>

            <div style="margin-bottom:14px;padding:16px 18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;">
              <p style="margin:0 0 5px;color:#6b7280;font-size:12px;font-weight:700;text-transform:uppercase;">Phone</p>
              <p style="margin:0;color:#111827;font-size:16px;font-weight:700;">${req.body.phone}</p>
            </div>

            <div style="padding:18px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;">
              <p style="margin:0 0 8px;color:#c2410c;font-size:12px;font-weight:700;text-transform:uppercase;">Message</p>
              <p style="margin:0;color:#1f2937;font-size:15px;line-height:24px;">${req.body.message}</p>
            </div>
          </div>

          <div style="padding:16px 30px;background:#f9fafb;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#6b7280;font-size:12px;line-height:20px;">This email was sent automatically by Priya Fashion website.</p>
          </div>
        </div>
      </div>
    </body>
  </html>`, // HTML body
    });

  } catch (err) {
    console.error("Error while sending mail:", err);
  }

  let apiRes = {
    status: true,
    message: "Enquiry save successfully",
    contectRes
  }
  res.send(apiRes)

}
module.exports = { saveEnquiry }
