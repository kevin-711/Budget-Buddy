'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // This updates every existing row to true
    await queryInterface.sequelize.query(
      'UPDATE expenses SET "isPaid" = true;'
    );
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      'UPDATE expenses SET "isPaid" = false;'
    );
  }
};
