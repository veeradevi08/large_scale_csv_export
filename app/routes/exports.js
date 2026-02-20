const fs = require('fs');
const zlib = require('zlib');
const processExport = require('../exportWorker');
const { createJob, getJob } = require('../jobManager');

module.exports = async function (fastify) {

  fastify.post('/exports/csv', async (req, reply) => {
    const jobId = createJob(req.query);
    processExport(jobId);
    return reply.code(202).send({ exportId: jobId, status: 'pending' });
  });

  fastify.get('/exports/:id/status', async (req, reply) => {
    const job = getJob(req.params.id);
    if (!job) return reply.code(404).send();

    return {
      exportId: job.id,
      status: job.status,
      progress: {
        totalRows: job.totalRows,
        processedRows: job.processedRows,
        percentage: job.totalRows
          ? (job.processedRows / job.totalRows) * 100
          : 0
      },
      error: job.error,
      createdAt: job.createdAt,
      completedAt: job.completedAt || null
    };
  });

  fastify.get('/exports/:id/download', async (req, reply) => {
    const job = getJob(req.params.id);
    if (!job || job.status !== 'completed') {
      return reply.code(404).send();
    }

    const filePath = `${process.env.EXPORT_STORAGE_PATH}/export_${job.id}.csv`;

    if (req.headers['accept-encoding']?.includes('gzip')) {
      reply.header('Content-Encoding', 'gzip');
      return fs.createReadStream(filePath).pipe(zlib.createGzip());
    }

    reply.header('Content-Type', 'text/csv');
    reply.header('Accept-Ranges', 'bytes');
    return fs.createReadStream(filePath);
  });

};