const { Destination } = require('../models');

const { Op } = require('sequelize');

exports.getDestinations = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    // Pagination
    const offset = (page - 1) * limit;

    // Searching
    let whereClause = {};
    if (search) {
      whereClause = {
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
    const destination = await Destination.create(req.body);
    res.status(201).json({ success: true, data: destination });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateDestination = async (req, res) => {
  try {
    const destination = await Destination.findByPk(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found' });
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
    await destination.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
