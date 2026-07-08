import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Shield, Plus, Trash2, HeartPulse, UserCircle } from 'lucide-react';

interface Contact {
  Id: number;
  Name: string;
  Relationship: string;
  PhoneNumber: string;
  Email: string;
}

const Settings = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [monitoringEnabled, setMonitoringEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // New Contact Form
  const [newName, setNewName] = useState('');
  const [newRel, setNewRel] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/emergency/settings', { headers: { 'user-id': '1' } });
      setMonitoringEnabled(res.data.monitoringEnabled);
      setContacts(res.data.contacts);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMonitoring = async () => {
    try {
      const newState = !monitoringEnabled;
      setMonitoringEnabled(newState);
      await axios.post('http://localhost:5000/api/emergency/toggle-monitoring', { enabled: newState }, { headers: { 'user-id': '1' } });
    } catch (err) {
      console.error(err);
      setMonitoringEnabled(!monitoringEnabled); // revert on failure
    }
  };

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRel || !newPhone) return;

    try {
      const res = await axios.post('http://localhost:5000/api/emergency/contacts', {
        name: newName,
        relationship: newRel,
        phoneNumber: newPhone,
        email: newEmail
      }, { headers: { 'user-id': '1' } });
      
      setContacts([...contacts, res.data]);
      setNewName('');
      setNewRel('');
      setNewPhone('');
      setNewEmail('');
    } catch (err) {
      console.error(err);
      alert('Failed to add contact');
    }
  };

  const deleteContact = async (id: number) => {
    try {
      await axios.delete(\`http://localhost:5000/api/emergency/contacts/\${id}\`, { headers: { 'user-id': '1' } });
      setContacts(contacts.filter(c => c.Id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete contact');
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading settings...</div>;
  }

  return (
    <div className="p-6 md:p-12 max-w-5xl mx-auto w-full space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <UserCircle size={32} className="text-indigo-600" />
          Account & Safety Settings
        </h1>
        <p className="text-slate-500 mt-2">Manage your preferences and emergency contacts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Safety */}
        <div className="space-y-8">
          <Card className="border-indigo-100 dark:border-indigo-900/30 overflow-hidden">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 border-b border-indigo-100 dark:border-indigo-900/30 flex items-start gap-4">
              <Shield className="text-indigo-600 mt-1" size={28} />
              <div>
                <h3 className="font-bold text-lg text-indigo-900 dark:text-indigo-300">Emergency Monitoring</h3>
                <p className="text-sm text-indigo-700/80 dark:text-indigo-400/80 mt-1">
                  Allow MindMate AI to notify your trusted contacts via WhatsApp and SMS if a mental health crisis is detected during your conversations.
                </p>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-medium">Enable Crisis Alerts</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={monitoringEnabled} onChange={toggleMonitoring} />
                  <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartPulse size={20} className="text-red-500" />
                Trusted Contacts
              </CardTitle>
              <CardDescription>People we'll contact in an emergency.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contacts.map(c => (
                  <div key={c.Id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                    <div>
                      <div className="font-bold">{c.Name} <span className="text-xs font-normal bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2">{c.Relationship}</span></div>
                      <div className="text-sm text-slate-500 mt-1">{c.PhoneNumber}</div>
                    </div>
                    <button onClick={() => deleteContact(c.Id)} className="text-slate-400 hover:text-red-500 transition p-2">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                {contacts.length === 0 && (
                  <div className="text-center py-6 text-slate-400 italic bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    No emergency contacts added yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Add Contact */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Add New Contact</CardTitle>
              <CardDescription>Add a doctor, parent, guardian, or friend.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={addContact} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input 
                    required 
                    type="text" 
                    value={newName} onChange={e => setNewName(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                    placeholder="e.g. Dr. Smith or Mom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Relationship</label>
                  <select 
                    required 
                    value={newRel} onChange={e => setNewRel(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  >
                    <option value="">Select Relationship</option>
                    <option value="Doctor">Doctor / Therapist</option>
                    <option value="Parent">Parent</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Partner">Partner</option>
                    <option value="Friend">Friend</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone Number (WhatsApp/SMS)</label>
                  <input 
                    required 
                    type="tel" 
                    value={newPhone} onChange={e => setNewPhone(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email (Optional)</label>
                  <input 
                    type="email" 
                    value={newEmail} onChange={e => setNewEmail(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                    placeholder="doctor@clinic.com"
                  />
                </div>
                <button type="submit" className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 dark:hover:bg-white transition mt-6">
                  <Plus size={18} /> Add Contact
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
