const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize, initModels } = require('./models');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const storeRoutes = require('./routes/store');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/store', storeRoutes);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    initModels();
    await sequelize.sync({ alter: true });
    console.log('Database connected and models synced');

    const server = app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        const fallbackPort = Number(PORT) + 1;
        console.warn(`Port ${PORT} is already in use. Trying port ${fallbackPort} instead.`);
        app.listen(fallbackPort, () => {
          console.log(`Server started on port ${fallbackPort}`);
        });
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}

start();
