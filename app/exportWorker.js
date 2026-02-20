const fs = require('fs');
const pool = require('./db');
const { updateJob } = require('./jobManager');

async function processExport(jobId) {
  const job = require('./jobManager').getJob(jobId);
  const client = await pool.connect();

  try {
    job.status = 'processing';

    const filePath = `${process.env.EXPORT_STORAGE_PATH}/export_${jobId}.csv`;
    const writeStream = fs.createWriteStream(filePath);

    await client.query('BEGIN');
    await client.query('DECLARE user_cursor CURSOR FOR SELECT * FROM users');

    const chunkSize = 1000;

    while (true) {
      const res = await client.query(`FETCH ${chunkSize} FROM user_cursor`);
      if (res.rows.length === 0) break;

      for (const row of res.rows) {
        if (!writeStream.write(Object.values(row).join(',') + '\n')) {
          await new Promise(resolve => writeStream.once('drain', resolve));
        }
        job.processedRows++;
      }
    }

    writeStream.end();
    await client.query('COMMIT');

    updateJob(jobId, {
      status: 'completed',
      completedAt: new Date()
    });

  } catch (err) {
    updateJob(jobId, { status: 'failed', error: err.message });
  } finally {
    client.release();
  }
}

module.exports = processExport;