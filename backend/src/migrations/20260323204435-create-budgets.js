'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('budgets', {
      userEmail: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
        references: { model: 'users', key: 'email' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      category: { type: Sequelize.STRING, allowNull: false, primaryKey: true },
      budget: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      spent: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      exceeded: { type: Sequelize.BOOLEAN, allowNull: false },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('budgets');
  }
};
