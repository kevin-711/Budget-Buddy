'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('incomes', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      name: { type: Sequelize.STRING, allowNull: false },
      date: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      isRecurring: { type: Sequelize.BOOLEAN, defaultValue: false },
      frequency: { type: Sequelize.STRING, allowNull: true },
      userEmail: {
        type: Sequelize.STRING,
        allowNull: false,
        references: { model: 'users', key: 'email' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('incomes');
  }
};
