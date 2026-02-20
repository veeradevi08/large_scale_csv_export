module.exports = async function (fastify) {
  fastify.get('/health', async () => {
    return { status: 'ok' };
  });
};