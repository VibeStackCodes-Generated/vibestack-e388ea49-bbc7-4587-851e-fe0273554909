import React, { useState } from 'react';
import { useCRM } from '@/lib/crm-context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Pencil, Trash2, Building2, Phone, Mail } from 'lucide-react';
import { format } from 'date-fns';
import type { Contact } from '@/lib/store';

const emptyForm = { name: '', email: '', phone: '', company: '', notes: '' };

export default function Contacts() {
  const { contacts, addContact, updateContact, deleteContact, activities } = useCRM();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [detailContact, setDetailContact] = useState<Contact | null>(null);

  const filtered = contacts.filter(c =>
    [c.name, c.email, c.company, c.phone].some(f => f.toLowerCase().includes(search.toLowerCase()))
  );

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(c: Contact) {
    setEditingId(c.id);
    setForm({ name: c.name, email: c.email, phone: c.phone, company: c.company, notes: c.notes });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editingId) {
      updateContact(editingId, form);
    } else {
      addContact(form);
    }
    setDialogOpen(false);
  }

  const contactActivities = detailContact
    ? activities.filter(a => a.contactId === detailContact.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
          <p className="text-muted-foreground mt-1">{contacts.length} total contacts</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Add Contact
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(c => (
          <Card key={c.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setDetailContact(c)}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                      {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{c.name}</p>
                      {c.company && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                          <Building2 className="w-3 h-3 shrink-0" /> {c.company}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteContact(c.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {c.email && <p className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 shrink-0" /> {c.email}</p>}
                {c.phone && <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" /> {c.phone}</p>}
              </div>
              {c.notes && <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{c.notes}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No contacts found</p>
          <p className="text-sm mt-1">Try adjusting your search or add a new contact.</p>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Contact' : 'Add Contact'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name" /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="(555) 123-4567" /></div>
            <div><Label>Company</Label><Input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company name" /></div>
            <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any notes..." rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name.trim()}>{editingId ? 'Save Changes' : 'Add Contact'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailContact} onOpenChange={() => setDetailContact(null)}>
        <DialogContent className="sm:max-w-lg">
          {detailContact && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                    {detailContact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p>{detailContact.name}</p>
                    {detailContact.company && <p className="text-sm font-normal text-muted-foreground">{detailContact.company}</p>}
                  </div>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                {detailContact.email && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /> {detailContact.email}</p>}
                {detailContact.phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> {detailContact.phone}</p>}
                {detailContact.notes && <div className="bg-muted/50 rounded-lg p-3 text-muted-foreground">{detailContact.notes}</div>}
                <p className="text-xs text-muted-foreground">Added {format(new Date(detailContact.createdAt), 'MMM d, yyyy')}</p>
              </div>
              {contactActivities.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold mb-2">Activity History</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {contactActivities.map(a => (
                      <div key={a.id} className="flex items-start gap-2 text-sm">
                        <Badge variant="secondary" className="capitalize text-xs shrink-0 mt-0.5">{a.type}</Badge>
                        <div>
                          <p className="text-sm">{a.description}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(a.date), 'MMM d, yyyy')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Users(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}
