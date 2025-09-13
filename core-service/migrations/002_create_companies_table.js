exports.up = function(knex) {
  return knex.schema.createTable('companies', function(table) {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.text('description');
    table.string('industry');
    table.string('website');
    table.string('logo_url');
    table.string('location');
    table.enum('size', ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']);
    table.date('founded_date');
    table.enum('status', ['active', 'inactive']).defaultTo('active');
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('companies');
};
