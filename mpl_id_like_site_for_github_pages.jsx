/*
MPL-inspired single-file React app
- Default export: App
- Uses Tailwind CSS classes (recommend adding Tailwind CDN or building with Tailwind)
- Client-side routing via internal state (Home / Time / Jadwal / Teams)
- Persistent data stored in localStorage (teams, schedule & scores)

How to use:
1. Create a new GitHub Pages branch (gh-pages) or use main with GitHub Pages configured.
2. Create an index.html that loads React and this component bundle (or use a simple bundler like Vite/Create React App).
3. Alternatively, paste the markup from the rendered app into a static HTML and adapt styles — but recommended: create a small React app and include Tailwind.

This file is a single-file React component for preview and further customization.
*/

import React, { useEffect, useState } from "react";

// Sample utilities
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// LocalStorage keys
const LS_TEAMS = "mpl_like_teams";
const LS_MATCHES = "mpl_like_matches";

// Seed data
const defaultTeams = [
  { id: "t1", name: "Team Alpha", short: "ALP" },
  { id: "t2", name: "Team Bravo", short: "BRV" },
  { id: "t3", name: "Team Charlie", short: "CHR" }
];

const defaultMatches = [
  { id: "m1", teamA: "t1", teamB: "t2", time: addMinutesISO(60), scoreA: 0, scoreB: 0 },
  { id: "m2", teamA: "t2", teamB: "t3", time: addMinutesISO(180), scoreA: 0, scoreB: 0 }
];

function addMinutesISO(mins) {
  const d = new Date();
  d.setMinutes(d.getMinutes() + mins);
  return d.toISOString();
}

export default function App() {
  const [route, setRoute] = useState("home");
  const [teams, setTeams] = useState(() => {
    const raw = localStorage.getItem(LS_TEAMS);
    return raw ? JSON.parse(raw) : defaultTeams;
  });
  const [matches, setMatches] = useState(() => {
    const raw = localStorage.getItem(LS_MATCHES);
    return raw ? JSON.parse(raw) : defaultMatches;
  });
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    localStorage.setItem(LS_TEAMS, JSON.stringify(teams));
  }, [teams]);
  useEffect(() => {
    localStorage.setItem(LS_MATCHES, JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  function addTeam(name, short) {
    if (!name) return;
    const trimmed = name.trim();
    const s = short ? short.trim().toUpperCase() : trimmed.split(" ").map(w => w[0]).join("").slice(0,3).toUpperCase();
    const newTeam = { id: uid(), name: trimmed, short: s };
    setTeams(prev => [...prev, newTeam]);
    return newTeam;
  }

  function addMatch(teamAId, teamBId, isoTime) {
    if (!teamAId || !teamBId || teamAId === teamBId) return;
    const newMatch = { id: uid(), teamA: teamAId, teamB: teamBId, time: isoTime, scoreA: 0, scoreB: 0 };
    setMatches(prev => [...prev, newMatch].sort((a,b)=> new Date(a.time)-new Date(b.time)));
  }

  function changeScore(matchId, side, delta) {
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m;
      const copy = { ...m };
      if (side === "A") copy.scoreA = Math.max(0, copy.scoreA + delta);
      else copy.scoreB = Math.max(0, copy.scoreB + delta);
      return copy;
    }));
  }

  function resetData() {
    if (!confirm("Reset data ke default?")) return;
    setTeams(defaultTeams);
    setMatches(defaultMatches);
    localStorage.removeItem(LS_TEAMS);
    localStorage.removeItem(LS_MATCHES);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-slate-100 font-sans">
      <div className="max-w-6xl mx-auto p-6">
        <Header route={route} setRoute={setRoute} now={now} teams={teams} />

        <div className="mt-6">
          {route === "home" && <Home teams={teams} matches={matches} setRoute={setRoute} />}
          {route === "time" && <TimePage now={now} />}
          {route === "jadwal" && <SchedulePage matches={matches} teams={teams} onScore={changeScore} addMatch={addMatch} />}
          {route === "teams" && <TeamsPage teams={teams} addTeam={addTeam} />}
        </div>

        <div className="mt-8 flex justify-between items-center text-sm text-slate-400">
          <div>Made for PKL — MPL-inspired layout</div>
          <div>
            <button className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600" onClick={resetData}>Reset data</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Header({ route, setRoute, now, teams }) {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-indigo-500 rounded-xl flex items-center justify-center text-xl font-bold">MPL</div>
        <div>
          <h1 className="text-2xl font-extrabold">MPL · ID — PKL Edition</h1>
          <p className="text-slate-400 text-sm">Situs demo — elegan dan responsif</p>
        </div>
      </div>

      <nav className="flex items-center gap-3">
        <NavButton label="Home" active={route==='home'} onClick={()=>setRoute('home')} />
        <NavButton label="Time" active={route==='time'} onClick={()=>setRoute('time')} />
        <NavButton label="Jadwal" active={route==='jadwal'} onClick={()=>setRoute('jadwal')} />
        <NavButton label="Teams" active={route==='teams'} onClick={()=>setRoute('teams')} />

        <div className="ml-4 p-2 rounded bg-slate-900 text-slate-300 text-xs">
          {now.toLocaleString()}
        </div>
      </nav>
    </header>
  );
}

