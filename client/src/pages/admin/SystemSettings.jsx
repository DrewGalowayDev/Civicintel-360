import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Settings, Save, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SystemSettings() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [edited, setEdited] = useState({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/settings');
      setSettings(res.data?.data || []);
      setEdited({});
    } catch (err) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setEdited(prev => ({ ...prev, [key]: value }));
  };

  const saveSetting = async (key) => {
    if (edited[key] === undefined) return;
    setSaving(true);
    try {
      await api.put(`/admin/settings/${key}`, { value: edited[key] });
      toast.success(`Setting "${key}" updated`);
      setEdited(prev => { const n = { ...prev }; delete n[key]; return n; });
      fetchSettings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update setting');
    } finally {
      setSaving(false);
    }
  };

  const grouped = settings.reduce((acc, s) => {
    const group = s.setting_key?.split('_')[0] || 'general';
    if (!acc[group]) acc[group] = [];
    acc[group].push(s);
    return acc;
  }, {});

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings size={28} className="text-primary-400" /> System Settings
          </h1>
          <p className="text-gray-400 text-sm mt-1">Configure platform behavior and parameters</p>
        </div>
        <Button variant="ghost" onClick={fetchSettings}><RefreshCw size={16} /> Refresh</Button>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="glass-card rounded-xl h-32 animate-pulse" />)}</div>
      ) : (
        Object.entries(grouped).map(([group, items]) => (
          <Card key={group}>
            <CardHeader>
              <CardTitle className="capitalize">{group} Settings</CardTitle>
            </CardHeader>
            <div className="px-6 pb-6 space-y-4">
              {items.map(setting => (
                <div key={setting.setting_key} className="flex items-end gap-3">
                  <div className="flex-1">
                    <Input
                      label={setting.setting_key?.replace(/_/g, ' ')}
                      value={edited[setting.setting_key] ?? setting.setting_value ?? ''}
                      onChange={e => handleChange(setting.setting_key, e.target.value)}
                    />
                    {setting.description && (
                      <p className="text-xs text-gray-600 mt-0.5">{setting.description}</p>
                    )}
                  </div>
                  {edited[setting.setting_key] !== undefined && (
                    <Button size="sm" onClick={() => saveSetting(setting.setting_key)} loading={saving}>
                      <Save size={14} />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
