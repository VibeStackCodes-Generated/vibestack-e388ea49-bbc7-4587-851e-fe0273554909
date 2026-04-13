import React from 'react';
import { useCRM } from '@/lib/crm-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, TrendingUp, Phone, Mail, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const stageColors: Record<string, string> = {
  lead: 'bg-blue-100 text-blue-700',
  contacted: 'bg-amber-100 text-amber-700',
  proposal: 'bg-purple-100 text-purple-700',
  won: 'bg-emerald-100 text-emerald-700',
  lost: 'bg-red-100 text-red-700',
};

const activityIcons: Record<string, React.ReactNode> = {
  call: <Phone className="w-3.5 h-3.5" />,
  email: <Mail className="w-3.5 h-3.5" />,
  meeting: <Calendar className="w-3.5 h-3.5" />,
};

const activityColors: Record<string, string> = {
  call: 'bg-green-100 text-green-600',
  email: 'bg-blue-100 text-blue-600',
  meeting: 'bg-purple-100 text-purple-600',
};

export default function Dashboard() {
  const { contacts, deals, activities } = useCRM();

  const openDeals = deals.filter(d => !['won', 'lost'].includes(d.stage));
  const openDealValue = openDeals.reduce((sum, d) => sum + d.value, 0);
  const wonDeals = deals.filter(d => d.stage === 'won');
  const wonValue = wonDeals.reduce((sum, d) => sum + d.value, 0);
  const recentActivities = [...activities].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  const recentDeals = [...deals].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const getContactName = (id: string) => contacts.find(c => c.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Your business at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Contacts</p>
                <p className="text-3xl font-bold mt-1">{contacts.length}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Open Deals</p>
                <p className="text-3xl font-bold mt-1">{openDeals.length}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Pipeline Value</p>
                <p className="text-3xl font-bold mt-1">${openDealValue.toLocaleString()}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Won Revenue</p>
                <p className="text-3xl font-bold mt-1">${wonValue.toLocaleString()}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Activity</CardTitle>
              <Link to="/activities" className="text-sm text-primary hover:underline font-medium">View all</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivities.map(a => (
              <div key={a.id} className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${activityColors[a.type]}`}>
                  {activityIcons[a.type]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{a.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {getContactName(a.contactId)} · {format(new Date(a.date), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">No activities yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Deals */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Deals</CardTitle>
              <Link to="/deals" className="text-sm text-primary hover:underline font-medium">View all</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentDeals.map(d => (
              <div key={d.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{d.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{getContactName(d.contactId)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold">${d.value.toLocaleString()}</span>
                  <Badge variant="secondary" className={`text-xs capitalize ${stageColors[d.stage]}`}>
                    {d.stage}
                  </Badge>
                </div>
              </div>
            ))}
            {recentDeals.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">No deals yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
