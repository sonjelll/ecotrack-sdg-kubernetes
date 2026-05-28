const http = require('http');
const os = require('os');
const url = require('url');

const PORT = process.env.PORT || 3000;
const APP_TITLE = process.env.APP_TITLE || 'EcoTrack SDG';
const SDG_GOAL = process.env.SDG_GOAL || 'SDG 7 - Energi Bersih dan Terjangkau';
const TARGET_CO2 = Number(process.env.TARGET_CO2 || 1200);
const CAMPUS_NAME = process.env.CAMPUS_NAME || 'Kampus Hijau';

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

function randomStats() {
  const energySaved = Math.floor(600 + Math.random() * 500);
  const renewablePercent = Math.floor(45 + Math.random() * 35);
  const co2Reduction = Math.floor(TARGET_CO2 * (renewablePercent / 100));
  return {
    campus: CAMPUS_NAME,
    sdg: SDG_GOAL,
    energySavedKwh: energySaved,
    renewableEnergyPercent: renewablePercent,
    co2ReductionKg: co2Reduction,
    servedByPod: os.hostname(),
    timestamp: new Date().toISOString()
  };
}

function burnCpu(ms) {
  const end = Date.now() + ms;
  let value = 0;
  while (Date.now() < end) {
    // Perhitungan sederhana untuk menaikkan CPU agar HPA bisa diuji.
    value += Math.sqrt(Math.random() * 1000000);
  }
  return Math.round(value);
}

function homepage(stats) {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${APP_TITLE}</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; background: #eef8f0; color: #123; }
    header { background: #096b42; color: white; padding: 28px; text-align: center; }
    main { max-width: 960px; margin: 24px auto; padding: 0 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; }
    .card { background: white; border-radius: 16px; padding: 18px; box-shadow: 0 8px 22px rgba(0,0,0,.08); }
    .value { font-size: 32px; font-weight: bold; color: #096b42; }
    code { background: #e8f2eb; padding: 2px 6px; border-radius: 6px; }
    a { color: #096b42; font-weight: bold; }
  </style>
</head>
<body>
  <header>
    <h1>${APP_TITLE}</h1>
    <p>${SDG_GOAL} - Dashboard monitoring penghematan energi dan emisi karbon kampus.</p>
  </header>
  <main>
    <section class="grid">
      <div class="card"><p>Energi dihemat</p><div class="value">${stats.energySavedKwh} kWh</div></div>
      <div class="card"><p>Energi terbarukan</p><div class="value">${stats.renewableEnergyPercent}%</div></div>
      <div class="card"><p>Reduksi CO2</p><div class="value">${stats.co2ReductionKg} kg</div></div>
      <div class="card"><p>Dilayani Pod</p><div class="value" style="font-size:20px">${stats.servedByPod}</div></div>
    </section>
    <div class="card" style="margin-top:16px">
      <h2>Endpoint Demo Kubernetes</h2>
      <p><code>/api/stats</code> menampilkan JSON dan hostname pod untuk bukti load balancing.</p>
      <p><code>/burn?ms=700</code> menaikkan CPU sesaat untuk pengujian HPA.</p>
      <p><code>/healthz</code> digunakan sebagai liveness/readiness probe.</p>
    </div>
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  if (parsed.pathname === '/healthz') {
    return json(res, 200, { status: 'ok', pod: os.hostname() });
  }

  if (parsed.pathname === '/api/stats') {
    return json(res, 200, randomStats());
  }

  if (parsed.pathname === '/burn') {
    const ms = Math.min(Number(parsed.query.ms || 500), 5000);
    const result = burnCpu(ms);
    return json(res, 200, { message: `CPU dibakar selama ${ms} ms`, result, pod: os.hostname() });
  }

  const stats = randomStats();
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(homepage(stats));
});

server.listen(PORT, () => {
  console.log(`${APP_TITLE} running on port ${PORT}`);
});
