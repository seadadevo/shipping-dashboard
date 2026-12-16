const Order = require("../../models/Order");

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOrder = await Order.findByIdAndDelete(id);
    if (!deletedOrder) {
      return res.status(404).json({ message: "الطلب غير موجود" });
    }
    res.status(200).json({ status: "success", message: "تم حذف الطلب بنجاح" });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم أثناء حذف الطلب" });
  }
};


module.exports = { deleteOrder };
