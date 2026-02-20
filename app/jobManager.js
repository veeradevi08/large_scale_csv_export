const { v4: uuidv4 } = require('uuid');

const jobs = new Map();

function createJob(filters) {
  const id = uuidv4();
  jobs.set(id, {
    id,
    status: 'pending',
    filters,
    createdAt: new Date(),
    processedRows: 0,
    totalRows: 0,
    error: null
  });
  return id;
}

function getJob(id) {
  return jobs.get(id);
}

function updateJob(id, data) {
  Object.assign(jobs.get(id), data);
}

function deleteJob(id) {
  jobs.delete(id);
}

module.exports = { createJob, getJob, updateJob, deleteJob };