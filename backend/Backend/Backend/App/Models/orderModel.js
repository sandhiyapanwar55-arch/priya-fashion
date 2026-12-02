let mongoose=require("mongoose")

let orderSchema=new mongoose.Schema({
    userId:{    
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    },
    shippingAddress:{
        type:Object,
    },
    paymentMethod:{
        type:String,
        enum:["cod","online","paypal"],
        default:"cod",
    },
    razorpayPaymentId:{
        type:String,
    },
    razorpayOrderId:{
        type:String,
    },
    items: [],
    inventoryState: { type: String, enum: ["reserved", "committed", "released"] },
    totalPaise: Number,
    pricing: {
        subtotalPaise: Number, discountPaise: Number, shippingPaise: Number, taxPaise: Number, couponCode: String,
    },
    reservationExpiresAt: Date,
    refund: {
        status: { type: String, enum: ["requested", "pending", "processed", "failed"] },
        reason: String,
        amountPaise: Number,
        providerId: String,
        requestedAt: Date,
        adminId: mongoose.Schema.Types.ObjectId,
        updatedAt: Date,
    },
    cartIds: [mongoose.Schema.Types.ObjectId],
    checkoutKey: String,
    checkoutFingerprint: String,
    statusHistory: [{
        _id: false,
        from: String,
        to: String,
        at: { type: Date, default: Date.now },
        adminId: mongoose.Schema.Types.ObjectId,
        reason: String,
    }],
   
    totalAmount:{
        type:Number,
        default:0,
    },
    status:{
        type:String,
        enum: [
        "pending",
        "processing",
        "placed",
        "shipped",
        "delivered",
        "cancelled"
    ],
        default:"pending",
    },
     PaymentStatus:{
        type:String,
        enum: [
        "pending",
        "success",
        "refunded",
        "cancelled"
    ]
    }
},{timestamps:true})

orderSchema.index({ userId: 1, checkoutKey: 1 }, { unique: true, partialFilterExpression: { checkoutKey: { $type: "string" } } });
orderSchema.index({ razorpayOrderId: 1 }, { sparse: true });
orderSchema.index({ status: 1, inventoryState: 1, reservationExpiresAt: 1 });
orderSchema.index({ "refund.status": 1, "refund.requestedAt": 1 });

let orderModel=mongoose.model("order",orderSchema)
module.exports=orderModel
