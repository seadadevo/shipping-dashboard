const Order = require("../../models/Order");
const { paginate } = require("../../utils/pagination");

const getMyOrders = async (req, res) => {
  try {
    const creatorId = req.user._id;
    const { status, q } = req.query;
    const query = { createdBy: creatorId };
    if (status && status !== "all") query.status = status;
    if (q) {
      const searchRegex = new RegExp(q, "i");
      query.$or = [
        { customerName: searchRegex },
        { customerPhone1: searchRegex },
      ];
    }
    const { page, limit } = req.query;
    const { data: orders, meta } = await paginate(Order, query, {
      page,
      limit,
      populate: { path: "createdBy", select: "fullName userType" },
      sort: { createdAt: -1 },
    });
    res.status(200).json({
      status: "success",
      results: orders.length,
      meta,
      data: { orders },
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم أثناء جلب طلباتي" });
  }
};

module.exports = { getMyOrders };
