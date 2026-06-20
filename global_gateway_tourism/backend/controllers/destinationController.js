const { Destination } = require('../models');

const { Op } = require('sequelize');

exports.getDestinations = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, adminId } = req.query;
    
    // Pagination
    const offset = (page - 1) * limit;

    // Searching
    let whereClause = {};
    if (adminId) whereClause.AdminID = adminId;
    
    if (search) {
      whereClause = {
        ...whereClause,
        [Op.or]: [
          { CityName: { [Op.like]: `%${search}%` } },
          { Country: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    const { count, rows: destinations } = await Destination.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['DestinationID', 'DESC']]
    });

    res.status(200).json({ 
      success: true, 
      data: destinations,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDestination = async (req, res) => {
  try {
    const destination = await Destination.findByPk(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found' });
    res.status(200).json({ success: true, data: destination });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createDestination = async (req, res) => {
  try {
    const destination = await Destination.create({
      ...req.body,
      AdminID: req.user.id
    });
    res.status(201).json({ success: true, data: destination });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateDestination = async (req, res) => {
  try {
    const destination = await Destination.findByPk(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found' });
    if (destination.AdminID && destination.AdminID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this destination' });
    }
    await destination.update(req.body);
    res.status(200).json({ success: true, data: destination });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteDestination = async (req, res) => {
  try {
    const destination = await Destination.findByPk(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found' });
    if (destination.AdminID && destination.AdminID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this destination' });
    }
    await destination.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
