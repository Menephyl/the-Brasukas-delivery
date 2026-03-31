import Order from "../models/Order.js";
import Store from "../models/Store.js";

/**
 * Recalcula métricas da loja usando agregação MongoDB (escalável).
 * @param {string|ObjectId} storeId - ID da loja
 * @returns {Promise<{ totalOrders, totalSales, todaySales, weekSales, monthSales, averageTicket }>}
 */
export const recalcStoreMetricsInternal = async (storeId) => {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);
  const startOfMonth = new Date(now);
  startOfMonth.setDate(1);

  const [result] = await Order.aggregate([
    { $match: { store: storeId, status: { $ne: "cancelled" } } },
    {
      $facet: {
        main: [
          {
            $group: {
              _id: null,
              totalOrders: { $sum: 1 },
              totalSales: { $sum: "$total" },
              todaySales: {
                $sum: { $cond: [{ $gte: ["$createdAt", startOfToday] }, "$total", 0] },
              },
              weekSales: {
                $sum: { $cond: [{ $gte: ["$createdAt", startOfWeek] }, "$total", 0] },
              },
              monthSales: {
                $sum: { $cond: [{ $gte: ["$createdAt", startOfMonth] }, "$total", 0] },
              },
            },
          },
        ],
        delivery: [
          { $match: { status: "delivered" } },
          {
            $group: {
              _id: null,
              deliveredCount: { $sum: 1 },
              avgPrepMs: { $avg: { $subtract: ["$updatedAt", "$createdAt"] } },
            },
          },
        ],
      },
    },
  ]);

  const mainData = result?.main?.[0] ?? result ?? {};
  const deliveryData = result?.delivery?.[0] ?? {};

  const totalOrders = mainData.totalOrders ?? 0;
  const totalSales = mainData.totalSales ?? 0;
  const todaySales = mainData.todaySales ?? 0;
  const weekSales = mainData.weekSales ?? 0;
  const monthSales = mainData.monthSales ?? 0;
  const deliveredCount = deliveryData.deliveredCount ?? 0;
  const avgPrepMs = deliveryData.avgPrepMs ?? 0;
  const deliveryRate =
    totalOrders > 0 ? Math.round((deliveredCount / totalOrders) * 100) : 0;
  const avgPrepTimeMinutes =
    avgPrepMs > 0 ? Math.round(avgPrepMs / (1000 * 60)) : null;

  await Store.findByIdAndUpdate(storeId, {
    totalOrders,
    totalSales,
  });

  return {
    totalOrders,
    totalSales,
    todaySales,
    weekSales,
    monthSales,
    averageTicket: totalOrders > 0 ? totalSales / totalOrders : 0,
    deliveryRate,
    avgPrepTimeMinutes,
  };
};

/**
 * Retorna dados do dashboard da loja usando agregação MongoDB (escalável).
 * Contrato mantido: { store, user, metrics, recentOrders }
 */
export const getStoreDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ message: "Loja não encontrada" });
    }

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    const startOfMonth = new Date(now);
    startOfMonth.setDate(1);

    const [aggregated] = await Order.aggregate([
      { $match: { store: store._id, status: { $ne: "cancelled" } } },
      {
        $facet: {
          metrics: [
            {
              $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                totalSales: { $sum: "$total" },
                todaySales: {
                  $sum: {
                    $cond: [{ $gte: ["$createdAt", startOfToday] }, "$total", 0],
                  },
                },
                weekSales: {
                  $sum: {
                    $cond: [{ $gte: ["$createdAt", startOfWeek] }, "$total", 0],
                  },
                },
                monthSales: {
                  $sum: {
                    $cond: [{ $gte: ["$createdAt", startOfMonth] }, "$total", 0],
                  },
                },
              },
            },
          ],
          deliveryStats: [
            { $match: { status: "delivered" } },
            {
              $group: {
                _id: null,
                deliveredCount: { $sum: 1 },
                avgPrepMs: {
                  $avg: { $subtract: ["$updatedAt", "$createdAt"] },
                },
              },
            },
          ],
          recentOrders: [
            { $sort: { createdAt: -1 } },
            { $limit: 10 },
          ],
        },
      },
    ]);

    const m = aggregated?.metrics?.[0] ?? {};
    const totalOrders = m.totalOrders ?? 0;
    const totalSales = m.totalSales ?? 0;
    const ds = aggregated?.deliveryStats?.[0] ?? {};
    const deliveredCount = ds.deliveredCount ?? 0;
    const avgPrepMs = ds.avgPrepMs ?? 0;
    const deliveryRate =
      totalOrders > 0 ? Math.round((deliveredCount / totalOrders) * 100) : 0;
    const avgPrepTimeMinutes =
      avgPrepMs > 0 ? Math.round(avgPrepMs / (1000 * 60)) : null;

    const metrics = {
      totalOrders,
      totalSales,
      todaySales: m.todaySales ?? 0,
      weekSales: m.weekSales ?? 0,
      monthSales: m.monthSales ?? 0,
      averageTicket: totalOrders > 0 ? totalSales / totalOrders : 0,
      deliveryRate,
      avgPrepTimeMinutes,
    };

    const recentOrders = aggregated?.recentOrders ?? [];

    res.json({
      store,
      user: { name: req.user?.name || "Lojista" },
      metrics,
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar dashboard" });
  }
};
