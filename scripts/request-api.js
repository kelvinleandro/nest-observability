const apiBaseUrl = (process.env.API_BASE_URL ?? 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

const schedules = [
  { path: '/endpoint-a', intervalMs: 1_000 },
  { path: '/endpoint-b', intervalMs: 10_000 },
  { path: '/endpoint-c', intervalMs: 60_000 },
  { path: '/endpoint-d', intervalMs: 10_000 },
];

async function sendRequest(path) {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    console.log(
      `[${new Date().toISOString()}] GET ${path} ${response.status}`,
    );
  } catch (error) {
    console.error(`[${new Date().toISOString()}] GET ${path} failed`, error);
  }
}

for (const { path, intervalMs } of schedules) {
  void sendRequest(path);
  setInterval(() => {
    void sendRequest(path);
  }, intervalMs);
}
