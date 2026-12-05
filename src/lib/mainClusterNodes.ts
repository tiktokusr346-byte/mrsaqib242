export const MAIN_CLUSTER_NODES: string[] = [
  'https://web-production-08da5300.up.railway.app',
  'https://saqib-bot-v1-d3ecc6f0292e.herokuapp.com',
  'https://saqib-bot-s2-1cceb03e9698.herokuapp.com',
  'https://saqibbot3-bb2b46aa1cb4.herokuapp.com',
  'https://saqibot4-1469f73b3d77.herokuapp.com',
  'https://saqibbot5-5ffa090fe31f.herokuapp.com',
  'https://saqibot6-061b6d17645d.herokuapp.com',
  'https://saqibot7-b9d00e67a587.herokuapp.com',
  'https://saqibbot8-f10fafc8b934.herokuapp.com',
  'https://saqibbot9-bebb531508e3.herokuapp.com',
  'https://saqibot10-d27e9f3ad01e.herokuapp.com',
  'https://saqibbot11-815563078799.herokuapp.com',
  'https://saqibbot12-2fb338ff529a.herokuapp.com',
  'https://saqibot13-392b066b37a5.herokuapp.com',
  'https://saqibbot14-d84e8d59500a.herokuapp.com',
  'https://saqibbot16-b071c813d801.herokuapp.com',
  'https://saqibot17-a471970ef223.herokuapp.com',
  'https://saqibbot18-45854000f60b.herokuapp.com',
  'https://saqibbot19-bb306a89a5f4.herokuapp.com',
  'https://saqibbot20-317bb68e4db0.herokuapp.com',
  'https://saqibbot21-ac7859f5f0fb.herokuapp.com',
  'https://saqibbot22-9318c2de0250.herokuapp.com',
  'https://saqibot23-1f4bec48d0f2.herokuapp.com',
  'https://saqibbot25-46c4cf949a77.herokuapp.com',
  'https://saqibot25-0974df36edd8.herokuapp.com',
  'https://saqibot26-69a8011cc819.herokuapp.com',
  'https://saqibot27-1c1d295781fa.herokuapp.com',
  'https://saqibbot28-658e7de676c8.herokuapp.com',
  'https://saqibot29-94eae3596692.herokuapp.com',
  'https://saqibot30-e89854c3fef2.herokuapp.com',
  'https://saqibot32-daa98fd51f65.herokuapp.com',
  'https://saqibot33-454998cdc49b.herokuapp.com',
  'https://saqibot34-88b9afd45ae5.herokuapp.com',
  'https://saqibot35-b5a65594dc78.herokuapp.com',
  'https://saqibot36-822da6a7cddd.herokuapp.com',
  'https://saqibot37-46d3819a472c.herokuapp.com',
  'https://saqibot38-520caade1fd3.herokuapp.com',
  'https://saqibot39-6fa296b89e98.herokuapp.com',
  'https://saqibot40-d19a79bf6170.herokuapp.com',
  'https://saqibbot41-fd5991fd6038.herokuapp.com',
  'https://saqibbot42-18e1d04afef3.herokuapp.com',
  'https://saqibot43-4ac9ae252f6b.herokuapp.com',
  'https://saqibobot44-6379b396e027.herokuapp.com',
  'https://saqibot45-4fee2ad8369c.herokuapp.com',
  'https://saqibbt46-3c399938d5a6.herokuapp.com',
  'https://saqibot47-6f2e03e874fc.herokuapp.com',
  'https://saqibot48-ac004fb8d44b.herokuapp.com',
  'https://saqibot49-e792da7c6864.herokuapp.com',
  'https://saqibot50-d29d71852e9a.herokuapp.com'
];

const MAIN_URL_SET = new Set(MAIN_CLUSTER_NODES);

/** Strictly allowlists only configured Main Bot cluster URLs to prevent SSRF. */
export function resolveAllowedMainNodeUrl(raw: unknown): string | null {
  const clean = String(raw || '').trim().replace(/\/+$/, '');
  if (!clean) return null;
  return MAIN_URL_SET.has(clean) ? clean : null;
}
