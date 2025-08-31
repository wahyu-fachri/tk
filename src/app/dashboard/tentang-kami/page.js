'use client';

import { useState, useEffect } from 'react';
import { PencilIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function EditTentangKami() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/dashboard/tentang-kami');
      const result = await response.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/dashboard/tentang-kami', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      if (result.success) {
        setMessage('Data berhasil disimpan!');
        setEditingSection(null);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Gagal menyimpan data');
      }
    } catch (error) {
      console.error('Error saving data:', error);
      setMessage('Terjadi kesalahan saat menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const updateData = (section, field, value) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const updateArrayData = (section, field, index, value) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: prev[section][field].map((item, i) => 
          i === index ? value : item
        )
      }
    }));
  };

  const addArrayItem = (section, field, newItem) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: [...prev[section][field], newItem]
      }
    }));
  };

  const removeArrayItem = (section, field, index) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: prev[section][field].filter((_, i) => i !== index)
      }
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-black">Edit Halaman Tentang Kami</h1>
            <div className="flex space-x-3">
              <button
                onClick={saveData}
                disabled={saving}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <CheckIcon className="w-5 h-5" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Semua'}</span>
              </button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className="mx-6 mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {message}
            </div>
          )}

          <div className="p-6 space-y-8">
            {/* Hero Section */}
            <div className="border rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-black">Hero Section</h2>
                <button
                  onClick={() => setEditingSection(editingSection === 'hero' ? null : 'hero')}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
              </div>
              
              {editingSection === 'hero' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul</label>
                    <input
                      type="text"
                      value={data.hero.title}
                      onChange={(e) => updateData('hero', 'title', e.target.value)}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
                    <textarea
                      value={data.hero.subtitle}
                      onChange={(e) => updateData('hero', 'subtitle', e.target.value)}
                      rows={3}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-black">
                  <p className="font-medium">Tentang TK Darussalam Asahan</p>
                  <p className="text-black">{data.hero.subtitle}</p>
                </div>
              )}
            </div>

            {/* Sejarah Section */}
            <div className="border rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-black">Sejarah</h2>
                <button
                  onClick={() => setEditingSection(editingSection === 'sejarah' ? null : 'sejarah')}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
              </div>
              
              {editingSection === 'sejarah' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul</label>
                    <input
                      type="text"
                      value={data.sejarah.title}
                      onChange={(e) => updateData('sejarah', 'title', e.target.value)}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Paragraf</label>
                    {data.sejarah.paragraphs.map((paragraph, index) => (
                      <div key={index} className="flex space-x-2 mb-2">
                        <textarea
                          value={paragraph}
                          onChange={(e) => updateArrayData('sejarah', 'paragraphs', index, e.target.value)}
                          rows={3}
                          className="flex-1 p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                        <button
                          onClick={() => removeArrayItem('sejarah', 'paragraphs', index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addArrayItem('sejarah', 'paragraphs', '')}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      + Tambah Paragraf
                    </button>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Timeline</label>
                    {data.sejarah.timeline && data.sejarah.timeline.map((timeline, index) => (
                      <div key={index} className="border p-4 rounded-lg mb-3">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium">Timeline {index + 1}</h4>
                          <button
                            onClick={() => removeArrayItem('sejarah', 'timeline', index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Tahun</label>
                            <input
                              type="text"
                              placeholder="2024"
                              value={timeline.year}
                              onChange={(e) => {
                                const newTimeline = [...data.sejarah.timeline];
                                newTimeline[index] = { ...newTimeline[index], year: e.target.value };
                                updateData('sejarah', 'timeline', newTimeline);
                              }}
                              className="w-full p-2 border border-black rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Judul</label>
                            <input
                              type="text"
                              placeholder="Judul Timeline"
                              value={timeline.title}
                              onChange={(e) => {
                                const newTimeline = [...data.sejarah.timeline];
                                newTimeline[index] = { ...newTimeline[index], title: e.target.value };
                                updateData('sejarah', 'timeline', newTimeline);
                              }}
                              className="w-full p-2 border border-black rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
                            <textarea
                              placeholder="Deskripsi timeline"
                              value={timeline.description}
                              onChange={(e) => {
                                const newTimeline = [...data.sejarah.timeline];
                                newTimeline[index] = { ...newTimeline[index], description: e.target.value };
                                updateData('sejarah', 'timeline', newTimeline);
                              }}
                              rows={2}
                              className="w-full p-2 border border-black rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => addArrayItem('sejarah', 'timeline', { year: '', title: '', description: '' })}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      + Tambah Timeline
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="font-medium text-black">📚 {data.sejarah.title}</p>
                  {data.sejarah.paragraphs.map((paragraph, index) => (
                    <p key={index} className="text-black">{paragraph}</p>
                  ))}
                  
                  {data.sejarah.timeline && data.sejarah.timeline.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-medium text-black mb-3">Timeline:</h4>
                      <div className="space-y-3">
                        {data.sejarah.timeline.map((timeline, index) => (
                          <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                            <div className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-medium">
                              {timeline.year}
                            </div>
                            <div className="flex-1">
                              <h5 className="font-medium text-black">{timeline.title}</h5>
                              <p className="text-black text-sm">{timeline.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Visi Misi Section */}
            <div className="border rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-black">Visi & Misi</h2>
                <button
                  onClick={() => setEditingSection(editingSection === 'visiMisi' ? null : 'visiMisi')}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
              </div>
              
              {editingSection === 'visiMisi' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Visi</label>
                    <textarea
                      value={data.visiMisi.visi}
                      onChange={(e) => updateData('visiMisi', 'visi', e.target.value)}
                      rows={3}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Misi</label>
                    {data.visiMisi.misi.map((misi, index) => (
                      <div key={index} className="flex space-x-2 mb-2">
                        <textarea
                          value={misi}
                          onChange={(e) => updateArrayData('visiMisi', 'misi', index, e.target.value)}
                          rows={2}
                          className="flex-1 p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                        <button
                          onClick={() => removeArrayItem('visiMisi', 'misi', index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addArrayItem('visiMisi', 'misi', '')}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      + Tambah Misi
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div>
                    <p className="font-medium text-black">Visi:</p>
                    <p className="text-black">{data.visiMisi.visi}</p>
                  </div>
                  <div>
                    <p className="font-medium text-black">Misi:</p>
                    <ul className="list-disc list-inside text-black">
                      {data.visiMisi.misi.map((misi, index) => (
                        <li key={index}>{misi}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Nilai-Nilai Section */}
            <div className="border rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-black">Nilai-Nilai</h2>
                <button
                  onClick={() => setEditingSection(editingSection === 'nilai' ? null : 'nilai')}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
              </div>
              
              {editingSection === 'nilai' ? (
                <div className="space-y-4">
                  {data.nilai.items.map((nilai, index) => (
                    <div key={index} className="border p-4 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">Nilai {index + 1}</h4>
                        <button
                          onClick={() => removeArrayItem('nilai', 'items', index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder="Judul"
                          value={nilai.title}
                          onChange={(e) => {
                            const newItems = [...data.nilai.items];
                            newItems[index] = { ...newItems[index], title: e.target.value };
                            updateData('nilai', 'items', newItems);
                          }}
                          className="w-full p-2 border border-black rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                        <textarea
                          placeholder="Deskripsi"
                          value={nilai.description}
                          onChange={(e) => {
                            const newItems = [...data.nilai.items];
                            newItems[index] = { ...newItems[index], description: e.target.value };
                            updateData('nilai', 'items', newItems);
                          }}
                          rows={2}
                          className="w-full p-2 border border-black rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => addArrayItem('nilai', 'items', { title: '', description: '', icon: 'HeartIcon' })}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    + Tambah Nilai
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.nilai.items.map((nilai, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <h4 className="font-medium text-black">{nilai.title}</h4>
                      <p className="text-black text-sm">{nilai.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Fasilitas Section */}
          <div className="border rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-black">🏫 Fasilitas</h2>
              <button
                onClick={() => setEditingSection(editingSection === 'fasilitas' ? null : 'fasilitas')}
                className="text-blue-600 hover:text-blue-800"
              >
                <PencilIcon className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {editingSection === 'fasilitas' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul</label>
                    <input
                      type="text"
                      value={data.fasilitas.title}
                      onChange={(e) => updateData('fasilitas', 'title', e.target.value)}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
                    <textarea
                      value={data.fasilitas.subtitle}
                      onChange={(e) => updateData('fasilitas', 'subtitle', e.target.value)}
                      rows={3}
                      className="w-full p-3 border border-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Items Fasilitas</label>
                    {data.fasilitas.items.map((item, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg mb-3">
                        <h4 className="font-medium text-black mb-3">Fasilitas {index + 1}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Count</label>
                            <input
                              type="text"
                              value={item.count}
                              onChange={(e) => updateArrayData('fasilitas', 'items', index, {...item, count: e.target.value})}
                              className="w-full p-2 border border-gray-300 rounded text-sm text-black"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Nama</label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateArrayData('fasilitas', 'items', index, {...item, name: e.target.value})}
                              className="w-full p-2 border border-gray-300 rounded text-sm text-black"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="font-medium text-black">🏫 {data.fasilitas.title}</p>
                  <p className="text-black">{data.fasilitas.subtitle}</p>
                  
                  <div className="mt-4">
                    <h4 className="font-medium text-black mb-3">Fasilitas:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {data.fasilitas.items.map((item, index) => (
                        <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600 mb-1">{item.count}</div>
                          <div className="text-black text-sm">{item.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}