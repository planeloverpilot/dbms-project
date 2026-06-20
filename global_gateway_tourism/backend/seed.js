const { User, Destination, Tour } = require('./models');
const bcrypt = require('bcryptjs');

const seedDB = async () => {
  try {
    console.log('Seeding database...');
    
    // Create an Admin User
    let admin = await User.findOne({ where: { EmailAddress: 'admin@globalgateway.com' } });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const PasswordHash = await bcrypt.hash('admin123', salt);
      admin = await User.create({
        FullName: 'System Admin',
        EmailAddress: 'admin@globalgateway.com',
        PasswordHash,
        PhoneNumber: '1234567890',
        AccountRole: 'Admin' // Bypassing our controller restriction by inserting directly
      });
      console.log('Admin user created (admin@globalgateway.com / admin123)');
    }

    // Create Destinations
    const dest1 = await Destination.create({
      Country: 'Japan',
      CityName: 'Tokyo',
      Description: 'Experience the perfect blend of ultra-modern living and traditional culture.',
      PopularityIndex: 9.8
    });

    const dest2 = await Destination.create({
      Country: 'Switzerland',
      CityName: 'Zurich',
      Description: 'Explore the pristine Alps and serene lakes of Switzerland.',
      PopularityIndex: 9.5
    });

    const dest3 = await Destination.create({
      Country: 'Egypt',
      CityName: 'Cairo',
      Description: 'Discover the ancient pyramids and the mighty Nile river.',
      PopularityIndex: 8.9
    });

    // Create Tours
    await Tour.create({
      HostID: admin.UserID,
      DestinationID: dest1.DestinationID,
      TourTitle: 'Tokyo Neon & Temples',
      Description: 'A 7-day deep dive into the electric city of Tokyo and ancient Kyoto.',
      DurationInDays: 7,
      PricePerPerson: 1800.00,
      MaxCapacity: 15
    });

    await Tour.create({
      HostID: admin.UserID,
      DestinationID: dest2.DestinationID,
      TourTitle: 'Swiss Alps Adventure',
      Description: 'Hike through the breathtaking Swiss Alps, enjoying fondue and scenic train rides.',
      DurationInDays: 10,
      PricePerPerson: 2500.00,
      MaxCapacity: 10
    });

    await Tour.create({
      HostID: admin.UserID,
      DestinationID: dest3.DestinationID,
      TourTitle: 'Mysteries of the Pharaohs',
      Description: 'A 5-day guided tour of the Great Pyramids and the Sphinx.',
      DurationInDays: 5,
      PricePerPerson: 1200.00,
      MaxCapacity: 20
    });

    console.log('Sample Destinations and Tours added!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding DB:', err);
    process.exit(1);
  }
};

seedDB();
