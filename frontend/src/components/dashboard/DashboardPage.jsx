import { useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, MessageCircle, Clock, ThumbsUp, Zap, Users } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn, channelConfig } from '../../utils/helpers';

const CHANNEL_COLORS = ['#8b5cf6', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899'];

export default function DashboardPage() {
  const { dashboardData, fetchDashboard } = useStore();

  useEffect(() => { fetchDashboard(); }, []);

  if (!dashboardData) {
    return <div className="flex items-center justify-center h-full text-slate-400">Loading dashboard...</div>;
  }

  const { overview, channelBreakdown, sentimentTrend, agentPerformance, hourlyVolume } = dashboardData;

  return (
    <div className="h-full overflow-y-auto scrollbar-thin">
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-display text-2xl font-semibold text-slate-900">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time CX performance metrics</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <KpiCard icon={MessageCircle} label="Total conversations" value={overview.totalConversations} color="bg-violet-50 text-violet-600" />
          <KpiCard icon={TrendingUp} label="Open tickets" value={overview.openTickets} color="bg-amber-50 text-amber-600" />
          <KpiCard icon={Clock} label="Avg response time" value={overview.avgResponseTime} color="bg-blue-50 text-blue-600" />
          <KpiCard icon={ThumbsUp} label="CSAT score" value={`${overview.csatScore}/5`} color="bg-emerald-50 text-emerald-600" />
          <KpiCard icon={Zap} label="AI resolution" value={`${overview.aiResolutionRate}%`} color="bg-cyan-50 text-cyan-600" />
          <KpiCard icon={Users} label="Avg sentiment" value={Number(overview.avgSentiment).toFixed(2)} color="bg-pink-50 text-pink-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Sentiment Trend */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display text-sm font-medium text-slate-900 mb-4">Sentiment trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={sentimentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[-1, 1]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="score" stroke="#0e7490" strokeWidth={2.5} dot={{ r: 4, fill: '#0e7490' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Channel Breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display text-sm font-medium text-slate-900 mb-4">Channel distribution</h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={channelBreakdown.filter(c => c.count > 0)} dataKey="count" nameKey="channel" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} strokeWidth={0}>
                    {channelBreakdown.filter(c => c.count > 0).map((entry, i) => (
                      <Cell key={entry.channel} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {channelBreakdown.filter(c => c.count > 0).map((ch, i) => (
                  <div key={ch.channel} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                    <span className="text-xs text-slate-600 capitalize">{ch.channel}</span>
                    <span className="text-xs font-medium text-slate-900 ml-auto">{ch.count}</span>
                    <span className="text-xs text-slate-400">({ch.percentage}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Hourly Volume */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display text-sm font-medium text-slate-900 mb-4">Hourly volume</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={hourlyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="count" fill="#0e7490" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Agent Performance */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-display text-sm font-medium text-slate-900 mb-4">Agent performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">Agent</th>
                    <th className="text-center py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">Resolved</th>
                    <th className="text-center py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">Avg time</th>
                    <th className="text-center py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">CSAT</th>
                    <th className="text-center py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">Active</th>
                  </tr>
                </thead>
                <tbody>
                  {agentPerformance.map((agent) => (
                    <tr key={agent.name} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-[10px] font-semibold text-brand-700">
                            {agent.name.split(' ').map(w => w[0]).join('')}
                          </div>
                          <span className="font-medium text-slate-900">{agent.name}</span>
                        </div>
                      </td>
                      <td className="text-center text-slate-600">{agent.resolved}</td>
                      <td className="text-center text-slate-600">{agent.avgTime}</td>
                      <td className="text-center">
                        <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', agent.csat >= 4.5 ? 'bg-green-100 text-green-700' : agent.csat >= 4.0 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700')}>
                          {agent.csat}
                        </span>
                      </td>
                      <td className="text-center text-slate-600">{agent.active}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <h3 className="font-display text-sm font-medium text-slate-900 mb-4">AI category classification</h3>
          <div className="grid grid-cols-3 gap-4">
            {dashboardData.categoryBreakdown.map(cat => (
              <div key={cat.category} className="text-center p-4 rounded-lg bg-slate-50">
                <p className="text-2xl font-display font-semibold text-brand-600">{cat.count}</p>
                <p className="text-xs text-slate-500 mt-1 capitalize">{cat.category}</p>
                <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${cat.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-2.5', color)}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-xl font-display font-semibold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
