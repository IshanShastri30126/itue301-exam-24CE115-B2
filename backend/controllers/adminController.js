const bcrypt = require('bcrypt');
const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');

/**
 * GET /api/v1/admin/users
 * Admin-only: lists all users (customers, agents, admins).
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await Customer.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/admin/agents
 * Admin-only: creates a new delivery agent account.
 */
const createAgent = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Agent password must be at least 6 characters long.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const agent = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'agent',
    });

    return res.status(201).json({
      success: true,
      user: {
        _id: agent._id,
        name: agent.name,
        email: agent.email,
        phone: agent.phone,
        role: agent.role,
        createdAt: agent.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/v1/admin/users/:id
 * Admin-only: removes an agent or customer account.
 */
const removeUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own active admin account.',
      });
    }

    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Removed ${deleted.role} account (${deleted.email}).`,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/admin/users/:id/password
 * Admin-only: resets/updates the password credential of any agent or customer.
 */
const resetUserPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body || {};
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await Customer.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Password updated for ${user.name} (${user.email}).`,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/admin/analytics
 * Admin-only: returns financial metrics, agent-wise performance, hubs, and all parcels.
 */
const getAnalytics = async (req, res, next) => {
  try {
    const [parcels, agents, hubs] = await Promise.all([
      Parcel.find()
        .sort({ createdAt: -1 })
        .populate('originHubId', 'name city')
        .populate('customerId', 'name email')
        .populate('updatedByAgentId', 'name email')
        .lean(),
      Customer.find({ role: 'agent' }).sort({ name: 1 }).lean(),
      Hub.find().sort({ name: 1 }).lean(),
    ]);

    let totalRevenue = 0;
    let expressRevenue = 0;
    let standardRevenue = 0;
    let cancelledValue = 0;
    let deliveredCount = 0;
    let activeCount = 0;

    const agentMap = new Map();
    agents.forEach((a) => {
      agentMap.set(a._id.toString(), {
        agentId: a._id,
        name: a.name,
        email: a.email,
        phone: a.phone,
        parcelsHandled: 0,
        deliveredCount: 0,
        revenueHandled: 0,
      });
    });

    parcels.forEach((p) => {
      const charge = Number(p.charge) || 0;
      if (p.status === 'cancelled') {
        cancelledValue += charge;
      } else {
        totalRevenue += charge;
        if (p.serviceType === 'express') {
          expressRevenue += charge;
        } else {
          standardRevenue += charge;
        }
      }

      if (p.status === 'delivered') {
        deliveredCount += 1;
      } else if (p.status !== 'cancelled') {
        activeCount += 1;
      }

      if (p.updatedByAgentId?._id) {
        const key = p.updatedByAgentId._id.toString();
        const entry = agentMap.get(key);
        if (entry) {
          entry.parcelsHandled += 1;
          if (p.status === 'delivered') entry.deliveredCount += 1;
          if (p.status !== 'cancelled') entry.revenueHandled += charge;
        }
      }
    });

    const billableCount = parcels.length - parcels.filter((p) => p.status === 'cancelled').length;
    const avgOrderValue = billableCount > 0 ? Math.round(totalRevenue / billableCount) : 0;

    return res.status(200).json({
      success: true,
      financials: {
        totalRevenue,
        expressRevenue,
        standardRevenue,
        cancelledValue,
        avgOrderValue,
        totalParcels: parcels.length,
        deliveredCount,
        activeCount,
      },
      agentStats: Array.from(agentMap.values()),
      hubs,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllUsers,
  createAgent,
  removeUser,
  resetUserPassword,
  getAnalytics,
};