function NavButton({ label, active, onClick }) {
  return (
    <button onClick={onClick} className={`px-3 py-2 rounded-md ${active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
      {label}
    </button>
  );
}

function Home({ teams, matches, setRoute }) {
  return (
    <section className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-br from-slate-800/60 to-slate-700/40">
        <h2 className="text-xl font-bold">Highlight</h2>
        <p className="mt-2 text-slate-300">Selamat datang! Lihat jadwal mendatang dan tim yang bertanding. Klik 'Jadwal' untuk mengelola skor dan menambah pertandingan.</p>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <Card title="Teams" subtitle={`${teams.length} team terdaftar`} actionLabel="Kelola" onAction={()=>setRoute('teams')} />
          <Card title="Upcoming Matches" subtitle={`${matches.length} pertandingan`} actionLabel="Buka Jadwal" onAction={()=>setRoute('jadwal')} />
        </div>

        <div className="mt-6">
          <h3 className="font-semibold">Next Match Preview</h3>
          {matches.length===0 ? <p className="text-slate-400">Tidak ada pertandingan.</p> : (
            <div className="mt-3 grid gap-3">
              {matches.slice(0,3).map(m=> (
                <MatchCardShort key={m.id} m={m} teams={teams} />
              ))}
            </div>
          )}
        </div>
      </div>

      <aside className="p-6 rounded-2xl bg-slate-900/40">
        <h3 className="font-bold">Quick Scores</h3>
        <p className="text-slate-400 text-sm mt-2">Skor terkini untuk referensi cepat.</p>
        <div className="mt-4 space-y-3">
          {matches.map(m => {
            const a = teams.find(t=>t.id===m.teamA);
            const b = teams.find(t=>t.id===m.teamB);
            return (
              <div key={m.id} className="flex items-center justify-between bg-slate-800/60 p-3 rounded">
                <div className="text-sm">{a?.short || 'TBD'} vs {b?.short || 'TBD'}</div>
                <div className="font-bold">{m.scoreA} : {m.scoreB}</div>
              </div>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

function Card({ title, subtitle, actionLabel, onAction }) {
  return (
    <div className="p-4 rounded-xl bg-slate-800/50">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-400">{title}</div>
          <div className="font-semibold">{subtitle}</div>
        </div>
        <div>
          <button onClick={onAction} className="px-3 py-1 rounded bg-indigo-600">{actionLabel}</button>
        </div>
      </div>
    </div>
  );
}

function MatchCardShort({ m, teams }) {
  const a = teams.find(t=>t.id===m.teamA);
  const b = teams.find(t=>t.id===m.teamB);
  return (
    <div className="p-3 rounded-lg bg-slate-900/30 flex items-center justify-between">
      <div>
        <div className="font-bold">{a?.name || 'TBD'} <span className="text-slate-400">vs</span> {b?.name || 'TBD'}</div>
        <div className="text-xs text-slate-400">{new Date(m.time).toLocaleString()}</div>
      </div>
      <div className="text-xl font-extrabold">{m.scoreA} - {m.scoreB}</div>
    </div>
  );
}

function TimePage({ now }) {
  const nextHour = new Date(now);
  nextHour.setMinutes(0,0,0);
  nextHour.setHours(nextHour.getHours()+1);
  const diffSec = Math.max(0, Math.floor((nextHour - now)/1000));
  const hh = String(Math.floor(diffSec/3600)).padStart(2,'0');
  const mm = String(Math.floor((diffSec%3600)/60)).padStart(2,'0');
  const ss = String(diffSec%60).padStart(2,'0');

  return (
    <section className="p-6 rounded-2xl bg-slate-800/60">
      <h2 className="text-xl font-bold">Live Time</h2>
      <p className="text-slate-400 mt-2">Waktu sekarang disesuaikan dengan browser.</p>

      <div className="mt-6 flex items-center gap-6">
        <div className="p-6 rounded-lg bg-gradient-to-br from-indigo-600 to-pink-500 text-white">
          <div className="text-sm">Sekarang</div>
          <div className="text-2xl font-extrabold">{now.toLocaleTimeString()}</div>
          <div className="text-xs mt-1">{now.toLocaleDateString()}</div>
        </div>

        <div className="p-4 rounded-lg bg-slate-900/30">
          <div className="text-sm text-slate-400">Waktu menuju jam berikutnya</div>
          <div className="text-2xl font-bold mt-2">{hh}:{mm}:{ss}</div>
        </div>
      </div>
    </section>
  );
}

function SchedulePage({ matches, teams, onScore, addMatch }) {
  const [teamA, setTeamA] = useState(teams[0]?.id || "");
  const [teamB, setTeamB] = useState(teams[1]?.id || "");
  const [time, setTime] = useState(new Date().toISOString().slice(0,16));

  useEffect(()=>{
    setTeamA(teams[0]?.id || "");
    setTeamB(teams[1]?.id || "");
  }, [teams]);

  function handleAddMatch(e) {
    e.preventDefault();
    if (!teamA || !teamB || teamA===teamB) {alert('Pilih dua tim berbeda'); return;}
    const iso = new Date(time).toISOString();
    addMatch(teamA, teamB, iso);
  }

  return (
    <section className="grid lg:grid-cols-3 gap-6">
      <main className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/40">
        <h2 className="text-xl font-bold">Jadwal Pertandingan</h2>
        <p className="text-slate-400 mt-1">Tambah pertandingan baru, lalu atur skor pada baris tiap pertandingan.</p>

        <div className="mt-6 space-y-4">
          {matches.length===0 && <div className="text-slate-400">Belum ada jadwal.</div>}
          {matches.map(m=> (
            <div key={m.id} className="p-4 rounded-lg bg-slate-800/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded bg-slate-700 flex items-center justify-center font-bold">{teams.find(t=>t.id===m.teamA)?.short || '??'}</div>
                <div>
                  <div className="font-semibold">{teams.find(t=>t.id===m.teamA)?.name || 'TBD'}</div>
                  <div className="text-xs text-slate-400">{new Date(m.time).toLocaleString()}</div>
                </div>
                <div className="mx-2 text-slate-400">vs</div>
                <div className="w-12 h-12 rounded bg-slate-700 flex items-center justify-center font-bold">{teams.find(t=>t.id===m.teamB)?.short || '??'}</div>
                <div>
                  <div className="font-semibold">{teams.find(t=>t.id===m.teamB)?.name || 'TBD'}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-2xl font-extrabold">{m.scoreA} - {m.scoreB}</div>

                <div className="flex items-center gap-1">
                  <button className="px-3 py-1 rounded bg-green-600" onClick={()=>onScore(m.id,'A',1)}>+A</button>
                  <button className="px-3 py-1 rounded bg-red-600" onClick={()=>onScore(m.id,'A',-1)}>-A</button>
                </div>

                <div className="flex items-center gap-1">
                  <button className="px-3 py-1 rounded bg-green-600" onClick={()=>onScore(m.id,'B',1)}>+B</button>
                  <button className="px-3 py-1 rounded bg-red-600" onClick={()=>onScore(m.id,'B',-1)}>-B</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <aside className="p-6 rounded-2xl bg-slate-800/60">
        <h3 className="font-bold">Tambah Pertandingan</h3>
        <form onSubmit={handleAddMatch} className="mt-4 space-y-3">
          <div>
            <label className="text-xs text-slate-400">Team A</label>
            <select value={teamA} onChange={e=>setTeamA(e.target.value)} className="w-full mt-1 p-2 rounded bg-slate-900">
              {teams.map(t=> <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400">Team B</label>
            <select value={teamB} onChange={e=>setTeamB(e.target.value)} className="w-full mt-1 p-2 rounded bg-slate-900">
              {teams.map(t=> <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400">Waktu (local)</label>
            <input type="datetime-local" value={time} onChange={e=>setTime(e.target.value)} className="w-full mt-1 p-2 rounded bg-slate-900" />
          </div>
          <div className="pt-2">
            <button className="w-full py-2 rounded bg-indigo-600">Tambah Pertandingan</button>
          </div>
        </form>
      </aside>
    </section>
  );
}

function TeamsPage({ teams, addTeam }) {
  const [name, setName] = useState("");
  const [short, setShort] = useState("");

  function handleAdd(e) {
    e.preventDefault();
    if(!name) return;
    addTeam(name, short);
    setName(""); setShort("");
  }

  return (
    <section className="p-6 rounded-2xl bg-slate-900/40">
      <h2 className="text-xl font-bold">Teams</h2>
      <p className="text-slate-400 mt-1">Tambahkan tim baru ke daftar — data tersimpan di browser.</p>

      <div className="mt-4 grid md:grid-cols-2 gap-4">
        <div>
          <h3 className="font-semibold">Daftar Tim</h3>
          <div className="mt-3 space-y-2">
            {teams.map(t=> (
              <div key={t.id} className="flex items-center gap-3 p-2 rounded bg-slate-800/30">
                <div className="w-10 h-10 rounded bg-indigo-700 flex items-center justify-center font-bold">{t.short}</div>
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-slate-400">ID: {t.id}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Tambah Tim</h3>
          <form onSubmit={handleAdd} className="mt-3 space-y-2">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nama Tim" className="w-full p-2 rounded bg-slate-800" />
            <input value={short} onChange={e=>setShort(e.target.value)} placeholder="Kode (opsional)" className="w-full p-2 rounded bg-slate-800" />
            <button className="w-full py-2 rounded bg-indigo-600">Tambah Tim</button>
          </form>
        </div>
      </div>
    </section>
  );
}
