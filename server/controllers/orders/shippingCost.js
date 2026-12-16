const WeightSetting = require("../../models/WeightSetting");
const Governorate = require("../../models/Governotate");
const City = require("../../models/City");
const ShippingType = require("../../models/ShippingType");

const calculateShippingCost = async (
  governorate,
  city,
  shippingType,
  totalWeight,
  isVillageDelivery
) => {
  const weightSettings = await WeightSetting.findOne();
  const govDoc = await Governorate.findOne({ govName: governorate });
  const cityDoc = await City.findOne({
    cityName: city,
    governorate: govDoc?._id,
  });
  const shippingTypeDoc = await ShippingType.findOne({ name: shippingType });

  if (!weightSettings) throw new Error("إعدادات الوزن غير مضبوطة");
  if (!govDoc || !cityDoc) throw new Error("اسم المحافظة أو المدينة غير صحيح");
  if (!cityDoc.isActive) throw new Error("المدينة المحددة غير مفعلة");
  if (!shippingTypeDoc) throw new Error("نوع الشحن غير صحيح");
  if (!shippingTypeDoc.isActive) throw new Error("نوع الشحن المحدد غير مفعل");

  const baseCityPrice = cityDoc.shippingCost; // سعر المدينة (ثابت)
  const { defaultWeightLimit, extraKgCost, villageDeliveryCost } =
    weightSettings;
  const shippingAdjustment = shippingTypeDoc.adjustmentAmount;

  // اللوجيك الجديد:
  // 1. سعر المدينة (ثابت للـ default weight)
  let weightCost = baseCityPrice;

  // 2. إذا كان الوزن أكبر من الـ default، نضيف تكلفة الكيلوات الزيادة
  if (totalWeight > defaultWeightLimit) {
    const extraWeight = totalWeight - defaultWeightLimit;
    const extraWeightCost = extraWeight * extraKgCost;
    weightCost += extraWeightCost;
  }

  // 3. رسوم القرية (إن وجدت)
  const villageCost = isVillageDelivery === true ? villageDeliveryCost : 0;

  // 4. التكلفة النهائية = سعر المدينة + الوزن الزيادة + نوع الشحن + القرية
  const calculatedOrderCost = weightCost + shippingAdjustment + villageCost;

  return calculatedOrderCost;
};

// Endpoint لحساب التكلفة قبل إنشاء الطلب

module.exports = { calculateShippingCost };
