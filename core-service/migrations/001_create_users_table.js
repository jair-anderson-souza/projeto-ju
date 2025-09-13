exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('email').unique().notNullable();
    table.string('password').notNullable();
    table.string('first_name').notNullable();
    table.string('last_name').notNullable();
    table.string('headline', 255);
    table.text('summary');
    table.string('profile_image_url');
    table.string('location');
    table.string('industry');
    table.date('date_of_birth');
    table.enum('status', ['active', 'inactive', 'suspended']).defaultTo('active');
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('users');
};
