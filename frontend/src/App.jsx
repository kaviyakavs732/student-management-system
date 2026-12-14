import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Users, GraduationCap, Search, LogOut, Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import api from './api';

function AuthPage({ mode, onAuth }) {
  const [form,setForm] = useState({name:'',register_number:'',email:'',password:'',department:'IT',year:1,phone:''});
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const nav = useNavigate();
  const register = mode === 'register';
  const change = e => setForm({...form,[e.target.name]:e.target.value});
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const {data} = await api.post(`/auth/${register?'register':'login'}`,form);
      onAuth(data.user); nav('/');
    } catch(err) { setError(err.response?.data?.message || 'Request failed. Check the backend.'); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen flex items-center justify-center p-4">
    <form onSubmit={submit} className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-3 mb-6"><div className="bg-indigo-600 text-white p-3 rounded-xl"><GraduationCap/></div><div><h1 className="text-2xl font-bold">Student Portal</h1><p className="text-slate-500 text-sm">Secure Student Management System</p></div></div>
      <h2 className="text-xl font-semibold mb-5">{register?'Create student account':'Welcome back'}</h2>
      {register && <>
        <Field label="Student name" name="name" value={form.name} onChange={change}/>
        <Field label="Register number" name="register_number" value={form.register_number} onChange={change}/>
        <div className="grid sm:grid-cols-2 gap-3"><Field label="Department" name="department" value={form.department} onChange={change}/><label className="block text-sm font-medium">Year<select className="field" name="year" value={form.year} onChange={change}>{[1,2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label></div>
        <Field label="Phone" name="phone" value={form.phone} onChange={change}/>
      </>}
      <Field label="Email" name="email" type="email" value={form.email} onChange={change}/>
      <Field label="Password" name="password" type="password" value={form.password} onChange={change}/>
      {error && <p className="text-red-600 text-sm my-3">{error}</p>}
      <button disabled={busy} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 font-semibold mt-3">{busy?'Please wait…':register?'Register':'Login'}</button>
      <p className="text-sm text-slate-500 text-center mt-5">{register?'Already registered?':'New student?'} <Link className="text-indigo-600 font-semibold" to={register?'/login':'/register'}>{register?'Login':'Create account'}</Link></p>
    </form>
  </div>;
}
function Field({label,...props}) { return <label className="block text-sm font-medium mb-3">{label}<input className="field" required {...props}/></label>; }

function Dashboard({user,onLogout}) {
  const [data,setData]=useState({students:[],total:0,totalPages:0});
  const [stats,setStats]=useState({total:0,it:0,cse:0,ece:0,other:0});
  const [search,setSearch]=useState(''); const [department,setDepartment]=useState(''); const [year,setYear]=useState('');
  const [page,setPage]=useState(1); const [error,setError]=useState(''); const [notice,setNotice]=useState('');
  const [editing,setEditing]=useState(null); const [modalOpen,setModalOpen]=useState(false); const [busy,setBusy]=useState(false);
  const blank={register_number:'',name:'',email:'',department:'IT',year:1,phone:''};
  const [form,setForm]=useState(blank);
  const admin=user.role==='admin';
  async function load() {
    if(!admin) return;
    setBusy(true); setError('');
    try {
      const [list,summary]=await Promise.all([
        api.get('/students',{params:{page,limit:10,search,department,year}}),
        api.get('/students/stats')
      ]);
      setData(list.data); setStats(summary.data.stats);
    } catch(err) { setError(err.response?.data?.message || 'Could not load student records'); }
    finally { setBusy(false); }
  }
  useEffect(()=>{ const t=setTimeout(load,300); return ()=>clearTimeout(t); },[search,department,year,page]);
  async function save(e) {
    e.preventDefault(); setError(''); setNotice('');
    try {
      if(editing) await api.put(`/students/${editing}`,form);
      else await api.post('/students',form);
      setEditing(null); setModalOpen(false); setForm(blank); setNotice(editing?'Student updated':'Student added'); load();
    } catch(err) { setError(err.response?.data?.message || 'Unable to save student'); }
  }
  async function remove(id) {
    if(!window.confirm('Are you sure you want to delete this student?')) return;
    try { await api.delete(`/students/${id}`); setNotice('Student deleted'); load(); }
    catch(err) { setError(err.response?.data?.message || 'Delete failed'); }
  }
  function edit(s) { setEditing(s.id); setForm({register_number:s.register_number,name:s.name,email:s.email,department:s.department,year:s.year,phone:s.phone}); setModalOpen(true); }
  if(!admin) return <div className="min-h-screen p-6"><header className="flex justify-between"><h1 className="text-2xl font-bold">Student Portal</h1><button onClick={onLogout} className="btn">Logout</button></header><div className="max-w-xl bg-white rounded-2xl p-8 mt-10"><h2 className="text-xl font-bold">Welcome, {user.name}</h2><p className="text-slate-500 mt-2">You are signed in as a student. The administration dashboard is available to authorized admin accounts.</p></div></div>;
  return <div className="min-h-screen">
    <header className="bg-white border-b px-6 py-4 flex justify-between items-center"><div className="flex gap-3 items-center"><div className="bg-indigo-600 text-white p-2 rounded-lg"><GraduationCap/></div><div><h1 className="font-bold text-lg">Student Management</h1><p className="text-xs text-slate-500">Administration dashboard</p></div></div><div className="flex items-center gap-3"><span className="text-sm text-slate-600 hidden sm:block">{user.name}</span><button onClick={onLogout} className="btn"><LogOut size={16}/> Logout</button></div></header>
    <main className="max-w-7xl mx-auto p-5 md:p-8">
      <div className="mb-6"><h2 className="text-2xl font-bold">Dashboard</h2><p className="text-slate-500">Manage student records and academic information.</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">{[['Total Students',stats.total],['IT',stats.it],['CSE',stats.cse],['ECE',stats.ece],['Other',stats.other]].map(([label,value])=><div key={label} className="bg-white rounded-xl border p-4"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold mt-1">{value}</p></div>)}</div>
      <section className="bg-white rounded-2xl border p-4 md:p-6">
        <div className="flex flex-col lg:flex-row justify-between gap-3 mb-5"><div><h3 className="font-bold text-lg">Student records</h3><p className="text-sm text-slate-500">{data.total} matching records</p></div><button className="btn-primary" onClick={()=>{setEditing(null);setForm(blank);setModalOpen(true)}}><Plus size={17}/> Add student</button></div>
        <div className="grid md:grid-cols-3 gap-3 mb-4">
          <div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className="field pl-10" placeholder="Search name, register no, email, department…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div>
          <select className="field" value={department} onChange={e=>{setDepartment(e.target.value);setPage(1)}}><option value="">All departments</option>{['IT','CSE','ECE','EEE','MECH','CIVIL'].map(d=><option key={d}>{d}</option>)}</select>
          <select className="field" value={year} onChange={e=>{setYear(e.target.value);setPage(1)}}><option value="">All years</option>{[1,2,3,4,5].map(y=><option key={y} value={y}>Year {y}</option>)}</select>
        </div>
        <div className="flex justify-between items-center mb-3"><button className="text-sm text-indigo-600" onClick={()=>{setSearch('');setDepartment('');setYear('');setPage(1)}}>Clear filters</button><button className="text-sm text-slate-500 flex gap-1 items-center" onClick={load}><RefreshCw size={14}/> Refresh</button></div>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}{notice && <p className="text-green-700 text-sm mb-3">{notice}</p>}
        <div className="overflow-x-auto"><table className="w-full text-sm text-left min-w-[850px]"><thead className="bg-slate-50 text-slate-500"><tr>{['ID','Name','Register number','Email','Department','Year','Phone','Actions'].map(x=><th className="p-3 font-semibold" key={x}>{x}</th>)}</tr></thead><tbody>{data.students.map(s=><tr className="border-t" key={s.id}><td className="p-3">{s.id}</td><td className="p-3 font-medium">{s.name}</td><td className="p-3">{s.register_number}</td><td className="p-3">{s.email}</td><td className="p-3">{s.department}</td><td className="p-3">{s.year}</td><td className="p-3">{s.phone}</td><td className="p-3"><div className="flex gap-2"><button title="Edit" onClick={()=>edit(s)} className="text-indigo-600"><Pencil size={17}/></button><button title="Delete" onClick={()=>remove(s.id)} className="text-red-600"><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div>
        {busy && <p className="text-sm text-slate-500 py-3">Loading records…</p>}{!busy&&!data.students.length&&<p className="text-center text-slate-500 py-10">No student records found.</p>}
        <div className="flex justify-between items-center mt-4 text-sm"><span>Page {data.page||1} of {data.totalPages||1}</span><div className="flex gap-2"><button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><button className="btn" disabled={page>=(data.totalPages||1)} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>
      </section>
    </main>
    {modalOpen && <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-10"><form onSubmit={save} className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-auto"><h3 className="text-xl font-bold mb-4">{editing?'Edit student':'Add student'}</h3><div className="grid sm:grid-cols-2 gap-3">{[['register_number','Register number'],['name','Student name'],['email','Email'],['department','Department'],['year','Year'],['phone','Phone']].map(([key,label])=><label key={key} className="text-sm font-medium">{label}<input required className="field" type={key==='email'?'email':'text'} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}</div><div className="flex justify-end gap-2 mt-5"><button type="button" className="btn" onClick={()=>{setEditing(null);setModalOpen(false);setForm(blank)}}>Cancel</button><button className="btn-primary">Save student</button></div></form></div>}
  </div>;
}

export default function App() {
  const [user,setUser]=useState(null); const [ready,setReady]=useState(false);
  async function refresh() { try { const {data}=await api.get('/auth/me'); setUser(data.user); } catch { setUser(null); } finally { setReady(true); } }
  useEffect(()=>{refresh()},[]);
  async function logout(){try{await api.post('/auth/logout')}catch{} setUser(null)}
  if(!ready) return <div className="p-10 text-center">Loading…</div>;
  return <Routes>
    <Route path="/login" element={user?<Navigate to="/"/>:<AuthPage mode="login" onAuth={setUser}/>}/>
    <Route path="/register" element={user?<Navigate to="/"/>:<AuthPage mode="register" onAuth={setUser}/>}/>
    <Route path="/" element={user?<Dashboard user={user} onLogout={logout}/>:<Navigate to="/login"/>}/>
    <Route path="*" element={<Navigate to="/"/>}/>
  </Routes>;
}
