const Order = require("../../models/Order");
const User = require("../../models/User");
const { calculateShippingCost } = require("./shippingCost");

const calculateCost = async (req, res) => {
  try {
    const { governorate, city, shippingType, totalWeight, isVillageDelivery } =
      req.body;

    if (!governorate || !city || !shippingType || !totalWeight) {
      return res.status(400).json({
        message:
          "جميع الحقول مطلوبة: governorate, city, shippingType, totalWeight",
      });
    }

    const calculatedCost = await calculateShippingCost(
      governorate,
      city,
      shippingType,
      totalWeight,
      isVillageDelivery
    );

    res.status(200).json({
      status: "success",
      data: {
        calculatedCost,
        breakdown: {
          governorate,
          city,
          shippingType,
          totalWeight,
          isVillageDelivery: isVillageDelivery || false,
        },
      },
    });
  } catch (error) {
    console.error("Calculate cost error:", error);
    res.status(500).json({
      message: error.message || "خطأ في حساب التكلفة",
      error: error.message,
    });
  }
};

const addOrder = async (req, res) => {
  try {
    const orderData = req.body;

    // 1. تحديد صاحب الطلب (creatorId)
    let creatorId = req.user._id; // الافتراضي: المستخدم الحالي

    // لو المستخدم (أدمن أو موظف) وباعِت merchantId، نستخدمه
    if (
      ["admin", "employee"].includes(req.user.userType) &&
      orderData.merchantId
    ) {
      const merchantUser = await User.findById(orderData.merchantId); // 👈 هنا كان بيحصل الخطأ
      if (!merchantUser) {
        return res.status(404).json({ message: "التاجر المختار غير موجود" });
      }
      if (merchantUser.userType !== "merchant") {
        return res.status(400).json({ message: "المستخدم المختار ليس تاجرًا" });
      }
      creatorId = orderData.merchantId;
    }

    const {
      orderType,
      customerName,
      customerPhone1,
      governorate,
      city,
      street,
      shippingType,
      paymentType,
      totalWeight,
      isVillageDelivery,
    } = orderData;

    // التحقق من الحقول المطلوبة
    const requiredStrings = {
      orderType,
      customerName,
      customerPhone1,
      governorate,
      city,
      street,
      shippingType,
      paymentType,
    };

    for (const [key, value] of Object.entries(requiredStrings)) {
      if (!value) {
        return res.status(400).json({ message: `حقل مطلوب مفقود: ${key} ` });
      }
    }

    if (totalWeight === null || totalWeight === undefined) {
      return res.status(400).json({ message: "حقل مطلوب مفقود: totalWeight" });
    }

    // =============================================
    // --- 🚀 حساب التكلفة التلقائي ---
    // =============================================

    const calculatedOrderCost = await calculateShippingCost(
      governorate,
      city,
      shippingType,
      totalWeight,
      isVillageDelivery
    );

    // =============================================

    const newOrder = new Order({
      ...orderData,
      orderCost: calculatedOrderCost,
      createdBy: creatorId, // 👈 استخدام ID التاجر (سواء الحالي أو المختار)
      assignedDriver: orderData.assignedDriver || null, // Driver assignment
    });

    await newOrder.save();

    res.status(201).json({
      status: "success",
      message: "تم إنشاء الطلب بنجاح",
      data: {
        order: newOrder,
        calculatedCost: calculatedOrderCost,
      },
    });
  } catch (error) {
    console.error("!!! ADD ORDER CRASHED !!!", error);
    res.status(500).json({
      message: "خطأ في الخادم أثناء إنشاء الطلب",
      error: error.message,
    });
  }
};

// ... (باقي الدوال كما هي: getAllOrders, searchOrders, etc.)


module.exports = { calculateCost, addOrder };
