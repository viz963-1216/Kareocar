'use strict';

const { withoutUser } = require('./_db');
const { json, handleError } = require('./_http');

exports.handler = async () => {
  try {
    const count = await withoutUser(async (client) =>
      (await client.query('select app.escalate_unacknowledged_issues() as count')).rows[0].count);
    return json(200, { ok: true, count });
  } catch (error) {
    return handleError(error);
  }
};
