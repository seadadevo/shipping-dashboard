const Order = require("../../models/Order");

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, changeReason } = req.body;
    const userRole = req.user.userType;
    const userId = req.user._id;

    const validStatuses = [
      "Pending",
      "Processing",
      "On the Way",
      "Delivered",
      "Cancelled",
    ];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "حالة غير صحيحة" });
    }

    // Get current order
    const currentOrder = await Order.findById(id);
    if (!currentOrder) {
      return res.status(404).json({ message: "الطلب غير موجود" });
    }

    const currentState = currentOrder.status;

    // Role-based validation
    const stateChangeResult = validateStateChange(
      userRole,
      currentState,
      status
    );
    if (!stateChangeResult.success) {
      return res.status(403).json({
        message: stateChangeResult.message,
        error: stateChangeResult.error,
      });
    }

    // Add to state history
    const stateHistoryEntry = {
      previousState: currentState,
      newState: status,
      changedBy: userId,
      changeReason: changeReason || `State changed by ${userRole}`,
      changedAt: new Date(),
    };

    // If reverting to Pending, remove assigned driver
    const updateData = {
      status: status,
      $push: { stateHistory: stateHistoryEntry },
    };

    if (status === "Pending" && currentState === "Processing") {
      updateData.assignedDriver = null; // Remove driver assignment
    }

    const updatedOrder = await Order.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("stateHistory.changedBy", "fullName userType email");

    res.status(200).json({
      success: true,
      message: `Order status updated from ${currentState} to ${status}`,
      data: {
        order: updatedOrder,
        stateHistory: `${currentState} → ${status}`,
      },
    });
  } catch (error) {
    console.error("Update Order Status Error:", error);
    res.status(500).json({
      success: false,
      message: "خطأ في الخادم أثناء تحديث الحالة",
      error: error.message,
    });
  }
};

// State change validation function
const validateStateChange = (userRole, currentState, newState) => {
  const stateTransitionRules = {
    admin: {
      Pending: ["Processing", "On the Way", "Delivered", "Cancelled"],
      Processing: ["Pending", "On the Way", "Delivered", "Cancelled"],
      "On the Way": ["Pending", "Processing", "Delivered", "Cancelled"],
      Delivered: ["Pending", "Processing", "On the Way", "Cancelled"], // Admin can undo Delivered
      Cancelled: ["Pending", "Processing", "On the Way", "Delivered"],
    },
    employee: {
      Pending: ["Processing", "Cancelled"],
      Processing: ["Pending", "Cancelled"],
      "On the Way": [],
      Delivered: [],
      Cancelled: [],
    },
    merchant: {
      Pending: [], // Merchant is READ-ONLY, cannot change anything
      Processing: [],
      "On the Way": [],
      Delivered: [],
      Cancelled: [],
    },
    courier: {
      Pending: [],
      Processing: ["On the Way", "Delivered", "Cancelled"],
      "On the Way": ["Processing", "Delivered", "Cancelled"],
      Delivered: [], // CRITICAL: Cannot revert delivered
      Cancelled: [],
    },
  };

  const allowedTransitions =
    stateTransitionRules[userRole]?.[currentState] || [];

  if (!allowedTransitions.includes(newState)) {
    let errorMessage = "Unauthorized state transition.";

    switch (userRole) {
      case "employee":
        if (currentState === "Pending") {
          errorMessage =
            "الموظف يمكنه فقط نقل الطلبات من قيد الانتظار إلى قيد المعالجة أو إلغائها";
        } else if (currentState === "Processing") {
          errorMessage =
            "الموظف يمكنه إرجاع الطلب إلى قيد الانتظار أو إلغائه فقط";
        } else if (currentState === "Delivered") {
          errorMessage =
            "الموظف لا يمكنه تعديل الطلبات المسلمة. اتصل بالمدير للتغييرات";
        } else if (currentState === "On the Way") {
          errorMessage = "الموظف لا يمكنه تعديل الطلبات التي في الطريق";
        } else {
          errorMessage = "الموظف لا يمكنه التراجع عن الطلبات الملغاة";
        }
        break;

      case "merchant":
        errorMessage =
          "Merchant has read-only access. Cannot modify order status.";
        break;

      case "courier":
        if (currentState === "Delivered") {
          errorMessage =
            "Delivery agent cannot revert delivered orders. Contact admin if there's an issue.";
        } else if (currentState === "Cancelled") {
          errorMessage = "Cannot work on cancelled orders.";
        } else if (currentState === "Pending") {
          errorMessage =
            "Delivery agent can only work on orders that are being processed.";
        } else {
          errorMessage =
            "Delivery agent can only move orders from Processing → On the Way → Delivered.";
        }
        break;
    }

    return {
      success: false,
      message: errorMessage,
      error: "UNAUTHORIZED_TRANSITION",
    };
  }

  return { success: true, message: "State transition authorized." };
};


module.exports = { updateOrderStatus };
