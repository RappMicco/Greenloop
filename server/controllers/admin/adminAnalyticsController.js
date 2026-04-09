import PickupRequest from "../../models/pickupRequestModel.js";
import Collector from "../../models/collectorModel.js";
import Truck from "../../models/truckModel.js";
import Resident from "../../models/residentModel.js";
import "../../models/userModel.js"; // ADDED: needed for populate/lookup reference
import Payment from "../../models/paymentModel.js"; // ADDED: for revenue analytics

const isLGU = (req) => req.user?.role === "lgu";

// ADDED: reusable statuses for open / actionable requests
const OPEN_REQUEST_STATUSES = ["pending", "assigned", "en_route"];

// ADDED: helper to get today's date range safely
const getTodayRange = () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  return { todayStart, todayEnd };
};

// ADDED: helper to format current billing month as YYYY-MM
const getBillingMonth = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

// DASHBOARD SUMMARY
// CHANGED: dashboard is now focused on operational / actionable items
export const getDashboardSummary = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { todayStart, todayEnd } = getTodayRange();

    // ADDED: requests submitted today
    const totalRequestsTodayPromise = PickupRequest.countDocuments({
      createdAt: {
        $gte: todayStart,
        $lte: todayEnd,
      },
    });

    // ADDED: pickups scheduled for today based on preferredPickupDate
    const scheduledPickupsTodayPromise = PickupRequest.countDocuments({
      preferredPickupDate: {
        $gte: todayStart,
        $lte: todayEnd,
      },
      status: { $in: OPEN_REQUEST_STATUSES },
    });

    // ADDED: all active/open requests
    const openRequestsPromise = PickupRequest.countDocuments({
      status: { $in: OPEN_REQUEST_STATUSES },
    });

    // CHANGED: overdue now uses preferredPickupDate instead of createdAt
    const overdueRequestsPromise = PickupRequest.countDocuments({
      preferredPickupDate: { $lt: todayStart },
      status: { $in: OPEN_REQUEST_STATUSES },
    });

    // ADDED: requests still waiting for assignment
    const unassignedRequestsPromise = PickupRequest.countDocuments({
      status: "pending",
      assignedCollector: null,
      assignedTruck: null,
    });

    // ADDED: assigned but not yet en route
    const assignedRequestsPromise = PickupRequest.countDocuments({
      status: "assigned",
    });

    // ADDED: currently being handled
    const enRouteRequestsPromise = PickupRequest.countDocuments({
      status: "en_route",
    });

    // ADDED: active collectors available for new assignment
    const availableCollectorsPromise = Collector.countDocuments({
      isActive: true,
      assignedTruck: null,
    });

    // ADDED: total active collectors
    const activeCollectorsPromise = Collector.countDocuments({
      isActive: true,
    });

    // ADDED: dispatch-ready trucks
    const availableTrucksPromise = Truck.countDocuments({
      status: "available",
    });

    // ADDED: trucks currently assigned/in use
    const inUseTrucksPromise = Truck.countDocuments({
      status: "in_use",
    });

    // ADDED: trucks blocked due to maintenance
    const maintenanceTrucksPromise = Truck.countDocuments({
      status: "maintenance",
    });

    const [
      totalRequestsToday,
      scheduledPickupsToday,
      openRequests,
      overdueRequests,
      unassignedRequests,
      assignedRequests,
      enRouteRequests,
      availableCollectors,
      activeCollectors,
      availableTrucks,
      inUseTrucks,
      maintenanceTrucks,
    ] = await Promise.all([
      totalRequestsTodayPromise,
      scheduledPickupsTodayPromise,
      openRequestsPromise,
      overdueRequestsPromise,
      unassignedRequestsPromise,
      assignedRequestsPromise,
      enRouteRequestsPromise,
      availableCollectorsPromise,
      activeCollectorsPromise,
      availableTrucksPromise,
      inUseTrucksPromise,
      maintenanceTrucksPromise,
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalRequestsToday,
        scheduledPickupsToday,
        openRequests,
        overdueRequests,
        unassignedRequests,
        assignedRequests,
        enRouteRequests,
        availableCollectors,
        activeCollectors,
        availableTrucks,
        inUseTrucks,
        maintenanceTrucks,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// DASHBOARD ANALYTICS
// CHANGED: analytics is now historical / performance / trend focused
export const getDashboardAnalytics = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ADDED: current billing month for payment analytics
    const billingMonth = getBillingMonth();

    const [
      // ADDED: overall totals
      totalRequests,
      pendingRequests,
      assignedRequests,
      enRouteRequests,
      completedRequests,
      cancelledRequests,

      // ADDED: collector/truck totals
      totalCollectors,
      activeCollectors,
      inactiveCollectors,
      availableCollectors,

      totalTrucks,
      availableTrucks,
      inUseTrucks,
      maintenanceTrucks,

      // ADDED: grouped analytics
      requestsByStatus,
      requestsByWasteType,
      requestsByPickupMode,

      // ADDED: daily trends
      dailyRequestsCreated,
      dailyScheduledPickups,
      dailyCompletedRequests,

      // ADDED: top collectors
      topCollectorsRaw,

      // ADDED: timing metrics
      assignmentTimeData,
      completionTimeData,

      // ADDED: barangay demand analytics
      requestsByBarangayRaw,

      // ADDED: payment analytics
      paidPaymentsThisMonth,
    ] = await Promise.all([
      PickupRequest.countDocuments(),
      PickupRequest.countDocuments({ status: "pending" }),
      PickupRequest.countDocuments({ status: "assigned" }),
      PickupRequest.countDocuments({ status: "en_route" }),
      PickupRequest.countDocuments({ status: "completed" }),
      PickupRequest.countDocuments({ status: "cancelled" }),

      Collector.countDocuments(),
      Collector.countDocuments({ isActive: true }),
      Collector.countDocuments({ isActive: false }),
      Collector.countDocuments({
        isActive: true,
        assignedTruck: null,
      }),

      Truck.countDocuments(),
      Truck.countDocuments({ status: "available" }),
      Truck.countDocuments({ status: "in_use" }),
      Truck.countDocuments({ status: "maintenance" }),

      PickupRequest.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      PickupRequest.aggregate([
        {
          $group: {
            _id: "$wasteType",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      PickupRequest.aggregate([
        {
          $group: {
            _id: "$pickupMode",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // ADDED: request creation trend
      PickupRequest.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // ADDED: scheduled pickup demand trend
      PickupRequest.aggregate([
        {
          $match: {
            preferredPickupDate: { $ne: null },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$preferredPickupDate",
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // ADDED: completion trend
      PickupRequest.aggregate([
        {
          $match: {
            completedAt: { $ne: null },
            status: "completed",
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$completedAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // CHANGED: top collectors should be based on completed pickups
      PickupRequest.aggregate([
        {
          $match: {
            status: "completed",
            assignedCollector: { $ne: null },
          },
        },
        {
          $group: {
            _id: "$assignedCollector",
            completedCount: { $sum: 1 },
          },
        },
        { $sort: { completedCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "collectors",
            localField: "_id",
            foreignField: "_id",
            as: "collector",
          },
        },
        { $unwind: "$collector" },
        {
          $lookup: {
            from: "users",
            localField: "collector.user",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: "$user" },
        {
          $project: {
            _id: 1,
            completedCount: 1,
            collectorName: {
              $concat: ["$user.firstName", " ", "$user.lastName"],
            },
          },
        },
      ]),

      // ADDED: average assignment speed
      PickupRequest.aggregate([
        {
          $match: {
            assignedAt: { $ne: null },
            createdAt: { $ne: null },
          },
        },
        {
          $project: {
            assignmentTimeMs: {
              $subtract: ["$assignedAt", "$createdAt"],
            },
          },
        },
        {
          $group: {
            _id: null,
            averageAssignmentTimeMs: { $avg: "$assignmentTimeMs" },
          },
        },
      ]),

      // ADDED: average completion speed
      PickupRequest.aggregate([
        {
          $match: {
            completedAt: { $ne: null },
            createdAt: { $ne: null },
            status: "completed",
          },
        },
        {
          $project: {
            completionTimeMs: {
              $subtract: ["$completedAt", "$createdAt"],
            },
          },
        },
        {
          $group: {
            _id: null,
            averageCompletionTimeMs: { $avg: "$completionTimeMs" },
          },
        },
      ]),

      // ADDED: requests by barangay using Resident model
      PickupRequest.aggregate([
        {
          $lookup: {
            from: "residents",
            localField: "resident",
            foreignField: "_id",
            as: "residentData",
          },
        },
        { $unwind: "$residentData" },
        {
          $group: {
            _id: "$residentData.address.barangay",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // ADDED: paid payments for current billing month
      Payment.find({
        billingMonth,
        status: "paid",
      }).select("resident amount"),
    ]);

    // ADDED: unique paid resident count for current billing month
    const paidResidentsThisMonth = new Set(
      paidPaymentsThisMonth
        .filter((payment) => payment.resident)
        .map((payment) => payment.resident.toString())
    ).size;

    // ADDED: total revenue collected for current billing month
    const revenueThisMonth = paidPaymentsThisMonth.reduce(
      (total, payment) => total + (payment.amount || 0),
      0
    );

    // ADDED: count pickup requests made by paid residents this month
    const paidResidentIdsThisMonth = [
      ...new Set(
        paidPaymentsThisMonth
          .filter((payment) => payment.resident)
          .map((payment) => payment.resident.toString())
      ),
    ];

    // ADDED: restrict to current month requests only
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date();
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);
    endOfMonth.setDate(0);
    endOfMonth.setHours(23, 59, 59, 999);

    const priorityRequestsThisMonth = await PickupRequest.countDocuments({
      resident: { $in: paidResidentIdsThisMonth },
      createdAt: {
        $gte: startOfMonth,
        $lte: endOfMonth,
      },
    });

    // ADDED: safe derived metrics
    const completionRate =
      totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

    const cancellationRate =
      totalRequests > 0 ? (cancelledRequests / totalRequests) * 100 : 0;

    let averageAssignmentTimeHours = 0;
    if (
      assignmentTimeData.length > 0 &&
      assignmentTimeData[0].averageAssignmentTimeMs
    ) {
      averageAssignmentTimeHours =
        assignmentTimeData[0].averageAssignmentTimeMs / (1000 * 60 * 60);
    }

    let averageCompletionTimeHours = 0;
    if (
      completionTimeData.length > 0 &&
      completionTimeData[0].averageCompletionTimeMs
    ) {
      averageCompletionTimeHours =
        completionTimeData[0].averageCompletionTimeMs / (1000 * 60 * 60);
    }

    // ADDED: truck utilization rate
    const truckUtilizationRate =
      totalTrucks > 0 ? (inUseTrucks / totalTrucks) * 100 : 0;

    // ADDED: collector utilization rate
    const collectorUtilizationRate =
      activeCollectors > 0
        ? ((activeCollectors - availableCollectors) / activeCollectors) * 100
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalRequests,
          pendingRequests,
          assignedRequests,
          enRouteRequests,
          completedRequests,
          cancelledRequests,

          totalCollectors,
          activeCollectors,
          inactiveCollectors,
          availableCollectors,

          totalTrucks,
          availableTrucks,
          inUseTrucks,
          maintenanceTrucks,

          billingMonth, // ADDED
          paidResidentsThisMonth, // ADDED
          priorityRequestsThisMonth, // ADDED
          revenueThisMonth, // ADDED

          completionRate: Number(completionRate.toFixed(2)), // ADDED
          cancellationRate: Number(cancellationRate.toFixed(2)), // ADDED
          truckUtilizationRate: Number(truckUtilizationRate.toFixed(2)), // ADDED
          collectorUtilizationRate: Number(
            collectorUtilizationRate.toFixed(2)
          ), // ADDED

          averageAssignmentTimeHours: Number(
            averageAssignmentTimeHours.toFixed(2)
          ), // ADDED
          averageCompletionTimeHours: Number(
            averageCompletionTimeHours.toFixed(2)
          ), // ADDED
        },

        requestsByStatus,
        requestsByWasteType,
        requestsByPickupMode,

        dailyRequestsCreated: dailyRequestsCreated.map((item) => ({
          date: item._id,
          count: item.count,
        })), // CHANGED

        dailyScheduledPickups: dailyScheduledPickups.map((item) => ({
          date: item._id,
          count: item.count,
        })), // ADDED

        dailyCompletedRequests: dailyCompletedRequests.map((item) => ({
          date: item._id,
          count: item.count,
        })), // ADDED

        topCollectors: topCollectorsRaw,

        requestsByBarangay: requestsByBarangayRaw.map((item) => ({
          barangay: item._id || "Unknown",
          count: item.count,
        })), // ADDED
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard analytics:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};