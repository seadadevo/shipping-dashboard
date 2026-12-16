/**
 * Order controller. Implementations live in ./orders/*.
 */
const { calculateCost, addOrder } = require("./orders/createOrder");
const { getAllOrders, searchOrders } = require("./orders/readOrders");
const { updateOrderStatus } = require("./orders/updateOrderStatus");
const { deleteOrder } = require("./orders/deleteOrder");
const { getMyOrders } = require("./orders/myOrders");

module.exports = {
  calculateCost,
  addOrder,
  getAllOrders,
  searchOrders,
  updateOrderStatus,
  deleteOrder,
  getMyOrders,
};
