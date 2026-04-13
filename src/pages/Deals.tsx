import React, { useState } from 'react';
import { useCRM } from '@/lib/crm-context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, GripVertical, Trash2, DollarSign } from 'lucide-react';
import type { Deal, DealStage } from '@/lib/store';

const stages: { key: DealStage; label: string; color: string; bg: string }[] = [
  { key: 'lead', label: 'Lead', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  { key: 'contacted', label: 'Contacted', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  { key: 'proposal', label: 'Proposal', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  { key: 'won', label: 'Won', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  { key: 'lost', label: 'Lost', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
];

const emptyForm = { title: '', value: '', stage: 'lead' as DealStage, contactId: '' };

export default function Deals() {
  const { deals, addDeal, updateDeal, deleteDeal, contacts } = useCRM();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [dragDealId, setDragDealId] = useState<string | null>(null);

  function openAdd(stage?: DealStage) {
    setForm({ ...emptyForm, stage: stage || 'lead' });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.title.trim() || !form.contactId) return;
    addDeal({ title: form.title, value: parseFloat(form.value) || 0, stage: form.stage, contactId: form.contactId });
    setDialogOpen(false);
  }

  function handleDragStart(dealId: string) {
    setDragDealId(dealId);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDrop(stage: DealStage) {
    if (dragDealId) {
      updateDeal(dragDealId, { stage });
      setDragDealId(null);
    }
  }

  const getContactName = (id: string) => contacts.find(c => c.id === id)?.name || 'Unknown';

  const totalPipeline = deals.filter(d => !['won', 'lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Deals</h1>
          <p className="text-muted-foreground mt-1">
            {deals.length} deals · ${totalPipeline.toLocaleString()} in pipeline
          </p>
        </div>
        <Button onClick={() => openAdd()} className="gap-2">
          <Plus className="w-4 h-4" /> Add Deal
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0">
        {stages.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage.key);
          const stageTotal = stageDeals.reduce((s, d) => s + d.value, 0);
          return (
            <div
              key={stage.key}
              className={`min-w-[260px] flex-1 rounded-xl border p-3 ${stage.bg} transition-colors`}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(stage.key)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className={`font-semibold text-sm ${stage.color}`}>{stage.label}</h3>
                  <Badge variant="secondary" className="text-xs h-5 px-1.5">{stageDeals.length}</Badge>
                </div>
                <span className="text-xs text-muted-foreground font-medium">${stageTotal.toLocaleString()}</span>
              </div>
              <div className="space-y-2">
                {stageDeals.map(deal => (
                  <Card
                    key={deal.id}
                    className="cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow"
                    draggable
                    onDragStart={() => handleDragStart(deal.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{deal.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{getContactName(deal.contactId)}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => deleteDeal(deal.id)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm font-semibold">{deal.value.toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button variant="ghost" size="sm" className="w-full text-muted-foreground text-xs" onClick={() => openAdd(stage.key)}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Deal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label>Deal Title *</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Enterprise License" /></div>
            <div><Label>Value ($)</Label><Input type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="10000" /></div>
            <div>
              <Label>Contact *</Label>
              <Select value={form.contactId} onValueChange={v => setForm({ ...form, contactId: v })}>
                <SelectTrigger><SelectValue placeholder="Select a contact" /></SelectTrigger>
                <SelectContent>
                  {contacts.map(c => <SelectItem key={c.id} value={c.id}>{c.name} — {c.company}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Stage</Label>
              <Select value={form.stage} onValueChange={v => setForm({ ...form, stage: v as DealStage })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {stages.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title.trim() || !form.contactId}>Add Deal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
