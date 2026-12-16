const Order = require("../../models/Order");
const WeightSetting = require("../../models/WeightSetting");
const User = require("../../models/User");
const City = require("../../models/City");
const ShippingType = require("../../models/ShippingType");
const Governotate = require("../../models/Governotate");

const DRIVER_QUERY_PATTERN =
  /(سواق|سائق|سواقين|سائقين|مندوب|مناديب|مندوبين|driver|drivers|courier|couriers)/i;

function isDriverQuestion(question) {
  return DRIVER_QUERY_PATTERN.test(String(question || ""));
}

async function fetchDynamicSystemContext(userType, userId, question = "") {
  try {
    
    const weightSettings = await WeightSetting.findOne().sort({
      updatedAt: -1,
    });
    const kgPrice = weightSettings?.extraKgCost || 0;
    const villagePrice = weightSettings?.villageDeliveryCost || 0;
    const limitWeight = weightSettings?.defaultWeightLimit || 0;

    
    const cities = await City.find({ isActive: true }).populate("governorate");
    const cityList = cities
      .map((c) => `${c.cityName} (${c.governorate?.govName})`)
      .join(", ");

    const governorates = await Governotate.find({ isActive: true });
    const govList = governorates.map((g) => g.govName).join(", ");

   
    const shippingTypes = await ShippingType.find();
    const shippingSummary = shippingTypes
      .map(
        (s) =>
          `- Type: ${s.name}, Cost Adjustment: ${
            s.adjustmentAmount
          } EGP, Time: ${s.minDeliveryDays}-${
            s.maxDeliveryDays
          } days, Description: ${s.description || "N/A"}`
      )
      .join("\n");

   
    if (userType === "admin") {
      const totalOrders = await Order.countDocuments();
      const pendingOrders = await Order.countDocuments({ status: "Pending" });
      const deliveredOrders = await Order.countDocuments({
        status: "Delivered",
      });
      const totalUsers = await User.countDocuments();

      // The driver roster (names + phone numbers) is personal data, so it is
      // only attached when the question is actually about drivers.
      const wantsDrivers = isDriverQuestion(question);
      let driverSummary = "";
      if (wantsDrivers) {
        const drivers = await User.find({ userType: "courier" }).select(
          "fullName phone isAvailable assignedCities"
        );
        driverSummary = drivers
          .map(
            (d) =>
              `- ${d.fullName} (${d.phone}) [${
                d.isAvailable ? "Available" : "Busy"
              }]`
          )
          .join("\n");
      }

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const profitStats = await Order.aggregate([
        { $match: { createdAt: { $gte: startOfDay } } },
        {
          $group: {
            _id: "$status",
            totalCost: { $sum: "$orderCost" },
            count: { $sum: 1 },
          },
        },
      ]);

      let deliveredProfit = 0;
      let pendingProfit = 0;
      const mongoose = require("mongoose"); 

      profitStats.forEach((stat) => {
        if (stat._id === "Delivered") {
          deliveredProfit = stat.totalCost;
        } else if (["Pending", "Processing", "On the Way"].includes(stat._id)) {
          pendingProfit += stat.totalCost;
        }
      });

      const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
      const recentSummary = recentOrders
        .map(
          (o) =>
            `- Order ${o.orderNumber}: ${o.status}, Cost: ${o.orderCost}, to ${o.city}`
        )
        .join("\n");

      const driverSection = driverSummary
        ? `[DRIVERS]\n        ${driverSummary}\n`
        : "";

      // Fetch Current Admin Info
      const currentUser = await User.findById(userId).select(
        "fullName phone email"
      );

      return `
        [CURRENT USER PROFILE]
        - Name: ${currentUser?.fullName || "Admin"}
        - Role: Admin
        - Phone: ${currentUser?.phone || "N/A"}

        [ADMIN DASHBOARD - FULL ACCESS]
        - Total Orders: ${totalOrders}
        - Pending: ${pendingOrders} | Delivered: ${deliveredOrders}
        - Total Users: ${totalUsers}

        [FINANCIALS (Today)]
        - Realized (Delivered): ${deliveredProfit} EGP
        - Potential (Pending): ${pendingProfit} EGP
        - Total Today: ${deliveredProfit + pendingProfit} EGP

        ${driverSection}

        [AREAS]
        - Cities: ${cityList || "No active cities found."}
        - Governorates: ${govList || "No active governorates."}

        [SHIPPING TYPES & SERVICES]
        ${shippingSummary || "No specific shipping types defined."}

        [PRICING]
        - Weight Limit: ${limitWeight}Kg, Extra: ${kgPrice}EGP, Village: ${villagePrice}EGP

        [RECENT SYSTEM ACTIVITY]
        ${recentSummary}
        `;
    }

    // ---------------- MERCHANT CONTEXT ----------------
    if (userType === "merchant") {
      if (!userId) return "[Merchant Data Error: No ID]";

      // Need mongoose for ObjectId casting if stored as ObjectId
      const mongoose = require("mongoose");

      const myOrdersCount = await Order.countDocuments({ createdBy: userId });
      const myPending = await Order.countDocuments({
        createdBy: userId,
        status: "Pending",
      });
      const myDelivered = await Order.countDocuments({
        createdBy: userId,
        status: "Delivered",
      });

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const myStats = await Order.aggregate([
        {
          $match: {
            createdBy: new mongoose.Types.ObjectId(userId),
            createdAt: { $gte: startOfDay },
          },
        },
        {
          $group: {
            _id: "$status",
            totalCost: { $sum: "$orderCost" },
            count: { $sum: 1 },
          },
        },
      ]);

      let myRealized = 0;
      let myPotential = 0;
      myStats.forEach((stat) => {
        if (stat._id === "Delivered") myRealized = stat.totalCost;
        else if (["Pending", "Processing", "On the Way"].includes(stat._id))
          myPotential += stat.totalCost;
      });

      const myRecent = await Order.find({ createdBy: userId })
        .sort({ createdAt: -1 })
        .limit(5);
      const myRecentSummary = myRecent
        .map(
          (o) => `- Order ${o.orderNumber}: ${o.status}, Cost: ${o.orderCost}`
        )
        .join("\n");

      // Fetch Current Merchant Info
      const currentUser = await User.findById(userId).select(
        "fullName phone email companyName"
      );

      return `
        [CURRENT USER PROFILE]
        - Name: ${currentUser?.fullName || "Merchant"}
        - Role: Merchant
        - Company: ${currentUser?.companyName || "N/A"}
        - Phone: ${currentUser?.phone || "N/A"}

        [MERCHANT DASHBOARD - PERSONALIZED]
        - Your Total Orders: ${myOrdersCount}
        - Your Pending: ${myPending} | Delivered: ${myDelivered}
        
        [YOUR FINANCIALS (Today)]
        - Realized: ${myRealized} EGP
        - Potential: ${myPotential} EGP
        
        [AREAS SERVED]
        - Cities: ${cityList || "No active cities found."}
        - Governorates: ${govList || "No active governorates."}

        [SHIPPING TYPES & SERVICES]
        ${shippingSummary || "No specific shipping types defined."}

        [PRICING RULES]
        - Weight Limit: ${limitWeight}Kg, Extra: ${kgPrice}EGP, Village: ${villagePrice}EGP

        [YOUR RECENT ACTIVITY]
        ${myRecentSummary}
        `;
    }

    // ---------------- EMPLOYEE CONTEXT ----------------
    // Fetch Current Employee Info
    const currentUser = await User.findById(userId).select(
      "fullName phone email"
    );

    return `
    [CURRENT USER PROFILE]
    - Name: ${currentUser?.fullName || "Employee"}
    - Role: Employee
    - Phone: ${currentUser?.phone || "N/A"}

    [EMPLOYEE VIEW]
    - Access to General Shipping Rules.
    - No Financial Access.
    - No Driver List Access.
    
    [SERVED AREAS]
    - Cities: ${cityList || "No active cities found."}
    - Governorates: ${govList || "No active governorates."}

    [SHIPPING TYPES & SERVICES]
    ${shippingSummary || "No specific shipping types defined."}
    
    [PRICING RULES]
    - Standard Weight Limit: ${limitWeight} Kg, Extra: ${kgPrice}EGP, Village: ${villagePrice}EGP
    `;
  } catch (err) {
    console.error("Error fetching dynamic context:", err);
    return "[System Data Unavailable]";
  }
}

module.exports = { fetchDynamicSystemContext, isDriverQuestion };
