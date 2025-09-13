exports.up = function(knex) {
  return knex.schema.createTable('messages', function(table) {
    table.increments('id').primary();
    table.integer('sender_id').unsigned().notNullable();
    table.integer('recipient_id').unsigned().notNullable();
    table.text('content').notNullable();
    table.json('attachments'); // Array of attachment URLs
    table.boolean('is_read').defaultTo(false);
    table.datetime('read_at');
    table.enum('status', ['sent', 'delivered', 'deleted']).defaultTo('sent');
    table.timestamps(true, true);
    
    table.foreign('sender_id').references('users.id').onDelete('CASCADE');
    table.foreign('recipient_id').references('users.id').onDelete('CASCADE');
    table.index(['sender_id', 'recipient_id', 'created_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('messages');
};
