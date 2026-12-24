import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Download, LoaderCircle, Trash2 } from 'lucide-react';
import { deleteJobData, exportJobCandidates, getOwnedJobs } from '../services/api';

function downloadCsv(data, jobId) {
  const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `precisehire-${jobId}-candidates.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Jobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyJobId, setBusyJobId] = useState('');

  const loadJobs = useCallback(async () => {
    setError('');
    try {
      const { data } = await getOwnedJobs();
      setJobs(data.jobs || []);
    } catch {
      setError('Could not load your jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const handleExport = async (job) => {
    setBusyJobId(job.jobId);
    try {
      const { data } = await exportJobCandidates(job.jobId);
      downloadCsv(data, job.jobId);
    } catch {
      setError('Could not export candidates. Please try again.');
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
      await loadJobs();
    } catch (requestError) {
      setError(requestError?.response?.data?.error || 'Could not delete this job. Please retry or contact the operator.');
    } finally {
      setBusyJobId('');
    }
  };

  return (
    <main className="min-h-screen bg-surface px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">Workspace</p>
            <h1 className="text-3xl font-black tracking-tight text-text-primary">Jobs and candidate data</h1>
            <p className="mt-2 max-w-2xl text-sm text-text-secondary">
              Export candidate details as CSV or permanently remove a job and its uploaded spreadsheet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary/90"
          >
            <BriefcaseBusiness size={16} /> New recruitment
          </button>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <section className="overflow-hidden rounded-xl border border-border bg-white shadow-saas">
          {loading ? (
            <div className="flex min-h-48 items-center justify-center text-text-secondary">
              <LoaderCircle className="mr-2 animate-spin" size={18} /> Loading jobs…
            </div>
          ) : jobs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h2 className="text-lg font-bold text-text-primary">No jobs yet</h2>
              <p className="mt-2 text-sm text-text-secondary">Create a recruitment to start managing candidate data.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wide text-text-secondary">
                  <tr>
                    <th className="px-6 py-4">Job</th>
                    <th className="px-6 py-4">Candidates</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4 text-right">Data controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {jobs.map((job) => (
                    <tr key={job.jobId}>
                      <td className="px-6 py-4">
                        <p className="font-bold text-text-primary">{job.title || job.role || 'Untitled job'}</p>
                        <p className="mt-1 text-xs text-text-secondary">{job.jobId}</p>
                      </td>
                      <td className="px-6 py-4 text-text-primary">{job.totalCandidates || 0}</td>
                      <td className="px-6 py-4 text-text-secondary">
                        {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleExport(job)}
                            disabled={busyJobId === job.jobId}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-text-primary hover:bg-surface disabled:opacity-50"
                          >
                            <Download size={14} /> Export CSV
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(job)}
                            disabled={busyJobId === job.jobId}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <p className="mt-4 text-xs text-text-secondary">CSV exports exclude raw resume text. Job deletion also removes uploaded spreadsheet versions; approved backups may retain data until their recovery period ends.</p>
      </div>
    </main>
  );
}
