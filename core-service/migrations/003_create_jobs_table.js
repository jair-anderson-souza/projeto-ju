exports.up = function(knex) {
  return knex.schema.createTable('jobs', function(table) {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.text('description').notNullable();
    table.integer('company_id').unsigned().notNullable();
    table.string('location');
    table.enum('employment_type', ['full-time', 'part-time', 'contract', 'internship', 'temporary']);
    table.enum('experience_level', ['entry', 'mid', 'senior', 'executive']);
    table.decimal('salary_min', 10, 2);
    table.decimal('salary_max', 10, 2);
    table.enum('status', ['active', 'closed', 'draft']).defaultTo('active');
    table.date('application_deadline');
    table.timestamps(true, true);
    
    table.foreign('company_id').references('companies.id').onDelete('CASCADE');
    table.index(['company_id', 'status']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('jobs');
};
