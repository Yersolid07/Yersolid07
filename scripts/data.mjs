import { github } from './github.mjs';

/** Homework from a beginners' course and a folder of other people's code would drown out everything else. */
const NOT_MINE = /^(tugas_|belajar|yersolid-additional)/i, NOT_CODE = new Set(['HTML', 'CSS', 'Jupyter Notebook', 'CMake', 'Makefile']);
/** Manado keeps the same time all year. */
const OFFSET = 8 * 3600e3;
export const local = (date) => new Date(new Date(date).getTime() + OFFSET);

const ask = async (query, variables) => (await github('graphql', { query, variables })).data.user;

function months(days) {
  const sum = new Map();
  for (const d of days) sum.set(d.date.slice(0, 7), (sum.get(d.date.slice(0, 7)) ?? 0) + d.contributionCount);
  return [...sum].slice(-12).map(([key, count]) => ({ count, name: new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }));
}
function languages(repos) {
  const sum = new Map();
  for (const r of repos) if (!NOT_MINE.test(r.name)) for (const { size, node } of r.languages.edges) if (!NOT_CODE.has(node.name)) sum.set(node.name, { size: (sum.get(node.name)?.size ?? 0) + size, color: node.color ?? '#888888' });
  const all = [...sum].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.size - a.size), total = all.reduce((a, l) => a + l.size, 0) || 1;
  return { count: all.length, top: all.slice(0, 5).map((l) => ({ ...l, share: l.size / total })) };
}
/** The current streak survives a day that has not ended yet. */
export function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && !days[i].contributionCount) i--;
  while (i >= 0 && days[i].contributionCount) { current++; i--; }
  return { longest, current };
}

export async function load(user) {
  const me = await ask(`query($user:String!){user(login:$user){id createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
    contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
    repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name pushedAt stargazerCount primaryLanguage{name color} languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`, { user });
  const first = new Date(me.createdAt).getUTCFullYear(), now = new Date(), years = Array.from({ length: now.getUTCFullYear() - first + 1 }, (_, i) => first + i);
  const [past, recent] = await Promise.all([
    ask(`query($user:String!){user(login:$user){${years.map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}`).join(' ')}}}`, { user }),
    ask(`query($user:String!,$id:ID!){user(login:$user){repositories(first:30,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name primaryLanguage{name color} defaultBranchRef{target{... on Commit{history(first:100,author:{id:$id}){nodes{committedDate messageHeadline}}}}}}}}}`, { user, id: me.id }),
  ]);
  const today = local(now).toISOString().slice(0, 10), all = [...new Map(years.flatMap((y) => past[`y${y}`].contributionCalendar.weeks.flatMap((w) => w.contributionDays)).map((d) => [d.date, d])).values()].filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  const commits = recent.repositories.nodes.map((r) => ({ name: r.name, language: r.primaryLanguage, list: r.defaultBranchRef?.target?.history?.nodes ?? [] }));
  const hours = Array(24).fill(0);
  for (const { list } of commits) for (const c of list) hours[local(c.committedDate).getUTCHours()]++;
  const days = me.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays), langs = languages(me.repositories.nodes);
  return {
    total: me.contributionsCollection.contributionCalendar.totalContributions, year: months(days), weeks: me.contributionsCollection.contributionCalendar.weeks.map((w) => ({ from: w.contributionDays[0].date, count: w.contributionDays.reduce((a, d) => a + d.contributionCount, 0) })), langs: langs.top, hours,
    latest: commits.filter((r) => r.list.length && r.name !== user && !/^(tugas_|belajar)/i.test(r.name)).map((r) => ({ ...r, last: r.list.find((c) => !/^Merge /.test(c.messageHeadline)) ?? r.list[0] })).map((r) => ({ name: r.name, language: r.language, date: r.last.committedDate, text: r.last.messageHeadline })).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    sums: { contributions: years.reduce((a, y) => a + past[`y${y}`].contributionCalendar.totalContributions, 0), commits: years.reduce((a, y) => a + past[`y${y}`].totalCommitContributions, 0), repositories: me.repositories.totalCount, stars: me.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0), followers: me.followers.totalCount, pulls: me.pullRequests.totalCount, issues: me.issues.totalCount, languages: langs.count, years: Math.floor((now - new Date(me.createdAt)) / 31557600e3), since: first, ...streaks(all) },
  };
}
