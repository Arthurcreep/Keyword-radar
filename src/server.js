require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');
const keywordRoutes = require('./routes/keyword.routes');
const PORT = process.env.PORT || 3000;
app.use('/api/keywords', keywordRoutes);
const start = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
