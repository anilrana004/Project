'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Layout from '@/components/Layout';
import { agentsAPI, listsAPI } from '@/lib/api';
import { Upload, FileText, Users, Download, AlertCircle } from 'lucide-react';

interface Agent {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
}

interface UploadPreview {
  fileName: string;
  totalItems: number;
  distribution: {
    agentId: string;
    agentName: string;
    itemCount: number;
    items: any[];
  }[];
}

export default function UploadPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<UploadPreview | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchAgents();
    }
  }, [user]);

  const fetchAgents = async () => {
    try {
      const response = await agentsAPI.getAll();
      setAgents(response.data.filter((agent: Agent) => agent.isActive));
    } catch (error) {
      toast.error('Failed to fetch agents');
    }
  };

  const handleFileSelect = (file: File) => {
    const allowedTypes = [
      'text/csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
      toast.error('Invalid file type. Only CSV, XLSX, and XLS files are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('File size too large. Maximum size is 5MB.');
      return;
    }

    setSelectedFile(file);
    generatePreview(file);
  };

  const generatePreview = (file: File) => {
    if (agents.length === 0) {
      toast.error('No active agents found. Please add agents first.');
      return;
    }

    // Simulate file reading for preview (in real app, you'd parse the actual file)
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // For demo purposes, we'll create a mock preview
        // In a real implementation, you'd parse the CSV/Excel and show actual data
        const mockData = Array.from({ length: Math.floor(Math.random() * 20) + 10 }, (_, i) => ({
          FirstName: `Person ${i + 1}`,
          Phone: `+1-555-${String(i + 1000).padStart(4, '0')}`,
          Notes: `Sample note ${i + 1}`
        }));

        const distribution = distributeDataAmongAgents(mockData, agents);
        
        setUploadPreview({
          fileName: file.name,
          totalItems: mockData.length,
          distribution
        });
      } catch (error) {
        toast.error('Error reading file. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const distributeDataAmongAgents = (data: any[], agents: Agent[]) => {
    const distribution = [];
    const itemsPerAgent = Math.floor(data.length / agents.length);
    const remainingItems = data.length % agents.length;

    let currentIndex = 0;

    for (let i = 0; i < agents.length; i++) {
      const agentId = agents[i]._id;
      const itemCount = itemsPerAgent + (i < remainingItems ? 1 : 0);
      const items = data.slice(currentIndex, currentIndex + itemCount);

      distribution.push({
        agentId,
        agentName: agents[i].name,
        itemCount,
        items
      });

      currentIndex += itemCount;
    }

    return distribution;
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadPreview) {
      toast.error('Please select a file first');
      return;
    }

    setIsUploading(true);
    try {
      await listsAPI.upload(selectedFile);
      toast.success('File uploaded and distributed successfully!');
      
      // Reset form
      setSelectedFile(null);
      setUploadPreview(null);
      
      // Redirect to lists page
      router.push('/dashboard/lists');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Upload Lists</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload CSV or Excel files to distribute among your agents
          </p>
        </div>

        {/* File Upload Area */}
        <div className="card">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center ${
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <label htmlFor="file-upload" className="cursor-pointer">
                <span className="text-primary-600 hover:text-primary-500 font-medium">
                  Click to upload
                </span>
                <span className="text-gray-500"> or drag and drop</span>
              </label>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                className="sr-only"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              CSV, XLSX, or XLS up to 5MB
            </p>
          </div>

          {selectedFile && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <FileText className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-sm font-medium text-green-800">
                  {selectedFile.name} selected ({Math.round(selectedFile.size / 1024)} KB)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Upload Preview */}
        {uploadPreview && (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Distribution Preview</h3>
            
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-blue-600 mr-2" />
                <span className="text-sm text-blue-800">
                  File: {uploadPreview.fileName} | Total Items: {uploadPreview.totalItems} | 
                  Will be distributed among {uploadPreview.distribution.length} agents
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {uploadPreview.distribution.map((dist, index) => (
                <div key={dist.agentId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{dist.agentName}</h4>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                      {dist.itemCount} items
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    <p>Email: {agents.find(a => a._id === dist.agentId)?.email}</p>
                  </div>
                  {dist.items.length > 0 && (
                    <div className="mt-2 text-xs text-gray-600">
                      <p className="font-medium">Sample items:</p>
                      <ul className="mt-1 space-y-1">
                        {dist.items.slice(0, 3).map((item, i) => (
                          <li key={i}>
                            {item.FirstName} - {item.Phone}
                          </li>
                        ))}
                        {dist.items.length > 3 && (
                          <li className="text-gray-400">... and {dist.items.length - 3} more</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleUpload}
                disabled={isUploading}
                className="btn-primary flex items-center gap-2"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload & Distribute
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="card bg-gray-50">
          <h3 className="text-lg font-medium text-gray-900 mb-4">File Requirements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Required Columns</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>FirstName</strong> - Text (required)</li>
                <li>• <strong>Phone</strong> - Number (required)</li>
                <li>• <strong>Notes</strong> - Text (optional)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Distribution Rules</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Items are distributed equally among active agents</li>
                <li>• Remaining items are distributed sequentially</li>
                <li>• Only active agents receive assignments</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
