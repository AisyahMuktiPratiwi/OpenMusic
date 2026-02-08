export function up(pgm) {
  pgm.createTable('authentications', {
    token: {
      type: 'TEXT',
      primaryKey: true,
      notNull: true,
    },
    created_at: {
      type: 'TEXT',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });
}

export function down(pgm) {
  pgm.dropTable('authentications');
}