const os = require('os');

function getCpuInfo() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;

  for (const cpu of cpus) {
    for (const type in cpu.times) {
      total += cpu.times[type];
    }
    idle += cpu.times.idle;
  }

  return { idle, total };
}

function monitorCpuUsage(threshold = 70, intervalMs = 2000) {
  let startMeasure = getCpuInfo();

  setInterval(() => {
    const endMeasure = getCpuInfo();
    const idleDiff = endMeasure.idle - startMeasure.idle;
    const totalDiff = endMeasure.total - startMeasure.total;

    startMeasure = endMeasure;

    if (totalDiff === 0) return;

    const usagePercentage = 100 - Math.round((100 * idleDiff) / totalDiff);
    console.log(`Current CPU Usage: ${usagePercentage}%`);

    if (usagePercentage >= threshold) {
      console.warn(`CPU usage (${usagePercentage}%) hit ${threshold}%. Exiting so PM2 restarts server...`);
      process.exit(1); // PM2 automatically detects this exit and restarts the app
    }
  }, intervalMs);
}

module.exports = monitorCpuUsage;
