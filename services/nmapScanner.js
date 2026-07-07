const net = require('net');
const dns = require('dns').promises;

async function resolveTarget(target){
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4.test(target)) return { host: target, address: target };

  try {
    const res = await dns.lookup(target, { family: 4 });
    return { host: target, address: res.address };
  } catch (err) {
    if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
      throw new Error(`Unable to resolve target: ${target}`);
    }
    throw err;
  }
}

function scanPort(address, port, timeout=2000){
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const start = Date.now();
    socket.setTimeout(timeout);
    socket.once('connect', () => { done = true; socket.destroy(); resolve({ port, open: true, durationMs: Date.now()-start }); });
    socket.once('timeout', () => { if (done) return; done = true; socket.destroy(); resolve({ port, open: false, durationMs: Date.now()-start }); });
    socket.once('error', (err)=>{ if (done) return; done = true; socket.destroy(); resolve({ port, open: false, durationMs: Date.now()-start, error: err.message }); });
    socket.connect(port, address);
  });
}

async function scanPorts(address, ports, timeout=2000, concurrency=100){
  const results=[];
  for (let i=0;i<ports.length;i+=concurrency){
    const chunk = ports.slice(i,i+concurrency);
    const promises = chunk.map(p=>scanPort(address,p,timeout));
    // eslint-disable-next-line no-await-in-loop
    const res = await Promise.all(promises);
    results.push(...res);
  }
  results.sort((a,b)=>a.port-b.port);
  return results;
}

module.exports = { resolveTarget, scanPorts };
