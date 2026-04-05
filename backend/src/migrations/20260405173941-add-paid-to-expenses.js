'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('expenses', 'type', {
      type: Sequelize.STRING,
      allowNull: true
    });
    
    await queryInterface.addColumn('expenses', 'recurrence', {
      type: Sequelize.STRING,
      allowNull: true
    });
    
    await queryInterface.addColumn('expenses', 'loggedAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
    
    await queryInterface.addColumn('expenses', 'startedAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
    
    await queryInterface.addColumn('expenses', 'dueDate', {
      type: Sequelize.DATE,
      allowNull: true
    });
    
    await queryInterface.addColumn('expenses', 'isPaid', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('expenses', 'isPaid');
    await queryInterface.removeColumn('expenses', 'dueDate');
    await queryInterface.removeColumn('expenses', 'startedAt');
    await queryInterface.removeColumn('expenses', 'loggedAt');
    await queryInterface.removeColumn('expenses', 'recurrence');
    await queryInterface.removeColumn('expenses', 'type');
  }
};
