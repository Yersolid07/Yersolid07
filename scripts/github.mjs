const token = process.env.GH_TOKEN;

/** One request to the GitHub API. Anything but a clean answer stops the run, so a broken card never replaces a good one. */
export async function github(path, body) {
  if (!token) throw new Error('GH_TOKEN is missing');
  const response = await fetch(`https://api.github.com/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'profile-readme' },
    body: body && JSON.stringify(body),
  });
  const answer = await response.json();
  if (!response.ok || answer.errors) throw new Error(`GitHub refused ${path}: ${response.status} ${JSON.stringify(answer.errors ?? answer.message)}`);
  return answer;
}
