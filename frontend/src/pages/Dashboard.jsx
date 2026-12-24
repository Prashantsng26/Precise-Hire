import React, { useState, useEffect } from 'react';
import { getDashboardStats, exportJobCandidates, deleteJobData } from '../services/api';
import { Users, Star, Briefcase, Zap, Plus, ArrowRight, TrendingUp, BarChart2, PieChart as PieChartIcon, Download, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, LabelList } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyJobId, setBusyJobId] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const greetingName = user?.name?.trim() || 'there';
  const stageColors = ['#2563EB', '#F59E0B', '#7C3AED', '#16A34A', '#64748B', '#DC2626'];
  const pipelineData = Object.entries(stats?.pipelineCounts || {}).map(([name, value], index) => ({
    name,
    value,
    color: stageColors[index % stageColors.length]
  }));
  const largestRecentJob = [...(stats?.recentJobs || [])]
    .sort((a, b) => (b.totalCandidates || 0) - (a.totalCandidates || 0))[0];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getDashboardStats();
        if (data.success) {
          setStats(data);
        }
      } catch {
        console.error('Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExport = async (job) => {
    setBusyJobId(job.jobId);
    try {
      const { data } = await exportJobCandidates(job.jobId);
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `precisehire-${job.jobId}-candidates.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      window.alert('Could not export candidates. Please try again.');
    } finally {
      setBusyJobId('');
    }
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Permanently delete “${job.title || 'this job'}”, its ${job.totalCandidates || 0} candidate records, and every uploaded spreadsheet version? This cannot be undone from PreciseHire. Approved backups may retain copies until their retention period ends.`
    );
    if (!confirmed) return;

    setBusyJobId(job.jobId);
    try {
      await deleteJobData(job.jobId);
      const { data } = await getDashboardStats();
      if (data.success) setStats(data);
    } catch (error) {
      window.alert(error?.response?.data?.error || 'Could not delete this job. Please try again or contact the operator.');
    } finally {
      setBusyJobId('');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-surface">
      <div className="w-10 h-10 border-2 border-border border-t-primary rounded-full animate-spin"></div>
    </div>
  );

  if (!stats || stats.totalCandidates === 0) return (
    <div className="max-w-4xl mx-auto px-4 py-40 text-center bg-surface min-h-screen">
      <div className="bg-white border border-border rounded-xl p-10 md:p-20 inline-block shadow-saas hover:scale-[1.01] transition-all duration-300">
        <div className="w-16 h-16 bg-surface rounded-lg flex items-center justify-center text-text-secondary mx-auto mb-8 border border-border">
          <Users size={32} />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-3 tracking-tight">No hiring data yet</h2>
        <p className="text-text-secondary mb-10 max-w-sm mx-auto text-sm leading-relaxed font-medium">
          Start your recruitment cycle by uploading your first candidate list and let AI do the heavy lifting.
        </p>
        <button
          onClick={() => navigate('/app')}
          className="rounded-lg bg-primary px-8 py-4 text-sm font-bold text-white shadow-saas hover:bg-primary/90 transition-all transform active:scale-95 flex items-center gap-2 mx-auto cursor-pointer"
        >
          <Plus size={18} /> Start recruiting
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-surface min-h-screen pb-20 animate-fade-in-up">
      <div className="max-w-7xl mx-auto px-8 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-10">
          <div>
            <h1 className="text-3xl font-black text-text-primary tracking-tight mb-1">Welcome back, {greetingName}</h1>
            <p className="text-text-secondary text-sm font-medium">Here is your hiring activity at a glance.</p>
          </div>
          <button
            onClick={() => navigate('/app')}
            className="rounded-lg bg-primary px-6 py-3 text-sm font-bold text-white shadow-saas hover:bg-primary/90 transition-all transform active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Plus size={18} /> New recruitment
          </button>
        </div>
        
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div className="bg-white border border-border p-10 rounded-xl shadow-saas hover:shadow-saas-lg hover:scale-[1.02] transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-6 text-text-secondary">
              <div className="p-2 bg-surface rounded-lg group-hover:bg-primary/5 transition-colors">
                <Users size={16} className="group-hover:text-primary transition-colors" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider">Total candidates</span>
            </div>
            <p className="text-4xl font-black text-text-primary mb-1">{stats.totalCandidates}</p>
            <p className="text-text-secondary text-xs font-medium">Across all job roles</p>
          </div>

          <div className="bg-white border border-border p-10 rounded-xl shadow-saas hover:shadow-saas-lg hover:scale-[1.02] transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-6 text-text-secondary">
              <div className="p-2 bg-surface rounded-lg group-hover:bg-primary/5 transition-colors">
                <Star size={16} className="group-hover:text-primary transition-colors" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider">Average ATS score</span>
            </div>
            {stats.avgScore < 30 ? (
              <div className="flex flex-col gap-1 mb-1">
                <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-black text-text-primary">{stats.avgScore}</p>
                  <span className="text-text-secondary text-sm font-bold">/100</span>
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md w-fit border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  <span className="text-[9px] font-bold uppercase tracking-wider">Run screening to improve scores</span>
                </div>
              </div>
            ) : (
              <div className="flex items-baseline gap-2 mb-1">
                <p className="text-4xl font-black text-text-primary">{stats.avgScore}</p>
                <span className="text-text-secondary text-sm font-bold">/100</span>
              </div>
            )}
            <p className="text-text-secondary text-xs font-medium mt-1">Based on AI evaluation</p>
          </div>

          <div className="bg-white border border-border p-10 rounded-xl shadow-saas hover:shadow-saas-lg hover:scale-[1.02] transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-6 text-text-secondary">
              <div className="p-2 bg-surface rounded-lg group-hover:bg-primary/5 transition-colors">
                <Briefcase size={16} className="group-hover:text-primary transition-colors" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider">Active jobs</span>
            </div>
            <p className="text-4xl font-black text-text-primary mb-1">{stats.activeJobs}</p>
            <p className="text-text-secondary text-xs font-medium">Recruitment cycles running</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
          {/* Pie Chart */}
          <div className="bg-white border border-border rounded-xl shadow-saas overflow-hidden p-10 transition-all duration-300 hover:shadow-saas-lg hover:scale-[1.01]">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <PieChartIcon size={18} />
              </div>
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Pipeline Distribution</h3>
            </div>
            <div className="h-[250px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {pipelineData.length > 0 && (
                    <Pie
                      data={pipelineData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pipelineData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  )}
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-5">
                <div className="text-center">
                  <p className="text-3xl font-black text-text-primary">{stats.totalCandidates}</p>
                  <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mt-1">Candidates</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="bg-white border border-border rounded-xl shadow-saas overflow-hidden p-10 transition-all duration-300 hover:shadow-saas-lg hover:scale-[1.01]">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <BarChart2 size={18} />
              </div>
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Candidates by Role</h3>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={Object.values(stats.recentJobs.reduce((acc, job) => {
                    const role = job.role || job.title;
                    if (!acc[role]) acc[role] = { role, count: 0 };
                    acc[role].count += job.totalCandidates;
                    return acc;
                  }, {})).slice(0, 5)} 
                  margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="role" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B', fontWeight: 'bold' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#F8FAFC' }}
                  />
                  <Bar dataKey="count" name="Candidates" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40}>
                    <LabelList dataKey="count" position="top" style={{ fontSize: '11px', fill: '#475569', fontWeight: 'bold' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Table Section */}
          <div className="lg:col-span-2 bg-white border border-border rounded-xl shadow-saas overflow-hidden transition-all duration-300 hover:shadow-saas-lg hover:scale-[1.01]">
            <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-white">
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Recent Jobs</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-text-secondary text-[10px] font-bold border-b border-border bg-surface uppercase tracking-wider">
                    <th className="px-8 py-4">Job Details</th>
                    <th className="px-8 py-4 text-center">Candidates</th>
                    <th className="px-8 py-4 text-right">Job actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.recentJobs.map((job) => (
                    <tr key={job.jobId} className="hover:bg-primary/5 transition-all group">
                      <td className="px-8 py-5">
                        <p className="font-bold text-text-primary text-[13px]">{job.title}</p>
                        <p className="text-text-secondary text-[10px] font-medium mt-1">
                          Created {new Date(job.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </td>
                      <td className="px-8 py-5 text-center">
                        <span className="px-3 py-1 bg-primary/5 rounded-full text-[10px] font-bold border border-primary/10 text-primary">
                          {job.totalCandidates} candidates
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleExport(job)}
                            disabled={busyJobId === job.jobId}
                            aria-label={`Export candidates for ${job.title || 'job'}`}
                            title="Export candidate data as CSV"
                            className="p-2 bg-white border border-border rounded-lg text-text-secondary hover:text-primary hover:bg-surface disabled:opacity-50 cursor-pointer"
                          >
                            <Download size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(job)}
                            disabled={busyJobId === job.jobId}
                            aria-label={`Delete ${job.title || 'job'} and its candidate data`}
                            title="Permanently delete this job and its candidate data"
                            className="p-2 bg-white border border-border rounded-lg text-text-secondary hover:text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        <button 
                          type="button"
                          onClick={() => {
                            localStorage.setItem('precisehire_jobId', job.jobId);
                            navigate('/shortlist');
                          }}
                          disabled={busyJobId === job.jobId}
                          className="px-4 py-2 bg-white border border-border rounded-lg text-[11px] font-bold text-text-primary hover:bg-surface transition-all cursor-pointer disabled:opacity-50"
                        >
                          View
                        </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Hiring summary */}
          <div className="lg:col-span-1 bg-white border border-border rounded-xl shadow-saas overflow-hidden transition-all duration-300 hover:shadow-saas-lg hover:scale-[1.01]">
            <div className="px-8 py-5 border-b border-border bg-primary/5">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <Zap size={16} />
                </div>
                <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Hiring summary</h3>
              </div>
            </div>
            
            <div className="p-10 space-y-10 bg-white">
              <div className="relative pl-6 border-l-2 border-primary/20 hover:border-primary transition-colors">
                <div className="text-[10px] font-black text-primary uppercase tracking-wider mb-2">Volume Overview</div>
                <p className="text-xs text-text-secondary leading-relaxed font-medium">
                  {stats.totalCandidates} total candidates across {stats.activeJobs} active jobs.
                </p>
              </div>
              <div className="relative pl-6 border-l-2 border-primary/20 hover:border-primary transition-colors">
                <div className="text-[10px] font-black text-primary uppercase tracking-wider mb-2">Largest recent job</div>
                <p className="text-xs text-text-secondary leading-relaxed font-medium">
                  {largestRecentJob ? `${largestRecentJob.role || largestRecentJob.title}: ${largestRecentJob.totalCandidates || 0} candidates.` : 'No recent jobs yet.'}
                </p>
              </div>
              <div className="relative pl-6 border-l-2 border-primary/20 hover:border-primary transition-colors">
                <div className="text-[10px] font-black text-primary uppercase tracking-wider mb-2">Average resume score</div>
                <p className="text-xs text-text-secondary leading-relaxed font-medium">
                  {stats.avgScore}/100 across candidates with a score. This is a model score, not an accuracy measurement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
