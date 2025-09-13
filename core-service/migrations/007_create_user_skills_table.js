exports.up = function(knex) {
  return knex.schema.createTable('user_skills', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.string('skill_name').notNullable();
    table.integer('endorsements_count').defaultTo(0);
    table.timestamps(true, true);
    
    table.foreign('user_id').references('users.id').onDelete('CASCADE');
    table.unique(['user_id', 'skill_name']);
    table.index(['user_id']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('user_skills');
};
