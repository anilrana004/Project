'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { agentsAPI, listsAPI } from '@/lib/api';
import { Users, Upload, FileText, TrendingUp } from 'lucide-react';

interface Stats {
  totalAgents: number;
  totalLists: number;
  totalFiles: number;
  recentActivity: any[];
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    totalAgents: 0,
    totalLists: 0,
    totalFiles: 0,
    recentActivity: [],
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const [agentsResponse, listsResponse] = await Promise.all([
        agentsAPI.getAll(),
        listsAPI.getAll(),
      ]);

      const agents = agentsResponse.data;
      const lists = listsResponse.data;

      // Get unique file names
      const uniqueFiles = Array.from(new Set(lists.map((list: any) => list.fileName)));

      setStats({
        totalAgents: agents.length,
        totalLists: lists.length,
        totalFiles: uniqueFiles.length,
        recentActivity: lists.slice(0, 5), // Get last 5 items
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here&apos;s what&apos;s happening with your agents and lists.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Agents</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalAgents}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Lists</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalLists}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Upload className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Files Uploaded</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalFiles}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Agents</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.totalAgents > 0 ? Math.ceil(stats.totalLists / stats.totalAgents) : 0}
                </p>
                <p className="text-xs text-gray-500">avg lists per agent</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          {stats.recentActivity.length > 0 ? (
            <div className="space-y-3">
              {stats.recentActivity.map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.firstName} - {item.phone}
                    </p>
                    <p className="text-xs text-gray-500">
                      Assigned to {item.agentId?.name || 'Unknown Agent'}
                    </p>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(item.uploadDate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activity</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="card bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
            <h3 className="text-lg font-medium text-blue-900 mb-2">Add New Agent</h3>
            <p className="text-blue-700 text-sm mb-4">
              Create a new agent account to distribute lists
            </p>
            <button
              onClick={() => router.push('/dashboard/agents')}
              className="btn-primary bg-blue-600 hover:bg-blue-700"
            >
              Add Agent
            </button>
          </div>

          <div className="card bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <h3 className="text-lg font-medium text-green-900 mb-2">Upload Lists</h3>
            <p className="text-green-700 text-sm mb-4">
              Upload CSV or Excel files to distribute among agents
            </p>
            <button
              onClick={() => router.push('/dashboard/upload')}
              className="btn-primary bg-green-600 hover:bg-green-700"
            >
              Upload File
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
