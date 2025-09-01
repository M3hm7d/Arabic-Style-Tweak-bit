"use client";


import { useEffect, useState } from "react";


export default function Admin() {
const [data, setData] = useState<any>(null);
const [err, setErr] = useState<string | null>(null);


useEffect(() => {
fetch("/api/inbox")
.then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
.then(setData)
.catch((e) => setErr(String(e)));
}, []);


if (err) return <div className="p-6 text-red-400">error: {err}</div>;
if (!data) return <div className="p-6 text-white">loading…</div>;


return (
<div className="p-6 text-white space-y-6">
<h1 className="text-2xl font-semibold">inbox (latest)</h1>
<pre className="bg-black/50 p-4 rounded-xl border border-white/10 overflow-auto text-xs">
{JSON.stringify(data, null, 2)}
</pre>
</div>
);
}