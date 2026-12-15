/**
 * Demo data seed for the shipping dashboard.
 *
 * Fills the database with a realistic Egyptian courier company: governorates,
 * cities with delivery prices, shipping types, weight rules, staff accounts,
 * merchant accounts, drivers and three weeks of orders with status history.
 *
 * Usage:  node scripts/seedDemo.js        (reads MONGO_URI from .env)
 * WARNING: wipes the collections it seeds.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Order = require("../models/Order");
const City = require("../models/City");
const Governorate = require("../models/Governotate");
const ShippingType = require("../models/ShippingType");
const WeightSetting = require("../models/WeightSetting");

const DEMO_PASSWORD = "Demo@2026";

// deterministic pseudo random so every reseed looks the same
let seedState = 20261215;
function rnd() {
  seedState = (seedState * 1103515245 + 12345) % 2147483648;
  return seedState / 2147483648;
}
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const rint = (min, max) => min + Math.floor(rnd() * (max - min + 1));

const GOVERNORATES = [
  { govName: "القاهرة", govCode: "CAI", branch: "القاهرة" },
  { govName: "الجيزة", govCode: "GIZ", branch: "الجيزة" },
  { govName: "الاسكندرية", govCode: "ALX", branch: "الاسكندرية" },
  { govName: "الشرقية", govCode: "SHR", branch: "الشرقية" },
  { govName: "الدقهلية", govCode: "DKH", branch: "القاهرة" },
  { govName: "الغربية", govCode: "GHR", branch: "القاهرة" },
];

const CITIES = {
  القاهرة: [
    ["مدينة نصر", 45], ["المعادي", 45], ["مصر الجديدة", 50],
    ["حلوان", 55], ["شبرا الخيمة", 55], ["التجمع الخامس", 65],
  ],
  الجيزة: [
    ["الدقي", 45], ["المهندسين", 50], ["6 أكتوبر", 60],
    ["الشيخ زايد", 60], ["فيصل", 50],
  ],
  الاسكندرية: [
    ["سموحة", 55], ["المنتزه", 60], ["العجمي", 70], ["محرم بك", 55],
  ],
  الشرقية: [["الزقازيق", 50], ["بلبيس", 55], ["أبو حماد", 60]],
  الدقهلية: [["المنصورة", 55], ["طلخا", 60], ["ميت غمر", 65]],
  الغربية: [["طنطا", 55], ["المحلة الكبرى", 60], ["كفر الزيات", 65]],
};

const STREETS = [
  "شارع الجمهورية", "شارع الجيش", "شارع سعد زغلول", "شارع الهرم",
  "شارع فيصل", "شارع النصر", "شارع المحطة", "شارع البحر",
  "شارع بورسعيد", "شارع الأزهر", "شارع التحرير", "شارع 15 مايو",
];

const CUSTOMERS = [
  "محمد عبد الرحمن", "سارة إبراهيم", "أحمد فتحي", "منى حسن", "خالد سمير",
  "ياسمين عادل", "عمر طارق", "نهى مصطفى", "حسام الدين", "إسلام محمود",
  "دينا وليد", "مصطفى كامل", "أمنية صلاح", "كريم يوسف", "شيماء رضا",
  "عمرو عبد الله", "هبة الله", "تامر شعبان", "ريم خالد", "وليد أنور",
  "نجلاء سعيد", "عبد الله فؤاد", "فاطمة الزهراء", "زياد منصور", "نور الدين",
];

const PRODUCTS = [
  "قميص قطني رجالي", "حذاء رياضي", "شنطة ظهر", "سماعة بلوتوث",
  "شاحن سريع 25 وات", "ساعة يد", "طقم أدوات مطبخ", "ملابس أطفال",
  "جهاز لابتوب", "موبايل شاومي", "كريم عناية", "عطر رجالي",
  "كتاب إدارة أعمال", "بطانية شتوية", "طقم مفارش سرير", "لعبة أطفال",
  "حقيبة لابتوب", "كابل شحن تايب سي", "ماوس لاسلكي", "تيشيرت مطبوع",
];

const PHONE_PREFIX = ["010", "011", "012", "015"];

function phone() {
  return pick(PHONE_PREFIX) + String(rint(10000000, 99999999));
}

function buildProducts() {
  const n = rint(1, 3);
  const products = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const qty = rint(1, 2);
    const weight = +(0.5 + rnd() * 3).toFixed(2);
    products.push({ productName: pick(PRODUCTS), quantity: qty, weight });
    total += weight * qty;
  }
  return { products, totalWeight: +total.toFixed(2) };
}

function statusForAge(ageDays) {
  // older orders are mostly finished, today's are still moving
  if (ageDays >= 10) {
    const r = rnd();
    if (r < 0.88) return "Delivered";
    if (r < 0.94) return "Cancelled";
    return "On the Way";
  }
  if (ageDays >= 4) {
    const r = rnd();
    if (r < 0.6) return "Delivered";
    if (r < 0.75) return "On the Way";
    if (r < 0.88) return "Processing";
    if (r < 0.95) return "Pending";
    return "Cancelled";
  }
  const r = rnd();
  if (r < 0.3) return "Delivered";
  if (r < 0.6) return "On the Way";
  if (r < 0.8) return "Processing";
  return "Pending";
}

function historyFor(status, createdBy, employeeId, driverId, createdAt) {
  const flow = ["Pending", "Processing", "On the Way", "Delivered"];
  const history = [];
  let cursor = new Date(createdAt);
  if (status === "Cancelled") {
    history.push({
      previousState: "Pending", newState: "Cancelled",
      changedBy: employeeId, changeReason: "العميل طلب إلغاء الطلب",
      changedAt: new Date(cursor.getTime() + 3 * 3600 * 1000),
    });
    return history;
  }
  const target = flow.indexOf(status);
  let prev = "Pending";
  for (let i = 1; i <= target; i++) {
    cursor = new Date(cursor.getTime() + rint(4, 30) * 3600 * 1000);
    history.push({
      previousState: prev,
      newState: flow[i],
      changedBy: i === 1 ? employeeId : (i >= 2 ? driverId : employeeId),
      changeReason: i === 1 ? "تم استلام الطلب من المتجر" : i === 2 ? "الطلب في الطريق مع المندوب" : "تم التسليم للعميل",
      changedAt: cursor,
    });
    prev = flow[i];
  }
  return history;
}

async function run() {
  await connectDB();

  console.log("clearing collections...");
  await Promise.all([
    User.deleteMany({}), Order.deleteMany({}), City.deleteMany({}),
    Governorate.deleteMany({}), ShippingType.deleteMany({}), WeightSetting.deleteMany({}),
  ]);

  // --- geography -------------------------------------------------------
  const govDocs = {};
  for (const g of GOVERNORATES) {
    govDocs[g.govName] = await Governorate.create({
      govName: g.govName, govCode: g.govCode, isActive: true,
    });
  }
  const cityDocs = {};
  for (const [govName, cities] of Object.entries(CITIES)) {
    cityDocs[govName] = [];
    for (const [cityName, cost] of cities) {
      const c = await City.create({
        cityName, governorate: govDocs[govName]._id, shippingCost: cost, isActive: true,
      });
      cityDocs[govName].push(c);
    }
  }

  // --- shipping types + weight rules -----------------------------------
  const shippingTypes = await ShippingType.create([
    { name: "توصيل عادي", adjustmentAmount: 0, minDeliveryDays: 2, maxDeliveryDays: 4, description: "التوصيل القياسي داخل المحافظة", isActive: true },
    { name: "توصيل سريع", adjustmentAmount: 25, minDeliveryDays: 1, maxDeliveryDays: 2, description: "أولوية في الشحن والتسليم", isActive: true },
    { name: "توصيل نفس اليوم", adjustmentAmount: 45, minDeliveryDays: 1, maxDeliveryDays: 1, description: "الطلب يتسلم في نفس يوم الاستلام", isActive: true },
    { name: "شحن اقتصادي", adjustmentAmount: -10, minDeliveryDays: 3, maxDeliveryDays: 6, description: "أرخص سعر للتوصيل مع مدة أطول", isActive: true },
  ]);
  await WeightSetting.create({ defaultWeightLimit: 10, extraKgCost: 7, villageDeliveryCost: 15 });

  // --- staff accounts ---------------------------------------------------
  const admin = await User.create({
    userType: "admin", fullName: "أحمد مجدي", email: "ahmedmagdee04@gmail.com",
    password: DEMO_PASSWORD, phone: phone(),
    address: "12 شارع الجمهورية", governorate: "القاهرة", city: "مدينة نصر",
  });
  const employee1 = await User.create({
    userType: "employee", fullName: "هند سامي", email: "employee@wassaley.com",
    password: DEMO_PASSWORD, phone: phone(),
    address: "8 شارع الجيش", governorate: "القاهرة", city: "المعادي",
  });
  const employee2 = await User.create({
    userType: "employee", fullName: "أيمن الشريف", email: "employee2@wassaley.com",
    password: DEMO_PASSWORD, phone: phone(),
    address: "22 شارع النصر", governorate: "الجيزة", city: "الدقي",
  });

  const merchant1 = await User.create({
    userType: "merchant", fullName: "شركة النور للتجارة", email: "merchant@wassaley.com",
    password: DEMO_PASSWORD, phone: phone(), storeName: "متجر النور",
    address: "5 شارع التحرير", governorate: "القاهرة", city: "مصر الجديدة",
  });
  const merchant2 = await User.create({
    userType: "merchant", fullName: "مؤسسة الأمانة", email: "merchant2@wassaley.com",
    password: DEMO_PASSWORD, phone: phone(), storeName: "أمانة ستور",
    address: "18 شارع الهرم", governorate: "الجيزة", city: "فيصل",
  });

  const driverSpecs = [
    ["كريم فتحي", "karim", "الجيزة", ["الدقي", "المهندسين", "6 أكتوبر"]],
    ["محمود عادل", "mahmoud", "القاهرة", ["مدينة نصر", "المعادي", "مصر الجديدة"]],
    ["سيد إبراهيم", "sayed", "الاسكندرية", ["سموحة", "المنتزه", "العجمي"]],
    ["ياسر عبد الحميد", "yasser", "الشرقية", ["الزقازيق", "بلبيس"]],
  ];
  const drivers = [];
  for (const [name, mail, govName, cities] of driverSpecs) {
    drivers.push(await User.create({
      userType: "courier", fullName: name,
      email: `${mail}@wassaley.com`,
      password: DEMO_PASSWORD, phone: phone(),
      address: "عنوان المندوب", governorate: govName, city: cities[0],
      assignedCities: cities.map((c) => ({ governorate: govName, city: c })),
      isAvailable: rnd() > 0.25,
    }));
  }

  // --- orders -----------------------------------------------------------
  const orders = [];
  const today = new Date();
  const DAYS = 21;
  let sequence = 1000;

  for (let day = 0; day < DAYS; day++) {
    // today has the most traffic, weekends a bit less
    let count;
    if (day === 0) count = rint(7, 10);
    else if (day === 1) count = rint(5, 8);
    else count = rint(2, 6);

    for (let i = 0; i < count; i++) {
      const govName = pick(Object.keys(CITIES));
      const city = pick(cityDocs[govName]);
      const shippingType = pick(shippingTypes);
      const isVillage = rnd() < 0.12;
      const { products, totalWeight } = buildProducts();

      const extraKg = totalWeight > 10 ? (totalWeight - 10) * 7 : 0;
      const villageCost = isVillage ? 15 : 0;
      const orderCost = Math.round(city.shippingCost + extraKg + shippingType.adjustmentAmount + villageCost);

      const created = new Date(today);
      created.setDate(created.getDate() - day);
      created.setHours(rint(9, 21), rint(0, 59), rint(0, 59), 0);

      const status = statusForAge(day);
      const driver = pick(drivers);
      const creator = rnd() < 0.6 ? merchant1 : merchant2;
      const assignedDriver = ["On the Way", "Delivered"].includes(status) ? driver._id : undefined;
      const history = historyFor(status, creator._id, employee1._id, driver._id, created);

      const lastChange = history.length ? history[history.length - 1].changedAt : created;
      const updated = status === "Delivered" && day === 0
        ? new Date(created.getTime() + 3 * 3600 * 1000)
        : lastChange;

      sequence += 1;
      orders.push({
        orderNumber: `WSL-${String(sequence)}`,
        orderType: pick(["استلام من المتجر", "من الباب للباب", "من المستودع"]),
        customerName: pick(CUSTOMERS),
        customerPhone1: phone(),
        customerEmail: `customer${sequence}@example.com`,
        governorate: govName,
        city: city.cityName,
        village: isVillage ? `كفر ${city.cityName}` : undefined,
        street: `${rint(1, 90)} ${pick(STREETS)}`,
        isVillageDelivery: isVillage,
        shippingType: shippingType.name,
        paymentType: pick(["واجبة التحصيل", "دفع مقدم", "طرد مقابل طرد"]),
        branch: GOVERNORATES.find((g) => g.govName === govName).branch,
        products,
        totalWeight,
        orderCost,
        status,
        stateHistory: history,
        notes: rnd() < 0.15 ? "العميل يفضل التوصيل بعد العصر" : undefined,
        createdBy: creator._id,
        assignedDriver,
        driverStatus: status === "Delivered" ? "delivered" : status === "On the Way" ? "in-transit" : "pending",
        createdAt: created,
        updatedAt: updated,
      });
    }
  }

  await Order.insertMany(orders, { timestamps: false });

  const counts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  console.log(`seeded: ${Object.keys(govDocs).length} governorates, ${orders.length} orders`);
  console.log("status mix:", counts);
  console.log("logins: admin@wassaley.com / employee@wassaley.com / merchant@wassaley.com / couriers (password Demo@2026)");
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("seed failed:", err);
  try { await mongoose.connection.close(); } catch (e) {}
  process.exit(1);
});
