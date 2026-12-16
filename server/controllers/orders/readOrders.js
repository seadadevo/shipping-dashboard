const Order = require("../../models/Order");
const { paginate } = require("../../utils/pagination");

const getAllOrders = async (req, res) => {
  try {
    const { status, q } = req.query;
    const query = {
      status: { $ne: "Returned" }  // استبعاد الطلبات المرتجعة
    };

    if (status && status !== "all") {
      query.status = status;
    }

    if (q) {
      const searchRegex = new RegExp(q, "i");
      query.$or = [
        { customerName: searchRegex },
        { customerPhone1: searchRegex },
        { customerEmail: searchRegex },
      ];
    }

    const { page, limit } = req.query;
    const { data: orders, meta } = await paginate(Order, query, {
      page,
      limit,
      populate: {
        path: "createdBy",
        select: "fullName userType email phone storeName",
      },
      sort: { createdAt: -1 },
    });

    res.status(200).json({
      status: "success",
      results: orders.length,
      meta,
      data: { orders },
    });
  } catch (error) {
    console.error("!!! GET ALL ORDERS CRASHED !!!", error);
    res.status(500).json({ message: "خطأ في الخادم أثناء جلب الطلبات" });
  }
};

const searchOrders = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: "مصطلح البحث مطلوب" });
    }

    const searchRegex = new RegExp(q, "i");

    const { page, limit } = req.query;
    const filter = {
      status: { $ne: "Returned" },  // استبعاد الطلبات المرتجعة
      $or: [
        { customerName: searchRegex },
        { customerPhone1: searchRegex },
        { customerEmail: searchRegex },
      ],
    };

    const { data: orders, meta } = await paginate(Order, filter, {
      page,
      limit,
      populate: {
        path: "createdBy",
        select: "fullName userType email phone storeName",
      },
      sort: { createdAt: -1 },
    });

    res.status(200).json({
      status: "success",
      results: orders.length,
      meta,
      data: { orders },
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في البحث", error: error.message });
  }
};


module.exports = { getAllOrders, searchOrders };
