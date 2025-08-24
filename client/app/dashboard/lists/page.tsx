'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Layout from '@/components/Layout';
import { listsAPI, agentsAPI } from '@/lib/api';
import { FileText, Users, Filter, Download, Search } from 'lucide-react';

interface List {
  _id: string;
  firstName: string;
  phone: string;
  notes: string;
  agentId: {
    _id: string;
    name: string;
    email: string;
  };
  fileName: string;
  uploadDate: string;
  isProcessed: boolean;
}

interface Agent {
  _id: string;
  name: string;
  email: string;
}

export default function ListsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [lists, setLists] = useState<List[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [filteredLists, setFilteredLists] = useState<List[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    filterLists();
  }, [lists, selectedAgent, selectedFile, searchTerm]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [listsResponse, agentsResponse] = await Promise.all([
        listsAPI.getAll(),
        agentsAPI.getAll(),
      ]);
      setLists(listsResponse.data);
      setAgents(agentsResponse.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const filterLists = () => {
    let filtered = [...lists];

    // Filter by agent
    if (selectedAgent !== 'all') {
      filtered = filtered.filter(list => list.agentId._id === selectedAgent);
    }

    // Filter by file
    if (selectedFile !== 'all') {
      filtered = filtered.filter(list => list.fileName === selectedFile);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(list =>
        list.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        list.phone.includes(searchTerm) ||
        list.notes.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredLists(filtered);
  };

  const getUniqueFiles = () => {
    return Array.from(new Set(lists.map(list => list.fileName)));
  };

  const exportToCSV = () => {
    if (filteredLists.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['FirstName', 'Phone', 'Notes', 'Agent', 'FileName', 'UploadDate'];
    const csvContent = [
      headers.join(','),
      ...filteredLists.map(list => [
        list.firstName,
        list.phone,
        list.notes,
        list.agentId.name,
        list.fileName,
        new Date(list.uploadDate).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lists_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Export completed');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">View Lists</h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage distributed lists across all agents
            </p>
          </div>
          <button
            onClick={exportToCSV}
            disabled={filteredLists.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search lists..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Agent Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Agent</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="input-field"
              >
                <option value="all">All Agents</option>
                {agents.map(agent => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>

            {/* File Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
              <select
                value={selectedFile}
                onChange={(e) => setSelectedFile(e.target.value)}
                className="input-field"
              >
                <option value="all">All Files</option>
                {getUniqueFiles().map(fileName => (
                  <option key={fileName} value={fileName}>
                    {fileName}
                  </option>
                ))}
              </select>
            </div>

            {/* Results Count */}
            <div className="flex items-end">
              <div className="text-sm text-gray-600">
                Showing <span className="font-medium">{filteredLists.length}</span> of{' '}
                <span className="font-medium">{lists.length}</span> items
              </div>
            </div>
          </div>
        </div>

        {/* Lists Table */}
        <div className="card">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredLists.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact Info
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      File
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Upload Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLists.map((list) => (
                    <tr key={list._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {list.firstName}
                          </div>
                          <div className="text-sm text-gray-500">{list.phone}</div>
                          {list.notes && (
                            <div className="text-xs text-gray-400 mt-1">
                              {list.notes}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <Users className="h-4 w-4 text-primary-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {list.agentId.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {list.agentId.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{list.fileName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(list.uploadDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          list.isProcessed
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {list.isProcessed ? 'Processed' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No lists found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {lists.length === 0 
                  ? 'No lists have been uploaded yet. Upload a file to get started.'
                  : 'Try adjusting your filters or search terms.'
                }
              </p>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        {filteredLists.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card bg-blue-50 border-blue-200">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-blue-600">Active Agents</p>
                  <p className="text-2xl font-semibold text-blue-900">
                    {new Set(filteredLists.map(list => list.agentId._id)).size}
                  </p>
                </div>
              </div>
            </div>

            <div className="card bg-green-50 border-green-200">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-green-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-600">Total Items</p>
                  <p className="text-2xl font-semibold text-green-900">
                    {filteredLists.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="card bg-purple-50 border-purple-200">
              <div className="flex items-center">
                <Filter className="h-8 w-8 text-purple-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-purple-600">Files</p>
                  <p className="text-2xl font-semibold text-purple-900">
                    {new Set(filteredLists.map(list => list.fileName)).size}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
