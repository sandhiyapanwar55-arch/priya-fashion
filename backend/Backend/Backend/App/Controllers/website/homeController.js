const productModel = require("../../Models/productModel")
const sliderModel = require("../../Models/sliderModel")
const whyChooseUsModel = require("../../Models/whyChooseUsModel")
const NewsletterSubscription = require("../../Models/newsletterSubscriptionModel");
const { transporter } = require("../../config/helper");

let productTabs=async(req,res)=>{
    let data=await productModel.find({status:true}).select(['image',"name","price","parentCategory"])
     .populate("parentCategory", 'name')
     let staticPath = process.env.PRODUCTIMAGEPATH
     res.send({ message: "product View", status: 1, staticPath, data })

 }

let slider=async(req,res)=>{
    let data=await sliderModel.find({status:true}).select(['title',"subTitle","image","link"])
    let staticPath = process.env.SLIDERIMAGEPATH
    res.send({ message: "slider View", status: 1, staticPath, data })

}
let review=async(req,res)=>{
    let data=await whyChooseUsModel.find({status:true}).select(['title',"description","image","order","rating"])
    let staticPath = process.env.WHYCHOOSEUSIMAGEPATH
    res.send({ message: "whychooseus View", status: 1, staticPath, data })

}

async function subscribe(req, res) {
    const input = req.body?.email;
    const email = typeof input === "string" ? input.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
        return res.status(400).json({ status: false, message: "Enter a valid email address" });
    }

    try {
        await NewsletterSubscription.init();
        const result = await NewsletterSubscription.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
        if (result.upsertedCount) {
            const receiverEmail = process.env.NEWSLETTER_RECEIVER || process.env.ADMINEMAIL;
            try {
                await transporter.sendMail({
                    to: receiverEmail,
                    subject: "Priya Fashion | New Newsletter Subscription",
                    text: "New newsletter subscriber: " + email,
                });
            } catch (error) {
                console.error("Newsletter notification failed:", error.code || error.name);
            }
        }
    } catch (error) {
        if (error.code !== 11000) throw error;
    }

    return res.status(200).json({ status: true, message: "Successfully subscribed" });
}

module.exports = { productTabs, slider, review, subscribe };
