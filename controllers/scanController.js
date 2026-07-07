const { resolveTarget, scanPorts } = require('../services/nmapScanner');

exports.scan = async (req, res) => {
  const { target, ports, timeout, concurrency } = req.body;
  if (!target) return res.status(400).json({ error: 'target required' });
  try {
    const resolved = await resolveTarget(target);
    const portList = Array.isArray(ports) && ports.length ? ports : [21,22,23,25,53,80,110,143,443,445,3306,3389,5900,8080];
    const results = await scanPorts(resolved.address, portList, timeout || 2000, concurrency || 100);
    res.json({ target, address: resolved.address, results });
  } catch (err) {
    const status = err.message?.startsWith('Unable to resolve target') ? 400 : 500;
    res.status(status).json({ error: err.message || 'Scan failed' });
  }
};
